# Cloudflare Workers

This site builds with SvelteKit's Cloudflare adapter and deploys as a Worker with static assets. It does not use Cloudflare Pages.

## Build and preview locally

```sh
npm ci
npm run build:worker
npm run preview:worker
```

Wrangler serves the built Worker locally at `http://localhost:8787`. The docs search index is generated from the checked-in `.svx` content and runs in the server route. The config includes the static `ASSETS` binding; the current site needs no additional service bindings, secrets, database, or external service credentials.

The Markdown component renders escaped source during server rendering, then sanitizes and formats it in the browser after hydration. Code blocks still render on the server. This keeps the sanitizer's Node-only server dependencies out of the Worker runtime.

## Check and deploy

Build, then validate the Worker bundle without uploading it:

```sh
npm run build:worker
npm run dry-run:worker
```

To deploy after configuring the Cloudflare account and Worker name for your environment:

```sh
npm run deploy:worker
```

If a future feature adds a secret, set its value with `npx wrangler secret put NAME`. Do not commit secret values. Add other service bindings to `wrangler.jsonc` and document the service that provides them.
