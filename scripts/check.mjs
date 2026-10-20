// Static checks, no browser needed: run with `npm run check` before pushing.
// Confirms all 75 prototype screens and their specs are still in the source, that the inventory,
// backend map and decision references line up, and that the build is reproducible.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const files = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
const prototypeFiles = files.filter(f => /^\d\d-/.test(f) && f < '84');   // the 72-screen prototype plus interest questions, Recruiter verification and Post a gig
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failed++; };

const screenIds = prototypeFiles.flatMap(f => [...read(f).matchAll(/^\s*screen\('([\w-]+)'/gm)].map(m => m[1]));
const specCount = prototypeFiles.reduce((n, f) => n + (read(f).match(/\bspec: \{/g) || []).length, 0);
const sheetIds = prototypeFiles.flatMap(f => [...read(f).matchAll(/sheetDef\('([\w-]+)'/g)].map(m => m[1]));
ok(screenIds.length === 75, `75 prototype screens in source (found ${screenIds.length})`);
ok(new Set(screenIds).size === screenIds.length, 'screen ids are unique');
ok(specCount >= 75, `every screen has a build spec (found ${specCount} spec blocks)`);
ok(sheetIds.length === 34, `34 sheets in source (found ${sheetIds.length})`);

const inv = Function(read('84-inventory.js') + '\nreturn INVENTORY;')();
const known = new Set([...screenIds, ...sheetIds]);
const invMissing = Object.keys(inv).filter(id => !known.has(id));
ok(invMissing.length === 0, `every inventory id exists in the source ${invMissing.length ? '(missing: ' + invMissing.join(', ') + ')' : ''}`);
const notInInv = screenIds.filter(id => !inv[id]);
console.log(`info screens not in screen-inventory.md: ${notInInv.join(', ') || 'none'}`);

const handoff = read('85-handoff.js');
const backendIds = [...handoff.matchAll(/^\s*'([\w-]+)': \[/gm)].map(m => m[1]);
const badBackend = backendIds.filter(id => !screenIds.includes(id));
ok(badBackend.length === 0, `backend map keys are real screens ${badBackend.length ? '(' + badBackend.join(', ') + ')' : ''}`);
// Docs items are doc('text', 'cite'); every part of a cite ("a; b") must start with a GigLoop doc name
const cites = [...handoff.matchAll(/\bdoc\('(?:[^'\\]|\\.)*', '([^']*)'\)/g)].map(m => m[1]);
const docNames = ['03-requirements', '04-gig-rules', '05-data-model', '06-screens', '07-backlog', '08-integrations', '09-design', '10-env-example'];
const badCites = cites.filter(c => c.split('; ').some(part => !docNames.some(d => part.startsWith(d))));
const inferredCount = (handoff.match(/^\s{4}'/gm) || []).length;
ok(cites.length > 0 && badCites.length === 0, `backend Docs items cite a GigLoop doc (${cites.length} cited, ${inferredCount} still inferred) ${badCites.length ? '(bad: ' + badCites.join(' | ') + ')' : ''}`);
const decisions = (read('80-ref.js').match(/^\s{2}\['(conflict|open|default|decided)',/gm) || []).length;
const cited = [...(handoff + read('90-explorer.js')).matchAll(/(?:decision |')#(\d+)\b/g)].map(m => +m[1]);
ok(cited.every(n => n >= 1 && n <= decisions), `decision numbers cited (${[...new Set(cited)].join(', ')}) are within 1â€“${decisions}`);

const out1 = path.join(root, 'dist', '.check-a.html'), out2 = path.join(root, 'dist', '.check-b.html');
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs'), out1]);
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs'), out2]);
ok(fs.readFileSync(out1, 'utf8') === fs.readFileSync(out2, 'utf8'), 'build is reproducible');
const html = fs.readFileSync(out1, 'utf8');
ok(!/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(html), 'no network calls in the built page (fonts are the only external requests)');
fs.rmSync(out1); fs.rmSync(out2);

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
