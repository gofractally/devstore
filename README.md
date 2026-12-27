# Dev Store

An independent PsiSDK catalog for source projects. Publish a pinned folder from Files, a full GitHub commit, or both. Opening a project in PsiDE starts a review. The reader decides whether to fork, build or deploy. App Store distribution is a separate decision.

## Try it

Open this directory in PsiDE or use an SDK matching pside.lock.

```sh
clpsi pside test . --browser webkit
clpsi pside test . --browser chromium
clpsi pside build . --out ../devstore-release --profile release
clpsi pside verify ../devstore-release
```

Choose **Build & run in Home** in the Mac editor to install the site, plugin, service and query service on your personal chain. Leave the listing box clear for direct access by account. Publishing the source is a separate action. Deploying this app alone creates an empty catalog.

## Publish a project

1. Review a clean source folder containing pside.json, psibase.json, the lock, source, assets and tests. Remove credentials, hidden files, links, dependencies and build output. Keep it under 4,096 files and 32 MiB. Only share material you have permission to distribute.
2. Compute the PsiDE source fingerprint. From a matching SDK directory, run the following command with the source directory as its final argument.

```sh
node --input-type=module -e 'import {readTree} from "./host.mjs"; import {fingerprint} from "./files.mjs"; console.log(await fingerprint(await readTree(process.argv[1])))' /path/to/clean/source
```

3. Upload the clean folder to Files. Keep that content available. Copy its folder CID. Optionally provide a GitHub owner/repo and full commit ID. A Git-only entry opens the pinned revision on GitHub. For the in-app fork flow, include the Files folder.
4. Sign in through Home. Choose **Publish source**. Review the public metadata, folder CID and fingerprint and authorize the transaction. A new edition always has a new ID. **Revision details** shows the full references and lets the publisher withdraw that entry.

## Fork this catalog

Select **Fork in PsiDE** on this project's edition. Alternatively copy its link and paste it in **Explore** on the same network. Verify the publisher, inspect the files, choose a fresh account such as devfork and create the project. The editor checks the UnixFS tree and the project fingerprint. The original tree and the account change are separate local Git commits. Review application-specific configuration, then build and run. The new catalog starts with an independent database.

## Trust and availability

The catalog stores metadata. The publisher is the transaction sender. An author can reference code they did not write. Neither the folder address nor the fingerprint guarantees safe behavior, ownership or licensing. Withdrawing an entry does not erase public copies, withdraw a deployed app or invalidate someone's fork. The catalog does not execute project code or load assets from publishers.

See [the published interface](docs/api.md) for the wire format and storage policy.
