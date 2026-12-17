# My Portfolio

Powered by [`SVELTE`](https://svelte.dev/).


## Environment

Copy `.env.example` to `.env` and fill in:

| Variable | Where | Purpose |
| --- | --- | --- |
| `PUBLIC_APPWRITE_ENDPOINT`, `PUBLIC_APPWRITE_PROJECT_ID` | build-time | Appwrite project for the contact form |
| `APPWRITE_API_KEY` | server-only secret | Lets `POST /api/contact` write without guest-create permission on the `contact` table |
| `OPENROUTER_API_KEY` | server-only secret | `POST /api/chat` (Messages app LLM fallback) |
| `OPENROUTER_MODEL` | server-only, optional | Defaults to a free-tier model |

Never prefix a secret with `PUBLIC_` — it would ship to the browser.

## Developing

Once you've cloned the repo and installed dependencies with `bun install` (or `pnpm install` or `yarn`), start a development server:

```bash
bun run dev

# or start the server and open the app in a new browser tab
bun run dev -- --open
```

## Building

To create a production version of your app:

```bash
bun run build
```

You can preview the production build with `bun run preview`.

Production is deployed on Vercel via `@sveltejs/adapter-vercel` (`svelte.config.js`), with the domain behind Cloudflare DNS. Set the env vars above in the Vercel project settings.

Checks:

```bash
bun run check   # svelte-check (types)
bun test        # unit tests (tests/)
bun run lint    # biome lint (read-only; `format` still writes)
```
