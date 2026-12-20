# Ali Internet & Xerox

**Live site:** [aliinternet.onrender.com](https://aliinternet.onrender.com/)

A bilingual storefront and print-order desk for Ali Internet & Xerox in Puncha, Purulia. Customers can find service document checklists and send print orders online; staff manage incoming work from the counter dashboard.

| বাংলা | English |
|:--:|:--:|
| ![Bengali homepage screenshot](assets/README-home-bn.png) | ![English homepage screenshot](assets/README-home-en.png) |

## What it does

- Presents service information and document checklists in Bengali and English.
- Accepts print requests with file uploads, print options, and an order token.
- Offers UPI and pay-at-counter options using the shop's public payment details.
- Provides a protected `/counter` workstation for reviewing and updating orders.

## Run locally

Requires Node.js 18 or later. The server has no runtime dependencies.

```bash
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000). Public pages work without credentials. Counter login requires both `COUNTER_PIN` and `COUNTER_PASSWORD` to be set in the process environment; without them, login is disabled. `.env.example` documents the variables, but `server.js` does not load `.env` files.

```bash
npm run check
npm test
node --test test/server.test.js
```

## Deployment

The live app is hosted on Render. For a Render Web Service, use `npm ci` as the build command and `node server.js` as the start command. Set `COUNTER_PIN` and `COUNTER_PASSWORD` as private Render environment variables; never commit their values. The app writes orders and uploaded documents under `data/` and `uploads/`, so configure persistent storage if they must survive service restarts.

## Project map

- `server.js` — zero-dependency HTTP server, API, sessions, and static files.
- `index.html`, `css/`, `js/app.js`, `js/data.js` — public storefront and service guide.
- `counter.html`, `css/counter.css`, `js/counter.js` — staff order workstation.
- `data/settings.json` — public shop settings and pricing defaults.
- `assets/` — storefront imagery.

## Credits and usage

Built for **Ali Internet & Xerox**. Technical work by [Aniket Sarkar](https://github.com/discoveraniket).

This repository is proprietary and shared for showcase purposes only. See [LICENSE](LICENSE).
