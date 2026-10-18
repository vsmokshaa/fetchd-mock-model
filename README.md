# Fetchd prototype: developer reference site

This is the coded, high-fidelity Fetchd prototype, presented as a developer reference. It has three parts:

- **Screen navigator (left):** all 72 screens, a search box and the prototype controls.
- **Live preview (centre):** the real Fetchd UI. Phone screens show in a phone frame and Admin pages in a browser frame. Every interaction works.
- **Build spec (right):** for each screen, its purpose, data, behaviour on each tap, fixture vs real, validation, edge cases, navigation, states and implementation status.

Every screen has its own link, such as `#/p-review` or `#/a-disputes`. Opening a link goes straight to that screen.

> **Demo only.** Every person, gig, payment and document is sample data held in the open tab. The page makes no network calls apart from loading Google Fonts. It never connects to a backend, payment gateway or KYC provider. The OTPs are fixed: `123456` for phone login and KYC, `246810` for admin sign-in.

## Run it locally

You need Node 18 or newer (CI and Cloudflare use Node 22). There are no npm dependencies.

```bash
npm start
```

On Windows you can also double-click `start-local.cmd`. If PowerShell says "running scripts is disabled", type `npm.cmd start` instead of `npm start`.

This builds `dist/index.html` and serves it at <http://localhost:4173/#/welcome>. You can also open `dist/index.html` directly from disk after `npm run build`.

| Command | What it does |
|---|---|
| `npm run build` | Regenerates `src/84-inventory.js` from `docs/screen-inventory.md`, then builds `dist/` |
| `npm run check` | Static checks: 72 screens, 72 specs and 34 sheets are present, inventory and backend map ids are valid, cited decision numbers exist, the build is reproducible and the page makes no network calls |
| `npm run serve` | Serves `dist/` with the same security headers used in production |

## Using it

- **Open a screen:** click it in the menu, or press `/` and type a name, id (`r-kyc`) or doc ref (`P6`).
- **Step through screens:** press `[` and `]`, or use the buttons at the bottom of the spec panel.
- **Share a screen:** use *Copy link* in the spec panel. *Spec as Markdown* copies the spec for a ticket or pull request.
- **Tap through the app:** tapping in the phone builds a back stack, shown above the phone. The browser's Back button follows that stack.
- **Prototype controls:**
  - *Reset session* clears all demo data and goes back to Welcome.
  - *Reset, stay here* clears the data and reopens the current screen.
  - *Offline* turns on offline mode across the app.
  - The dashed *Prototype control* boxes inside screens play the other person or skip ahead in time.
- **Reference pages:**
  - *All screens (index)*
  - *Build and handoff*
  - *States*, where each state opens live
  - *Screen flow*, an SVG map you can click
  - *Decisions and open questions*, 49 numbered items

## Where each part of the spec comes from

Each heading in the spec panel carries a source label, so you can tell verified content from guesses.

| Label | Source | Trust |
|---|---|---|
| **Code** | The screen's `spec` block in `src/` | Written with the prototype |
| **Flow map** | The `FLOW` edges in `src/80-ref.js` (Screen flow page) | Authored transitions with their [guard] conditions |
| **Inventory** | `docs/screen-inventory.md` | The approved screen list |
| **Code scan** | Links found in the screen's render code and actions | Automatic. It misses links built from variables. |
| **Build notes** | `docs/build-notes.md` | Written with the prototype |
| **Docs** | `src/85-handoff.js`, items written as `doc('text', 'cite')` | **Checked against the GigLoop docs** (`../pdf`, i.e. `D:/Fetchd/pdf`). The citation after the label names the doc and section: `04-gig-rules §2` for numbered sections, `05-data-model · Money` or `08-integrations · Razorpay` for named ones, `06-screens P6` for a screen ID, `07-backlog Phase 3`. Table, column, function and bucket names are the docs' own. |
| **Inferred** | `src/85-handoff.js`, items written as plain strings | **Unverified.** Backend items the docs do not cover: usually a prototype default (with its decision number) or a gap in the data model. Confirm before building. |

## Project layout

```
src/                  the prototype source (single source of truth)
  index_tpl.html      page shell; build fills in the CSS and JS markers
  base.css, NN-*.css  styles, concatenated in name order
  01–80-*.js          the original 72-screen prototype (data, router, screens, admin, reference pages)
  84-inventory.js     GENERATED from docs/screen-inventory.md
  85-handoff.js       backend needs per screen: doc-cited (Docs) or still Inferred
  90-explorer.*       developer explorer layer (spec additions, search, controls, index and handoff pages)
  99-boot.js          starts the app
  build.py            the original Python build (same output as scripts/build.mjs)
scripts/              build, check, gen-inventory, local server (Node, no dependencies)
public/               files copied next to index.html: _headers (security), robots.txt
docs/                 build notes, screen inventory, flows, explorer notes, deployment
.github/workflows/    CI: build and check on every push
```

See [docs/EXPLORER.md](docs/EXPLORER.md) for how the explorer layer works and what changed from the original export. See [docs/SCREEN-FLOWS.md](docs/SCREEN-FLOWS.md) for the flows. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) to publish the site for the team.

## Working demo vs backend still to build

| Works for real in the browser | Simulated: a backend is still needed |
|---|---|
| Card (Luhn, expiry), Aadhaar (Verhoeff), PAN, IFSC, GSTIN and UPI validation | Phone OTP and sessions (fixed codes) |
| Contact-detail blocking in chat and applications | Payments, escrow, refunds and payouts (Razorpay is mocked) |
| File previews for photos, bills, licences and work | KYC, selfie match, PAN and penny drop, and background check (no provider) |
| Real downloads: receipt PDF, admin CSV, decisions Markdown | Live location, masked calls, chat delivery and push notifications |
| Admin and app share state: settings, categories, SOS | Persistence: everything resets on reload |
| Rules: code locks, the "On my way" window, overlap blocking, strikes, cash mismatch → dispute | Matching, timers and auto-approve jobs on a server |
| Offline banner and action blocking | Admin roles, audit log and reports on real data |

Each screen's spec lists its own items under **Backend still to build**. Each item carries a **Docs** label with its GigLoop doc citation, or an **Inferred** label when the docs do not cover it. The All screens index shows the count as Docs / total, and `npm run check` confirms every citation names a GigLoop doc.

## Known limitations

- State lives only in memory. A reload or Reset clears it, and a shared link opens the screen with the default sample data, not the sender's state.
- Sheets (34 overlays) have no URL of their own. Open a sheet from its screen.
- Browser Back follows the in-app back stack. Browser Forward and typed links open the screen with a fresh stack.
- The code scan misses links built from variables. The Flow map and Inventory cover the documented ones.
- `st-error` and `st-permission` (added in Phase 5) are not in `screen-inventory.md`.
- Icons and fonts come from Google Fonts. Without them, icons show as dots and every button still works.
- The Tamil copy is a draft and covers only Welcome.
- Open product questions are listed on the Decisions page, especially #1 languages, #2 pilot city, #3 admin sign-in, #4 business numbers and #17 video calls.
