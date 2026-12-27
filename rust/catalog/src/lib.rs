#[psibase::service_tables]
pub mod tables {
    use psibase::AccountNumber;
    #[table(name = "SerialTable", index = 0)]
    #[derive(
        Debug,
        Clone,
        psio::PsszPack,
        psio::PsszUnpack,
        psio::PsszView,
        psio::ToPsszSchema,
        psio::JsonText,
        psio::Serde,
    )]
    pub struct Serial {
        pub last: u32,
    }
    impl Serial {
        #[primary_key]
        fn pk(&self) {}
    }

    #[table(name = "EditionTable", index = 1)]
    #[derive(
        Debug,
        Clone,
        PartialEq,
        Eq,
        psio::PsszPack,
        psio::PsszUnpack,
        psio::PsszView,
        psio::ToPsszSchema,
        psio::JsonText,
        psio::Serde,
    )]
    pub struct Edition {
        #[primary_key]
        pub id: u32,
        pub publisher: AccountNumber,
        pub project: String,
        pub version: String,
        pub title: String,
        pub summary: String,
        pub license: String,
        pub cid: Vec<u8>,
        pub repository: String,
        pub revision: Vec<u8>,
        pub digest: Vec<u8>,
    }
}
#[psibase::ui_events]
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Changes {
    #[bit(0)]
    Published { edition: tables::Edition },
    #[bit(1)]
    Removed { id: u32 },
}

#[psibase::service(name = "devstore", tables = "tables", ui_events = "Changes")]
pub mod service {
    use super::{tables::*, Changes};
    use psibase::*;
    fn label(s: &str, max: usize) -> bool {
        !s.is_empty()
            && s.len() <= max
            && s.trim() == s
            && !s.chars().any(|c| {
                c.is_control() || matches!(c,'\u{202a}'..='\u{202e}'|'\u{2066}'..='\u{2069}')
            })
    }
    fn key(s: &str) -> bool {
        !s.is_empty()
            && s.len() <= 64
            && s != "."
            && s != ".."
            && s.bytes()
                .all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b))
    }
    /// Publish an immutable source revision under the signing account. Use the 36 CID bytes or an owner/repo and 20 commit bytes, or both.
    #[action]
    #[pssz(max_dynamic_data = 1024)]
    fn publish(
        project: String,
        version: String,
        title: String,
        summary: String,
        license: String,
        cid: Vec<u8>,
        repository: String,
        revision: Vec<u8>,
        digest: Vec<u8>,
    ) -> u32 {
        assert!(
            key(&project)
                && key(&version)
                && label(&title, 64)
                && label(&summary, 220)
                && label(&license, 48),
            "Invalid project metadata"
        );
        assert!(
            cid.is_empty() || (cid.len() == 36 && cid.starts_with(&[1, 112, 18, 32])),
            "Invalid folder CID"
        );
        assert!(
            (repository.is_empty() && revision.is_empty())
                || (revision.len() == 20
                    && repository
                        .split_once('/')
                        .is_some_and(|(owner, name)| key(owner) && key(name))),
            "Invalid GitHub revision"
        );
        assert!(
            (!cid.is_empty() || !repository.is_empty()) && digest.len() == 32,
            "Source and fingerprint required"
        );
        let serial = SerialTable::new();
        let id = serial
            .get_index_pk()
            .get(&())
            .map_or(1, |row| row.last.checked_add(1).unwrap());
        serial.put(&Serial { last: id }).unwrap();
        let edition = Edition {
            id,
            publisher: get_sender(),
            project,
            version,
            title,
            summary,
            license,
            cid,
            repository,
            revision,
            digest,
        };
        EditionTable::new().put(&edition).unwrap();
        Changes::Published { edition }.emit_public();
        id
    }
    /// Withdraw your own edition. The catalog operator can also remove a listing.
    #[action]
    fn withdraw(id: u32) {
        let table = EditionTable::new();
        let row = table
            .get_index_pk()
            .get(&id)
            .unwrap_or_else(|| abort_message("Unknown edition"));
        assert!(
            row.publisher == get_sender() || get_sender() == get_service(),
            "Only the publisher or catalog owner may remove this edition"
        );
        table.erase(&id);
        Changes::Removed { id }.emit_public();
    }
}
