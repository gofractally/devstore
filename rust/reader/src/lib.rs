#[psibase::service(name = "devstore+1", query = "Query")]
#[allow(non_snake_case)]
pub mod service {
    use catalog::tables;
    use psibase::*;
    #[derive(psio::GraphqlObject)]
    struct Project {
        id: u32,
        publisher: AccountNumber,
        project: String,
        version: String,
        title: String,
        summary: String,
        license: String,
        cid: Vec<u8>,
        repository: String,
        revision: Vec<u8>,
        digest: Vec<u8>,
    }
    #[derive(psio::GraphqlObject)]
    struct Page {
        editions: Vec<Project>,
        next: Option<u32>,
    }
    pub struct Query;
    #[psio::graphql_object]
    impl Query {
        /// Read the newest 12 editions before an exclusive cursor. Zero starts at the latest entry.
        fn catalog(&self, before: u32) -> Page {
            let t = tables::EditionTable::with_service(catalog::SERVICE);
            let end = if before == 0 { u32::MAX } else { before - 1 };
            let index = t.get_index_pk();
            let mut rows = index.range(..=end).rev().take(13);
            let editions: Vec<Project> = rows
                .by_ref()
                .take(12)
                .map(|r| Project {
                    id: r.id,
                    publisher: r.publisher,
                    project: r.project,
                    version: r.version,
                    title: r.title,
                    summary: r.summary,
                    license: r.license,
                    cid: r.cid,
                    repository: r.repository,
                    revision: r.revision,
                    digest: r.digest,
                })
                .collect();
            let next = rows.next().and_then(|_| editions.last().map(|p| p.id));
            Page { editions, next }
        }
    }
    #[action]
    #[allow(unused_variables)]
    fn serveSys(
        request: HttpRequest,
        socket: Option<i32>,
        user: Option<AccountNumber>,
    ) -> Option<HttpReply> {
        assert!(
            get_sender() == psibase::services::http_server::SERVICE,
            "Only HTTP"
        );
        serve_pql(&request, &Query).or_else(|| serve_site(&request, "site"))
    }
}
