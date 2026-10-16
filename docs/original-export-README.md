# Fetchd prototype export

## What is in this package

- `fetchd-prototype.html` is the complete prototype: 72 screens, 34 sheets, all interactions, styles and navigation in one file. Double-click it to open it in a browser. It is about 805 KB.
- `build-notes.md` lists what is real, what is fixture and what is open for Phases 4 and 5.
- `screen-inventory.md` is the approved screen list.
- `src/` holds the same prototype split into 24 source files. Running `python3 src/build.py out.html` rebuilds the HTML byte for byte.

## Assets

- There are no image files. Every illustration, map and icon shape is drawn in CSS or inline SVG inside the HTML.
- The only external resources are the Google Fonts (Rubik, Nunito Sans, Noto Sans Tamil) and the Material Symbols icon font.
- Offline, the page falls back to system fonts. Icons then show as dots, but every button still works.

## How the source files fit together

`build.py` starts from `index_tpl.html` and fills in two parts:
- The `<style>` block gets `base.css`, then every `NN-*.css` file in name order.
- The `<script>` block gets every `NN-*.js` file in name order.

If you don't have Python, you can rebuild by hand. Paste the CSS and JS into those two blocks in the same order, replacing the `/*%%CSS%%*/` and `/*%%JS%%*/` markers.
