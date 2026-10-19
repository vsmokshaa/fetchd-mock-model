# The developer explorer layer

The original export already had a screen menu, `#/screen-id` routes, a phone and browser preview, and a build-spec panel. The explorer builds on that implementation instead of replacing it. The 72 screens, their 34 sheets and all their interactions are unchanged.

## What changed from the original export

The original is in `../artifacts/fetchd-prototype-export/`. The build of the untouched source matched `fetchd-prototype.html` byte for byte (MD5 `edae05fc…`), so the export is complete.

| File | Change |
|---|---|
| `src/02-core.js` | One addition to the `hashchange` handler. When the browser goes Back to the previous screen in the trail, it pops the in-app back stack instead of starting a new one. |
| `src/index_tpl.html` | Added `<meta name="robots" content="noindex, nofollow">`. |
| `src/84-inventory.js` | **New, generated** from `docs/screen-inventory.md` by `scripts/gen-inventory.mjs`. |
| `src/85-handoff.js` | **New.** Backend needs per screen. Each item is either verified against the GigLoop docs (`doc('text', 'cite')`, shown with a **Docs** label and the citation) or a plain string that is still **Inferred**. |
| `src/90-explorer.js`, `src/90-explorer.css` | **New.** The explorer layer, described below. |
| `scripts/*.mjs` | **New.** A Node build that matches `build.py`, plus check, inventory generation and a local server. |
| `public/_headers`, `public/robots.txt` | **New.** Security headers (sent by the local server) and no indexing. |

No screen file (`10-` to `80-`) was edited.

## How the explorer hooks in

`90-explorer.js` is concatenated after the screens and before `99-boot.js`. It wraps two existing functions:

- `renderSpec(s)` runs the original spec panel first, then adds:
  - a toolbar with the route, Copy link, Spec as Markdown and New tab
  - a source label on every heading
  - **Navigation:**
    - Next and Comes from, taken from `FLOW` with [guards]
    - other links found by the code scan
    - sheets opened on the screen
    - the documented flow from the inventory
  - **States:** offline, the live demos from `STATES_LIST`, and links to error screens
  - **Implementation status** and **Backend still to build**, each item labelled **Docs** with its citation or **Inferred** (see below)
- `renderMenu()` runs the original menu first, then adds:
  - the search box and screen count
  - *Reset, stay here*
  - the *Offline* toggle

It also registers two Reference pages with the existing `screen()` helper: `ref-screens` (All screens index) and `ref-handoff` (Build and handoff). They are listed separately from the 72 prototype screens.

### Backend items: Docs vs Inferred

`BACKEND` in `src/85-handoff.js` maps a screen id to a list of items. An item is one of:

- `doc('text', 'cite')`: checked against the GigLoop docs in `../pdf` (`D:/Fetchd/pdf`, as of 16 Oct 2026). The spec panel shows the **Docs** label followed by the citation, e.g. `08-integrations · Razorpay` or `04-gig-rules §2`. Several sources are joined with `; `.
- a plain string: not covered by the docs, usually a prototype default (cite its decision number as `decision #N`) or a data-model gap. Shown with the **Inferred** label.

`REALTIME` maps the screens that need server-pushed updates to a citation, or to `''` when that need is inferred from the spec text. The Markdown export writes `(Docs: cite)` or `(Inferred)` after each item. `npm run check` fails if a citation does not start with a GigLoop doc name (`03-requirements` to `10-env-example`) or a decision number is out of range. When the docs change, re-check the items and move any confirmed string to `doc(...)`.

### The code scan

`linksOf(id)` reads the source text of the screen's `render`, `enter` and `after` functions. It collects `data-go`, `data-tab`, `go('…')`, `data-sheet` and `openSheet('…')`. It also follows `data-act` handlers in `ACT` up to two levels deep, plus the sheets the screen opens. Links built from variables are not found, for example a button made by a helper function and given a computed id. That is why the **Flow map** and **Inventory** sections come first.

## Adding or changing a screen

1. Edit or add the screen in the right `NN-*.js` file with `screen('id', { title, group, phase, ref, render, spec })`. Keep `spec` filled in: `lead`, `data`, `behaviour`, `fixture`, `validation` and `edge`.
2. Add it to `docs/screen-inventory.md`, and to `FLOW` in `src/80-ref.js` if it belongs on the Screen flow.
3. Add its backend needs to `src/85-handoff.js`: `doc('text', 'cite')` when a GigLoop doc covers it, a plain string (Inferred) when not.
4. If the screen count changes, update the expected counts in `scripts/check.mjs`.
5. Run `npm run build`, then `npm run check`, then `npm run serve`. Open `#/your-id` and check the spec panel.
