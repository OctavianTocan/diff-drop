# diff-drop

Paste a diff, get a shareable link. API-first semantic diff viewer.

## API

### Create a diff

```bash
curl -X POST http://localhost:3000/api/diffs \
  -H "Content-Type: application/json" \
  -d '{
    "patch": "--- a/file.ts\n+++ b/file.ts\n@@ -1,3 +1,3 @@\n-old\n+new\n context",
    "path": "src/file.ts",
    "title": "My change"
  }'
```

Or with before/after:

```json
{
  "before": "old code here",
  "after": "new code here",
  "path": "src/file.ts"
}
```

Response:

```json
{ "id": "a7x9k2", "url": "http://localhost:3000/d/a7x9k2" }
```

### View a diff

Open `http://localhost:3000/d/{id}` in a browser.

## Dev

```bash
bun install
bun dev
```

Diffs are stored in `.diff-store/` locally (auto-cleanup after 30 days).
On Vercel, swap to Vercel KV for persistence.

## Deploy

Push to GitHub, import in Vercel. Done.
