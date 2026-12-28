# LoanCheck

An offline-capable, mobile-first web application that helps borrowers in Nigeria verify digital money lenders against the FCCPC register, audit dangerous app permissions, and generate formal FCCPC harassment complaint emails.

## Features

- **Verify App** — Instant client-side fuzzy search (`fuse.js`) across app names, company names, and aliases for 20 starter entries spanning `approved`, `cbn_mfb`, `conditional`, and `watchlist` statuses, with a prominent warning for unlisted apps and a one-tap **Report This App** handoff.
- **Permission Check** — Interactive permission auditor covering critical red flags prohibited under FCCPC DEON guidelines (`Contacts List`, `Call Logs`, `Photos & Media Gallery`, `Read SMS Messages`), context-only permissions (`Camera`, `Precise Location`), and normal permissions (`Internet Access`, `Push Notifications`), paired with a live Risk Meter and Android/iOS revocation instructions.
- **Report Harassment** — Guided complaint builder targeting `lenderstaskforce@fccpc.gov.ng` with 48-hour resolution guidance, multi-select violation types, live formatted email preview, `mailto:` launch, one-click clipboard copy, and an interactive Evidence Attachment Checklist.
- **Offline-First PWA** — No backend or database required. All lender data ships locally in `src/data/lenders.json`, backed by `manifest.json`, a caching service worker (`public/sw.js`), and a live Offline Ready indicator.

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

## Official Source

Always confirm newly downloaded apps on the official [FCCPC Digital Money Lenders Portal](https://fccpc.gov.ng/registration-of-digital-money-lenders/).
