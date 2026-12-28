# Dev Store

An independent PsiSDK catalog for source projects. Publish a pinned folder from Files, a full GitHub commit, or both. Opening a project in PsiDE starts a review. The reader decides whether to fork, build or deploy. App Store distribution is a separate decision.

## Build and verify

Download [PsiSDK](https://github.com/gofractally/psisdk#standalone-sdk) for macOS or Linux and put `psidk` on your PATH. Run these commands from a clean checkout. The first build fetches the pinned compiler inputs identified by [pside.lock](pside.lock). Later builds and verification work offline.

```sh
psidk build . --out ../devstore-release --profile release
psidk verify ../devstore-release --report json
```

Check that verification reports `verified`. The report identifies the SDK, the source snapshot and the rebuilt files. The SDK writes a Psibase application folder. The code map in `psibase.json` assigns `server/devstore.wasm` to the primary account and `server/devstore-query.wasm` to `+1`. Each has its own adjacent `.schema.json` file. Build for the account where you plan to deploy.

To work in the local PsiDE editor, run `psidk web` after the first build and open this folder. The units profile uses [site/index.html](site/index.html) and [ui/main.ts](ui/main.ts). To prepare an offline installation in advance, run `psidk install --sdk units --dest ../sdk` and use `../sdk/psidk` for the commands above.


## Publish a project

1. Review a clean source folder containing pside.json, psibase.json, the lock, source, assets and tests. Remove credentials, hidden files, links, dependencies and build output. Keep it under 4,096 files and 32 MiB. Only share material you have permission to distribute.
2. Build and verify the exact source folder as described above. Use the `source` fingerprint from the verification report for the catalog entry. Keep the source folder unchanged between verification and upload.
3. Upload the clean folder to Files. Keep that content available. Copy its folder CID. Optionally provide a GitHub owner/repo and full commit ID. A Git-only entry opens the pinned revision on GitHub. For the in-app fork flow, include the Files folder.
4. Sign in through Home. Choose **Publish source**. Review the public metadata, folder CID and fingerprint and authorize the transaction. A new edition always has a new ID. **Revision details** shows the full references and lets the publisher withdraw that entry.

## Fork this catalog

Select **Fork in PsiDE** on this project's edition. Alternatively copy its link and paste it in **Explore** on the same network. Verify the publisher, inspect the files, choose a fresh account such as devfork and create the project. The editor checks the UnixFS tree and the project fingerprint. The original tree and the account change are separate local Git commits. Review application-specific configuration, then build and run. The new catalog starts with an independent database.

## Trust and availability

The catalog stores metadata. The publisher is the transaction sender. An author can reference code they did not write. Neither the folder address nor the fingerprint guarantees safe behavior, ownership or licensing. Withdrawing an entry does not erase public copies, withdraw a deployed app or invalidate someone's fork. The catalog does not execute project code or load assets from publishers.

See [the published interface](docs/api.md) for the wire format and storage policy.
