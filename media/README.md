# Private project media

The Worker stores original bytes in a private R2 binding and project/owner metadata in D1. A bearer key grants read or write access to one owner’s collection in one project. The panel requests the key when opened and clears it on lock or navigation. The site config contains only the public API origin. Use a separate read-only key for Codex or other authorized integrations. ChatGPT posting requires a separately configured authenticated integration.

## Local development

Use Node 22, Python 3 and the pinned Wrangler CLI. Run `npm ci` in media/ or use an installed matching Wrangler. From media/, run the following with PRIVATE_STATE pointing outside any web root. The emulator persists data across restarts.

```sh
wrangler d1 execute DB --local --persist-to "$PRIVATE_STATE" --file schema.sql
wrangler dev --local --ip 127.0.0.1 --port 8789 --persist-to "$PRIVATE_STATE" --var ALLOWED_ORIGIN:http://127.0.0.1:8152
```

In a private directory, run `python3 /path/to/media/issue-key.py PROJECT OWNER write owner-key` once. This creates owner-key.local.key and a SQL statement containing its hash. Enroll with `wrangler d1 execute DB --local --persist-to "$PRIVATE_STATE" --file /private/path/owner-key.local.sql` from media/. Repeat with role read and a distinct filename for a read-only integration. From the repository root run `python3 scripts/preview.py`. Open the project Asset Library on http://127.0.0.1:8152 and enter the key. Keep both private state and key files out of publicly served folders. For revocation delete the corresponding digest from access_keys.

## Hosted setup

Verify Cloudflare account, R2 availability and billing limits with the account owner. When R2 is enabled and cost authorization covers use, create or designate a dedicated private bucket named primordial-nexus-private and a D1 database named primordial-nexus-media. Keep public bucket access disabled. Copy wrangler.jsonc to wrangler.local.jsonc, replace the local-only dummy database ID with the actual D1 UUID and ensure the bucket binding matches. From media/:

```sh
wrangler d1 execute DB --config wrangler.local.jsonc --remote --file schema.sql
wrangler d1 execute DB --config wrangler.local.jsonc --remote --file /private/path/owner-key.local.sql
wrangler deploy --config wrangler.local.jsonc
```

Issue fresh remote access keys. Set content/media-service.json's apiOrigin to the HTTPS origin returned by the verified deployment. Set ALLOWED_ORIGIN in the Worker config to the Pages origin. Merge that configuration and verify the upload, playback and deletion path in two independently signed-in browsers. An empty apiOrigin shows the static gallery with a hosted-storage setup message. A loopback preview uses port 8789 by default.

## API

Base path is /v1/projects/PROJECT/media. Every metadata and file endpoint requires Authorization: Bearer KEY. Owner and project are checked for every request. Browser origins must match the configured Pages origin. The limiter allows 100 requests per minute per IP per Cloudflare location. Stored media is capped at 250 items and 128 MiB per owner per project.

- GET the collection to list accessible metadata. POST raw original bytes with Content-Type and Content-Length. Optional X-Nexus-Caption is percent-encoded UTF-8; X-Nexus-Approval accepts Review required, Approved reference, Exploratory or Superseded. Success returns 201 and an id. PNG, JPEG and WebP allow 12 MiB; MP4 and WebM allow 32 MiB. The Worker checks byte length and container signature.
- PATCH /ID with JSON containing caption (1–300 characters) and approval. DELETE /ID removes the owned object and metadata.
- GET or HEAD /ID/file returns private content; a single HTTP Range supports seeking and partial downloads. The browser fetches an authenticated file into a temporary blob URL on View. It releases the preview on lock or removal. API clients can stream ranges directly with a read-only key.
- Failed or interrupted multi-store operations can leave uploading/deleting rows. These are invisible in the gallery. Reconcile stale rows with their R2 UUID keys before clearing them. Deletion is retryable while a row is deleting.

Worker binding details and D1 CLI reference are available in the [R2 Workers API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) and [D1 documentation](https://developers.cloudflare.com/d1/wrangler-commands/).
