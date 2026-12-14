# Butterfly Effect

Change one thing. Change everything.

## Run locally

Node 22.13+; run `npm install`, `npm test`, then `npm start` and open http://localhost:3000. Local progress uses SQLite (set `DB_PATH` to override). Daily reset is UTC.

## Vercel

Connect a **private** Vercel Blob store and set `BLOB_READ_WRITE_TOKEN` via the project integration. Each confirmed decision is written to an immutable step-specific blob; no filesystem persistence is required. Existing decisions cannot be overwritten. Keep the store private. Anonymous cookie identity limits attempts per browser, not per human or across devices. Blob usage is subject to plan quotas. Two daily worlds alternate until more content is authored. Tutorial is unlimited.
