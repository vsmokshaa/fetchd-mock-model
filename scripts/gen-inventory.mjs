// Turns docs/screen-inventory.md (the approved screen list) into src/84-inventory.js so the
// spec panel can show documented entry points and exits. Run by the build; do not edit the output.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const md = fs.readFileSync(path.join(root, 'docs', 'screen-inventory.md'), 'utf8');
const inv = {};
let section = '';
for (const line of md.split(/\r?\n/)) {
  const h = line.match(/^##\s+(.*)/); if (h) { section = h[1].trim(); continue; }
  if (!line.startsWith('|') || /^\|\s*-/.test(line)) continue;
  const c = line.split('|').slice(1, -1).map(s => s.trim());
  if (/^id$/i.test(c[0]) || !/^[a-z][\w-]*( \/ [a-z][\w-]*)*$/.test(c[0])) continue;
  const ids = c[0].split(' / ');
  let row;
  if (c.length === 6) row = { name: c[1], ref: c[2], entries: c[3], exits: c[4], phase: c[5] };       // phone screens
  else if (c.length === 4 && /sheets/i.test(section)) row = { name: c[1], entries: c[2], phase: c[3] }; // other sheets
  else if (c.length === 4) row = { name: c[1], ref: c[2], phase: c[3], entries: 'Admin sidebar' };  // admin
  else if (c.length === 2) row = { name: c[1] };                                                    // reference
  else continue;
  ids.forEach(id => { inv[id] = { section, ...row }; });
}
const out = `/* =========================================================
   GENERATED from docs/screen-inventory.md by scripts/gen-inventory.mjs. Do not edit by hand.
   Documented entry points and exits per screen, shown in the spec panel as "Source: inventory".
   ========================================================= */
const INVENTORY = ${JSON.stringify(inv, null, 1)};
`;
fs.writeFileSync(path.join(root, 'src', '84-inventory.js'), out);
console.log(`inventory: ${Object.keys(inv).length} entries -> src/84-inventory.js`);
