# Dev Store

An independent PsiSDK catalog for source projects. Publish a pinned folder from Files, a full GitHub commit, or both. Opening a project in PsiDE starts a review. The reader decides whether to fork, build or deploy. App Store distribution is a separate decision.

## Build and verify

[app.toml](app.toml) is the project manifest. It names the Rust [catalog](rust/catalog/Cargo.toml), [query service](rust/reader/Cargo.toml) and [client plugin](rust/client/Cargo.toml). The SDK reads each crate’s dependencies from its Cargo manifest. The `[pages]` table combines [static files](site/) with the [TypeScript entry point](ui/main.ts).

Download [PsiSDK](https://github.com/gofractally/psisdk#standalone-sdk) for macOS or Linux. Put `psidk` on your PATH. From a clean checkout, run

```sh
psidk build . --out ../devstore-release --profile release --clean
psidk verify ../devstore-release --report json
```

The first build downloads missing SDK inputs. [pside.lock](pside.lock) identifies the required units profile. To prepare it for offline use, run `psidk install --sdk units --dest ../sdk` and use `../sdk/psidk` for the commands above.

To open PsiDE, run `psidk web` with the units profile installed. Follow the local link and select **Open → Choose local folder…**. Pick the folder containing `app.toml`. Choose **Build**, then **Verify → Current build → Verify**. To check an exported archive, choose **Release ZIP** instead.

Look for `verified` in the terminal report or **Verified** in PsiDE. Verification rebuilds the source snapshot and compares the files. The SDK generates `psibase.json` in the release folder. Its code map assigns `server/devstore.wasm` to the primary account and `server/devstore-query.wasm` to `+1`. Each module has its own adjacent `.schema.json`. To change the target account, edit `account` in `app.toml` and rebuild.

## Run the tests

The [test manifest](tests/suite.json) selects [tests/web.ts](tests/web.ts). From this checkout, use `psidk test . --list` to discover cases and `psidk test . --report json` to run them in Chrome or Chromium. These tests cover source references, content identifiers and project links. They do not publish a catalog entry.

## Publish a project

1. Review a clean source folder containing `app.toml`, `pside.lock`, source, assets and tests. Include any libraries the project vendors. Remove credentials, hidden files, symbolic links, package caches and build output. Keep it under 4,096 files and 32 MiB. Only share material you have permission to distribute.
2. Build and verify the exact source folder as described above. Use the `source` fingerprint from the verification report for the catalog entry. Keep the source folder unchanged between verification and upload.
3. Upload the clean folder to Files. Keep that content available. Copy its folder CID. Optionally provide a GitHub owner/repo and full commit ID. A Git-only entry opens the pinned revision on GitHub. For the in-app fork flow, include the Files folder.
4. Sign in through Home. Choose **Publish source**. Review the public metadata, folder CID and fingerprint and authorize the transaction. A new edition always has a new ID. **Revision details** shows the full references and lets the publisher withdraw that entry.

## Fork this catalog

Select **Fork in PsiDE** on this project's edition. Alternatively copy its link and paste it in **Explore** on the same network. Verify the publisher, inspect the files, choose a fresh account such as devfork and create the project. The editor checks the UnixFS tree and the project fingerprint. The original tree and the account change are separate local Git commits. Review application-specific configuration, then build and run. The new catalog starts with an independent database.

## Trust and availability

The catalog stores metadata. The publisher is the transaction sender. An author can reference code they did not write. Neither the folder address nor the fingerprint guarantees safe behavior, ownership or licensing. Withdrawing an entry does not erase public copies, withdraw a deployed app or invalidate someone's fork. The catalog does not execute project code or load assets from publishers.

See [the published interface](docs/api.md) for the wire format and storage policy.
