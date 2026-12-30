# LoanCheck

An offline-capable, mobile-first web application that helps borrowers in Nigeria verify digital money lenders against the FCCPC register, audit dangerous app permissions, and generate formal FCCPC harassment complaint emails.

## Features

- **Verify App** — Instant client-side search across app names, company names, and aliases (typo tolerance via `fuse.js`), with lenders browsable by status and first letter. Covers the FCCPC full approval list plus selected other lenders, spanning `approved`, `cbn_mfb`, `unconfirmed`, and `watchlist` statuses, with a prominent warning for unlisted apps and a one-tap **Report This App** handoff.
- **Permission Check** — Interactive permission auditor covering critical red flags prohibited under FCCPC DEON guidelines (`Contacts List`, `Call Logs`, `Photos & Media Gallery`, `Read SMS Messages`), context-only permissions (`Camera`, `Precise Location`), and normal permissions (`Internet Access`, `Push Notifications`), paired with a live risk verdict and Android/iOS revocation instructions.
- **Report Harassment** — Guided complaint builder targeting `lenderstaskforce@fccpc.gov.ng` with 48-hour resolution guidance, multi-select violation types, live formatted email preview, `mailto:` launch, one-click clipboard copy, and an interactive Evidence Attachment Checklist.
- **Offline-First PWA** — No backend or database required. All lender data ships locally in `src/data/lenders.json`, backed by `manifest.json`, a caching service worker (`public/sw.js`), and an offline notice.

## Design rules

- One flat look: solid colours, hairline borders, no shadows. Colours and corners are set in `src/index.css`; shared classes in `src/components/ui.js`.
- Blue is the brand. Green, amber and red only mean status.
- Icons from Lucide, never emojis. Nothing smaller than 12px, main tap targets 44px or more, inputs 16px.
- Bottom bar on phones, header tabs on large screens. Motion respects `prefers-reduced-motion`.
- Fonts are self-hosted; the app requests no third-party servers.

## Performance

The first screen loads only what it shows. The approval list is fetched just after the first paint, and the typo search and the other two screens only when needed. The service worker still saves every file for offline use.

## Tech Stack

- React 19 + Vite 8
- Tailwind CSS v4
- `lucide-react`
- `fuse.js`

## Local Development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

## Deploy to Cloudflare

[`wrangler.jsonc`](wrangler.jsonc) serves `dist/` as Workers static assets, with the security and caching headers in [`public/_headers`](public/_headers).

**From the dashboard:** Workers & Pages → Create → connect this repo. Build command `npm run build`, deploy command `npx wrangler deploy`. Each push to `main` then redeploys.

**From a computer:**

```bash
npm run build
npx wrangler login
npx wrangler deploy
```

## Lender data

Checked on 29 December 2026 against the FCCPC page last modified 3 March 2026. Use `unconfirmed` whenever sources conflict or a lender cannot be found.

`src/data/register.json` is generated from the FCCPC full approval PDF. To update it:

```bash
python3 -I scripts/import-register.py <pdf> src/data/register.json
```

Then recheck the `sn` numbers in `src/data/lenders.json`, which point at rows in that list.

## Official Source

Always confirm newly downloaded apps on the official [FCCPC Digital Money Lenders Portal](https://fccpc.gov.ng/registration-of-digital-money-lenders/).
