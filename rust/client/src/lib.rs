use psibase_client_plugin::{
    self as pcp, envelope, host, live::Live, method, Error, MethodNumber, Result,
};
use psio::to_pssz;

// Use the same bounded argument layout as the consensus action. A plain
// tuple would use the default offset width and would not interoperate.
#[psio::interface(name = "devstore")]
pub trait Actions {
    #[pssz(max_dynamic_data = 1024)]
    fn publish(
        &self,
        project: String,
        version: String,
        title: String,
        summary: String,
        license: String,
        cid: Vec<u8>,
        repository: String,
        revision: Vec<u8>,
        digest: Vec<u8>,
    ) -> u32;
    fn withdraw(&self, id: u32);
}

mod api {
    use psibase_client_plugin::{interface, live::Live};
    interface! {
        pub trait Api = "devstore" {
            fn login(user:String, service:String, chain:String);
            fn live(query:Vec<u8>) -> Live;
            fn publish(project:String,version:String,title:String,summary:String,license:String,cid:Vec<u8>,repository:String,revision:Vec<u8>,digest:Vec<u8>) -> String;
            fn withdraw(id:u32) -> String;
        }
    }
}
fn own() -> Result<()> {
    if host::origin() != host::service() || !envelope::is_view(&host::sender()) {
        return Err(Error::new("Only the catalog view can request this"));
    }
    Ok(())
}
async fn act(method: MethodNumber, data: Vec<u8>) -> Result<String> {
    own()?;
    if host::user().is_empty() {
        return Err(Error::new("Sign in through Home first"));
    }
    let mut tx = host::transaction();
    tx.add(method, data);
    Ok(tx
        .submit()
        .await?
        .id
        .map(psio::to_hex_lower)
        .unwrap_or_default())
}
struct Catalog;
impl api::ApiHandler for Catalog {
    async fn login(&self, _user: String, _service: String, _chain: String) -> Result<()> {
        if host::sender() != envelope::HOST {
            return Err(Error::new("Only Home can change accounts"));
        }
        Ok(())
    }
    async fn live(&self, query: Vec<u8>) -> Result<Live> {
        own()?;
        if query.len() > 8192 {
            return Err(Error::new("Query too large"));
        }
        let user = host::user();
        if user.is_empty() {
            let answer = host::query_as(host::PQL, query).await?;
            pcp::rt::next(to_pssz(&Live {
                block: 0,
                pending: false,
                followed: false,
                answer,
            }))?;
            return std::future::pending().await;
        }
        let mut stream = host::subscribe_pql(query.clone());
        let mut last = None;
        while let Some(update) = stream.next().await {
            let update = update?;
            // Inserting or removing an edition can move the pagination boundary.
            // Re-read just the requested projection of the active 12-row page.
            let answer = match update.answer {
                Some(bytes) => bytes,
                None if update.events.is_empty() => continue,
                None => host::query_as(host::PQL, query.clone()).await?,
            };
            if host::user() != user {
                return Err(Error::new("Account changed"));
            }
            if last.as_ref() == Some(&answer) {
                continue;
            }
            let item = Live {
                block: update.block,
                pending: false,
                followed: true,
                answer,
            };
            pcp::rt::next(to_pssz(&item))?;
            last = Some(item.answer);
        }
        Err(Error::new("Catalog stream closed. Reopen the app."))
    }
    async fn publish(
        &self,
        project: String,
        version: String,
        title: String,
        summary: String,
        license: String,
        cid: Vec<u8>,
        repository: String,
        revision: Vec<u8>,
        digest: Vec<u8>,
    ) -> Result<String> {
        act(
            method!("publish"),
            to_pssz(&actions::args::publish {
                project,
                version,
                title,
                summary,
                license,
                cid,
                repository,
                revision,
                digest,
            }),
        )
        .await
    }
    async fn withdraw(&self, id: u32) -> Result<String> {
        act(
            method!("withdraw"),
            to_pssz(&actions::args::withdraw { id }),
        )
        .await
    }
}
pcp::export! {
    contract: 6, interfaces:[api::api::Tag],tables:[],
    dispatch: |m: pcp::Incoming| async move {api::api_dispatch(&Catalog,&m.method,&m.body).await},
}
