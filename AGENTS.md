# Agent guide

Ali Internet & Xerox is a bilingual storefront and web-to-counter print-order app.
The primary entrypoint is `server.js`; it serves the site and API with Node's built-in modules.

## Runtime and commands

- Requires Node.js 18 or later (`package.json` engines).
- There are no runtime or development dependencies.
- Install: `npm ci`
- Run: `npm start` or `node server.js`
- Syntax check: `npm run check` (built-in Node checks; no separate linter is configured).
- Format check: no formatter is configured; preserve the existing style.
- Full tests: `npm test`
- Single test: `node --test test/server.test.js`

## Architecture

- `server.js`: static files, API routes, file-backed order/settings/session data.
- `index.html`, `css/style.css`, `js/app.js`, `js/data.js`: public storefront.
- `counter.html`, `css/counter.css`, `js/counter.js`: authenticated staff workstation.
- `data/settings.json`: public contact and pricing configuration.
- `index.html` and `js/app.js`: public UPI details and payment links.
- `data/orders.json`, `data/sessions.json`, and files in `uploads/` are runtime data.
- `assets/`: public static imagery; do not put customer documents here.

## Runtime behavior

- The server listens on `PORT`, defaulting to `3000`.
- `/` serves the storefront and `/counter` serves the workstation page.
- `GET /api/settings` is public; settings updates require an authenticated session.
- Server data paths are rooted at the repository directory, not the current shell directory.
- Render storage is ephemeral unless persistent storage is configured for the data and uploads.
- The order store is created automatically when missing; keep generated order files out of Git.

## Guardrails

- Never commit credentials, `.env` files, customer records, session data, or uploaded customer files.
- `.env.example` is documentation only: the server does not read `.env` files automatically.
- Counter login requires private `COUNTER_PIN` and `COUNTER_PASSWORD` environment variables. Missing values intentionally disable login.
- Keep the public shop phone number and UPI ID working; they are intentional business defaults.
- Do not add runtime dependencies or frameworks without a clear need.
- Keep deployment on `node server.js` working; avoid unrelated structural changes.
- Do not claim checks pass unless you ran them after the final edit.
- Keep `repo-polish-brief.md` untracked and out of commits.
