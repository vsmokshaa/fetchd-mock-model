/* =========================================================
   DEVELOPER EXPLORER — layered on top of the prototype without changing its screens.
   Adds to the spec panel: route and share tools, navigation (code scan + inventory), states,
   implementation status, source labels and a Markdown export. Adds to the menu: search, a
   screen count, prototype controls and keyboard shortcuts. Adds two Reference pages:
   All screens (index) and Build and handoff.
   ========================================================= */
const XP = { q: '', built: new Date().toISOString().slice(0, 10) };
const ORIGINAL_SCREENS = ORDER.length;          // 75: everything defined before this file
const SRC = {
  code: ['Code', 'From the screen\'s build spec in the source'],
  flow: ['Flow map', 'From the authored Screen flow page (FLOW in 80-ref.js); [guards] are the conditions'],
  scan: ['Code scan', 'Found by scanning this screen\'s render code and actions for links; dynamic targets are not listed'],
  inv: ['Inventory', 'From docs/screen-inventory.md, the approved screen list'],
  notes: ['Build notes', 'From docs/build-notes.md'],
  docs: ['Docs', 'Checked against the GigLoop docs (the pdf folder); the citation after the label names the doc and section'],
  inf: ['Inferred', 'Not covered by the GigLoop docs (a prototype default or a data-model gap); unverified, confirm before building']
};
const srcTag = k => `<span class="xp-src xp-src-${k}" title="${esc(SRC[k][1])}">${SRC[k][0]}</span>`;
/* backend items (85-handoff.js): doc(text, cite) objects are verified, plain strings are still inferred */
const cite = c => `${srcTag('docs')} <span class="xp-cite">${esc(c)}</span>`;
const beHtml = x => typeof x === 'string' ? `${esc(x)} ${srcTag('inf')}` : `${esc(x.text)} ${cite(x.doc)}`;
const beMd = x => typeof x === 'string' ? `${x} (Inferred)` : `${x.text} (Docs: ${x.doc})`;
const beCount = xs => `${xs.filter(x => typeof x !== 'string').length}/${xs.length}`;
const beNote = xs => { const n = xs.filter(x => typeof x !== 'string').length; return n === xs.length ? `All ${n} items checked against the GigLoop docs.` : `${n} of ${xs.length} items checked against the GigLoop docs; ${xs.length - n} still inferred.`; };

/* ---------- code scan: which screens and sheets a screen links to ---------- */
const fnText = fns => fns.filter(f => typeof f === 'function').map(f => f.toString()).join('\n');
function scanText(txt, seenActs = new Set(), depth = 0) {
  const go = new Set(), sheets = new Set();
  const grab = (rx, set) => { for (const m of txt.matchAll(rx)) set.add(m[1]); };
  grab(/data-go="([\w-]+)"/g, go); grab(/data-tab="([\w-]+)"/g, go); grab(/\bgo\('([\w-]+)'/g, go);
  grab(/data-sheet="([\w-]+)"/g, sheets); grab(/openSheet\('([\w-]+)'/g, sheets);
  if (depth < 2) {
    const acts = new Set(); grab(/data-act="(\w+)"/g, acts); grab(/data-after="(\w+)"/g, acts); grab(/\bACT\.(\w+)\(/g, acts);
    acts.forEach(a => {
      if (seenActs.has(a) || !ACT[a]) return; seenActs.add(a);
      const r = scanText(ACT[a].toString(), seenActs, depth + 1);
      r.go.forEach(x => go.add(x)); r.sheets.forEach(x => sheets.add(x));
    });
  }
  return { go, sheets };
}
const LINKS = {};
function linksOf(id) {
  if (LINKS[id]) return LINKS[id];
  const s = SCREENS[id];
  const r = scanText(fnText([s.render, s.enter, s.after]));
  const viaSheet = {};
  r.sheets.forEach(sh => {
    if (!SHEETS[sh]) return;
    scanText(fnText([SHEETS[sh].render])).go.forEach(t => { if (t !== id && !r.go.has(t)) (viaSheet[t] = viaSheet[t] || []).push(sh); });
  });
  const out = [...r.go].filter(t => SCREENS[t] && t !== id);
  Object.keys(viaSheet).forEach(t => { if (SCREENS[t] && !out.includes(t)) out.push(t); });
  return (LINKS[id] = { out, viaSheet, sheets: [...r.sheets].filter(x => SHEETS[x]), tabs: s.tabs ? TABSETS[s.tabs === 'mode' ? 'partner' : s.tabs].map(t => t[0]) : [] });
}
let INCOMING = null;
function incomingOf(id) {
  if (!INCOMING) { INCOMING = {}; ORDER.forEach(f => linksOf(f).out.forEach(t => (INCOMING[t] = INCOMING[t] || []).push(f))); }
  return INCOMING[id] || [];
}
/* ---------- authored flow edges (Reference › Screen flow) ---------- */
const flowKey = k => k.replace(/^x:/, '').replace(/|.*$/, '');
const FLOW_OUT = {}, FLOW_IN = {};
(typeof FLOW !== 'undefined' ? FLOW : []).forEach(L => L.edges.forEach(([f, t, g]) => {
  const a = flowKey(f), b = flowKey(t);
  (FLOW_OUT[a] = FLOW_OUT[a] || []).push([b, g, L.lane]); (FLOW_IN[b] = FLOW_IN[b] || []).push([a, g, L.lane]);
}));
const flowItem = ([id, g]) => `${SCREENS[id] ? scrLink(id) : `<code class="xp-code">${esc(id)}</code>`} <span class="xp-dim">[${esc(g)}]</span>`;

/* ---------- linkify ids inside inventory text ---------- */
function linkIds(txt) {
  return esc(txt).replace(/\b([a-z]+(?:-[a-z]+)+|welcome|login|otp|profile|location|account|notifications|help|chat)\b/g,
    m => SCREENS[m] ? `<a href="#/${m}" class="xp-id">${m}</a>` : SHEETS[m] ? `<code>${m}</code>` : m);
}
const scrLink = id => `<a href="#/${id}" class="xp-chip" title="#/${id}">${esc(SCREENS[id].title)}</a>`;

/* ---------- states that apply to a screen ---------- */
function statesFor(s) {
  const out = [];
  if (s.kind === 'phone') out.push(['Offline: banner on this screen; server actions explain instead of acting. Turn it on with the Offline control in the menu.', 'notes']);
  (typeof STATES_LIST !== 'undefined' ? STATES_LIST : []).forEach(st => st.live.forEach(([act, arg, label]) => {
    const target = act === 'stLoad' || act === 'stOffline' || act === 'stGo' ? arg : act === 'stEmpty' ? { search: 'p-search', feed: 'r-find', area: 'location' }[arg] : act === 'stLocked' ? 'r-startotp' : act === 'stSusp' ? 'r-strikes' : act === 'stErr' ? 'st-error' : act === 'stPerm' ? 'st-permission' : '';
    if (target === s.id && act !== 'stOffline') out.push([`${st.name}: ${st.when} <button class="xp-mini" data-xp="state" data-a="${act}" data-arg="${esc(arg)}">Show it</button>`, 'code']);
  }));
  const L = linksOf(s.id);
  ['st-error', 'pay-failed', 'cannot-fulfil', 'st-permission'].forEach(e => { if (L.out.includes(e)) out.push([`Can lead to ${scrLink(e)}`, 'scan']); });
  return out;
}

/* ---------- spec panel ---------- */
const baseRenderSpec = renderSpec;
renderSpec = function (s) {
  baseRenderSpec(s);
  const sp = $('#spec');
  sp.querySelectorAll('h3').forEach(h => h.insertAdjacentHTML('beforeend', ' ' + srcTag('code')));
  const inv = INVENTORY[s.id];
  const L = linksOf(s.id), inc = incomingOf(s.id);
  const sec = (title, tag, body) => body ? `<h3>${title} ${tag}</h3>${body}` : '';
  const ul = xs => xs.length ? `<ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const chips = ids => ids.length ? `<div class="xp-chips">${ids.map(scrLink).join('')}</div>` : '';
  let nav = '';
  if (s.kind !== 'ref') {
    const fo = FLOW_OUT[s.id] || [], fi = FLOW_IN[s.id] || [];
    nav += sec('Next in the flow', srcTag('flow'), fo.length ? `<ul class="xp-flow">${fo.map(e => `<li>${flowItem(e)}</li>`).join('')}</ul>` : '<p class="xp-note">Not drawn on the Screen flow; see the links below.</p>');
    if (fi.length) nav += sec('Comes from in the flow', srcTag('flow'), `<ul class="xp-flow">${fi.map(e => `<li>${flowItem(e)}</li>`).join('')}</ul>`);
    const flowIds = new Set([...fo, ...fi].map(e => e[0]));
    nav += sec('Other links found in code', srcTag('scan'), (L.out.filter(x => !flowIds.has(x)).length ? chips(L.out.filter(x => !flowIds.has(x))) : '<p class="xp-note">None beyond the flow. Links built from variables are not detected.</p>') + (Object.keys(L.viaSheet).length ? `<p class="xp-note">Only through a sheet: ${Object.entries(L.viaSheet).map(([t, shs]) => `${SCREENS[t] ? scrLink(t) : t} <span class="xp-dim">via ${shs.join(', ')}</span>`).join(' · ')}</p>` : ''));
    const incOther = inc.filter(x => !x.startsWith('ref-') && !flowIds.has(x));
    if (incOther.length) nav += sec('Also linked from', srcTag('scan'), chips(incOther));
    nav += sec('Sheets opened here', srcTag('scan'), L.sheets.length ? `<div class="xp-chips">${L.sheets.map(x => `<code class="xp-code">${x}</code>`).join('')}</div>` : '');
    if (L.tabs.length) nav += `<p class="xp-note">Tab bar: ${L.tabs.filter(t => SCREENS[t]).map(t => `<a href="#/${t}" class="xp-id">${t}</a>`).join(' · ')}${s.tabs === 'mode' ? ' (Partner set shown; Rookie mode swaps it)' : ''}</p>`;
  }
  const invHtml = inv ? ul([
    inv.ref ? `Doc ref: <b>${esc(inv.ref)}</b> · Phase ${esc(inv.phase || '–')}` : '',
    inv.entries ? `Entry points: ${linkIds(inv.entries)}` : '',
    inv.exits ? `Exits: ${linkIds(inv.exits)}` : ''].filter(Boolean)) : `<p class="xp-note">Not in the screen inventory (${s.id.startsWith('st-') ? 'added in Phase 5 for the States page' : 'explorer page'}).</p>`;
  const st = statesFor(s);
  const be = BACKEND[s.id];
  const status = [
    s.kind === 'ref' ? 'Reference page (explorer documentation, not an app screen)' : `<b>Prototype:</b> interactive in the browser · ${s.kind === 'wide' ? 'Admin web frame' : 'phone frame'} · Phase ${s.phase}`,
    s.kind !== 'ref' ? '<b>Data:</b> sample fixtures in memory only; nothing is sent or stored' : ''
  ].filter(Boolean);
  const extra = `<div class="xp-extra">
    ${nav ? `<h2 class="xp-h2">Navigation</h2>${nav}<h3>Documented flow ${srcTag('inv')}</h3>${invHtml}` : ''}
    ${st.length ? `<h2 class="xp-h2">States</h2>${ul(st.map(([t, k]) => `${t} ${srcTag(k)}`))}` : ''}
    <h2 class="xp-h2">Implementation status</h2>${ul(status)}
    ${be ? `<h3>Backend still to build</h3><p class="xp-note">${beNote(be)}</p>${ul(be.map(beHtml))}${s.id in REALTIME ? `<p class="xp-note">Needs realtime updates ${REALTIME[s.id] ? `(Supabase Realtime) ${cite(REALTIME[s.id])}` : `(push or websocket) ${srcTag('inf')}`}</p>` : ''}` : ''}
    <p class="xp-legend">Sources: ${Object.keys(SRC).map(srcTag).join(' ')} · hover a label for what it means.</p></div>`;
  const pn = sp.querySelector('.pn');
  pn ? pn.insertAdjacentHTML('beforebegin', extra) : sp.insertAdjacentHTML('beforeend', extra);
  sp.insertAdjacentHTML('afterbegin', `<div class="xp-bar"><code class="xp-route" title="Route">#/${esc(s.id)}</code>
    <button class="xp-ib" data-xp="copy" title="Copy a link to this screen">${icon('link')}<span>Copy link</span></button>
    <button class="xp-ib" data-xp="md" title="Copy this spec as Markdown">${icon('content_copy')}<span>Spec as Markdown</span></button>
    <a class="xp-ib" href="#/${esc(s.id)}" target="_blank" rel="noopener" title="Open this screen in a new tab">${icon('open_in_new')}<span>New tab</span></a></div>`);
};

function specMarkdown(s) {
  const strip = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const sp = s.spec || {}; const inv = INVENTORY[s.id]; const L = linksOf(s.id);
  const list = (h, xs) => xs && xs.length ? `\n### ${h}\n${xs.map(x => `- ${strip(x)}`).join('\n')}\n` : '';
  return `## ${s.title} (\`#/${s.id}\`)\n\n${s.group}${s.ref ? ' · ' + s.ref : ''} · Phase ${s.phase}\n\nLink: ${location.href.split('#')[0]}#/${s.id}\n\n${strip(sp.lead || '')}\n`
    + list('Data shown and source', sp.data) + list('Behaviour on each tap', sp.behaviour) + list('Fixture vs real', sp.fixture)
    + list('Validation', sp.validation) + list('Edge cases', sp.edge)
    + list('Next in the flow', (FLOW_OUT[s.id] || []).map(([t, g]) => `${SCREENS[t] ? SCREENS[t].title : t} (#/${t}) [${g}]`))
    + list('Comes from in the flow', (FLOW_IN[s.id] || []).map(([t, g]) => `${SCREENS[t] ? SCREENS[t].title : t} (#/${t}) [${g}]`))
    + list('Other links (code scan)', L.out.map(t => `${SCREENS[t].title} (#/${t})`))
    + list('Reached from (code scan)', incomingOf(s.id).map(t => `${SCREENS[t].title} (#/${t})`))
    + (inv ? list('Documented flow (inventory)', [inv.entries && 'Entry: ' + inv.entries, inv.exits && 'Exits: ' + inv.exits].filter(Boolean)) : '')
    + list('Backend still to build', (BACKEND[s.id] || []).map(beMd));
}

/* ---------- menu: search, count, controls ---------- */
const baseRenderMenu = renderMenu;
renderMenu = function () {
  baseRenderMenu();
  const head = $('#menu .menu-head');
  if (!$('#xpSearch')) {
    head.querySelector('.menu-tools').insertAdjacentHTML('beforeend',
      `<button class="pill-btn" data-xp="resetHere" title="Clear all demo data and reopen this screen">${icon('refresh')}Reset, stay here</button>
       <button class="pill-btn" data-xp="offline" id="xpOffline" aria-pressed="false">${icon('wifi_off')}Offline</button>`);
    head.insertAdjacentHTML('beforeend', `<label class="xp-search">${icon('search')}<span class="sr">Find a screen</span>
      <input id="xpSearch" type="search" placeholder="Find a screen: name, id or ref (press /)" autocomplete="off"></label>
      <div class="xp-count" id="xpCount"></div>`);
  }
  const off = $('#xpOffline'); if (off) { off.setAttribute('aria-pressed', String(!!(STATE.sim && STATE.sim.offline))); off.classList.toggle('on', !!(STATE.sim && STATE.sim.offline)); }
  $('#menuGroups').querySelectorAll('.mitem').forEach(a => { const id = a.getAttribute('href').slice(2); a.title = '#/' + id; a.dataset.id = id; });
  filterMenu();
};
function filterMenu() {
  const q = XP.q.trim().toLowerCase(); let shown = 0;
  $('#menuGroups').querySelectorAll('.mgrp').forEach(g => {
    let any = 0;
    g.querySelectorAll('.mitem').forEach(a => {
      const s = SCREENS[a.dataset.id];
      const hit = !q || [s.title, s.id, s.ref || '', s.group].join(' ').toLowerCase().includes(q);
      a.hidden = !hit; if (hit) { any++; shown++; }
    });
    g.hidden = !any;
  });
  // searching opens the collapsed (narrow-screen) menu; clearing the search closes it again
  if (q && $('#menu').classList.contains('closed')) { $('#menu').classList.remove('closed'); XP.opened = true; }
  else if (!q && XP.opened) { $('#menu').classList.add('closed'); XP.opened = false; }
  $('#xpCount').textContent = q ? `${shown} of ${ORDER.length} match` : `${ORIGINAL_SCREENS} prototype screens · ${Object.keys(SHEETS).length} sheets · ${ORDER.length - ORIGINAL_SCREENS} explorer pages`;
}
document.addEventListener('input', e => { if (e.target.id === 'xpSearch') { XP.q = e.target.value; filterMenu(); } });

/* ---------- explorer toast (works on every frame type) ---------- */
let xpTimer = null;
function xpToast(msg) {
  let el = $('#xpToast'); if (!el) { document.body.insertAdjacentHTML('beforeend', '<div id="xpToast" class="xp-toast" role="status"></div>'); el = $('#xpToast'); }
  el.textContent = msg; el.classList.add('on'); clearTimeout(xpTimer); xpTimer = setTimeout(() => el.classList.remove('on'), 2200);
}
function copyText(txt, ok) {
  const done = () => xpToast(ok);
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, () => fallback());
  else fallback();
  function fallback() { const t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { xpToast('Copy failed: select the text manually'); } t.remove(); }
}

/* ---------- explorer actions and shortcuts ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xp]'); if (!b) return;
  const s = SCREENS[NAV.cur];
  switch (b.dataset.xp) {
    case 'copy': copyText(location.href.split('#')[0] + '#/' + s.id, 'Link copied: #/' + s.id); break;
    case 'md': copyText(specMarkdown(s), 'Spec copied as Markdown'); break;
    case 'resetHere': location.hash = '#/' + s.id; location.reload(); break;
    case 'offline': STATE.sim.offline = !STATE.sim.offline; render(false); xpToast(STATE.sim.offline ? 'Offline mode on: phone screens show the banner' : 'Back online'); break;
    case 'state': if (ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.arg); break;
    case 'step': { const i = ORDER.indexOf(NAV.cur); go(ORDER[(i + Number(b.dataset.d) + ORDER.length) % ORDER.length], { jump: true }); break; }
  }
});
document.addEventListener('keydown', e => {
  const typing = e.target.closest('input,textarea,select,[contenteditable="true"]');
  if (e.key === 'Escape' && e.target.id === 'xpSearch') { e.target.value = ''; XP.q = ''; filterMenu(); e.target.blur(); return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); const i = $('#xpSearch'); i && i.focus(); }
  else if (e.key === ']' || e.key === '[') { const i = ORDER.indexOf(NAV.cur); go(ORDER[(i + (e.key === ']' ? 1 : -1) + ORDER.length) % ORDER.length], { jump: true }); }
});

/* ---------- Reference · All screens ---------- */
screen('ref-screens', {
  title: 'All screens (index)', group: 'Reference', kind: 'ref', phase: 5,
  render() {
    const rows = ORDER.slice(0, ORIGINAL_SCREENS).map((id, i) => {
      const s = SCREENS[id]; const sp = s.spec || {}; const L = linksOf(id);
      const n = ['data', 'behaviour', 'fixture', 'validation', 'edge'].filter(k => sp[k] && sp[k].length).length;
      return `<tr data-q="${esc([s.title, id, s.ref || '', s.group].join(' ').toLowerCase())}"><td class="xp-num">${i + 1}</td><td><a href="#/${id}"><b>${esc(s.title)}</b></a><div class="xp-dim"><code>#/${id}</code></div></td>
        <td>${esc(s.group)}</td><td>${esc(s.ref || '–')}</td><td>${s.kind === 'ref' ? '–' : s.phase}</td><td>${s.kind === 'wide' ? 'Admin web' : s.kind === 'ref' ? 'Reference' : 'Phone'}</td>
        <td>${n}/5</td><td>${(FLOW_OUT[id] || []).length} / ${L.out.length}</td><td>${BACKEND[id] ? beCount(BACKEND[id]) : '–'}</td></tr>`;
    }).join('');
    return {
      body: `<div class="ref-head"><h1>All screens</h1><p>Every screen in the prototype with its route, doc reference and build phase. Click a name to open it live. <b>Spec</b> counts the filled spec sections (data, behaviour, fixture, validation, edge cases). <b>Links</b> shows outgoing edges on the Screen flow / outgoing links found by the code scan. <b>Backend</b> shows backend items checked against the GigLoop docs / all backend items; the rest are labelled Inferred.</p>
        <label class="dec-search" style="margin-top:16px;max-width:420px">${icon('search')}<input type="search" id="xpIdx" placeholder="Filter by name, id, ref or group" autocomplete="off"></label></div>
        <div class="xp-tablewrap"><table class="xp-table"><thead><tr><th>#</th><th>Screen and route</th><th>Group</th><th>Doc ref</th><th>Phase</th><th>Frame</th><th>Spec</th><th>Links</th><th>Backend</th></tr></thead><tbody>${rows}</tbody></table></div>`
    };
  },
  spec: {
    lead: 'Explorer page: an index of all 75 prototype screens for developers. Not part of the Fetchd app.',
    behaviour: ['Filter narrows the table as you type', 'Each name opens that screen with an empty back stack, the same as a shared link'],
    fixture: ['Counts are computed live from the source each time the page opens']
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'xpIdx') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.xp-table tbody tr').forEach(tr => { tr.hidden = !!q && !tr.dataset.q.includes(q); });
});

/* ---------- Reference · Build and handoff ---------- */
screen('ref-handoff', {
  title: 'Build and handoff', group: 'Reference', kind: 'ref', phase: 5,
  render() {
    const card = (ic, h, items) => `<article class="st-card"><div class="st-ic">${icon(ic)}</div><h2>${h}</h2><ul class="xp-ul">${items.map(x => `<li>${x}</li>`).join('')}</ul></article>`;
    return {
      body: `<div class="ref-head"><h1>Build and handoff</h1><p>What this prototype proves, what is only simulated, and what the backend team still has to build. From <code>docs/build-notes.md</code>, plus explorer notes. Built ${XP.built}.</p></div>
      <div class="st-grid">
        ${card('check_circle', 'Works for real in the browser', ['Validation: Luhn and expiry for cards; Verhoeff for Aadhaar; PAN, IFSC, GSTIN and UPI formats; minimum lengths', 'Contact blocking in chat and applications', 'File previews for photos, bills, licences and submitted work', 'Real downloads: receipt PDF, Admin CSV, decisions Markdown', 'Admin and app share state: settings, categories and SOS', 'Rules: code locks after 5 tries, "On my way" window, overlapping gigs blocked, late-cancel strikes, cash mismatch opens a dispute', 'Offline mode banner and blocking'])}
        ${card('science', 'Simulated (fixture)', ['All people, gigs, chats, payouts, admin queues and reports are sample data', 'OTPs are fixed: <code>123456</code> (login and KYC), <code>246810</code> (admin)', 'Payment, KYC, penny drop, background check, calls and selfie match have no provider', 'Dashed "Prototype control" boxes play the other person or skip time', 'Tamil copy is a draft covering only Welcome'])}
        ${card('dns', 'Backend still to build', ['Auth (phone OTP, sessions), users, addresses', 'Catalogue, search, coverage and matching', 'Gigs state machine, codes, timers, realtime updates', 'Payments and escrow (Razorpay), refunds, payouts, wallets', 'KYC, selfie, PAN and bank, background check providers', 'Messaging with masked calls, notifications, SOS pipeline', 'Admin APIs with roles and audit log', 'Each screen lists its items under "Backend still to build": <b>Docs</b> items cite the GigLoop doc section, <b>Inferred</b> ones are not covered by the docs'])}
        ${card('help', 'Open questions', ['#1 Languages: English only or English and Tamil', '#2 Pilot city (Chennai assumed)', '#3 Admin sign-in method', '#4 Business numbers are samples', '#17 Video calls in v1', 'Data model gaps: appeals, wallet adjustments, content reports, multi-skill documents', '<a href="#/ref-decisions">All decisions and open questions</a>'])}
        ${card('warning', 'Known limitations of the explorer', ['State lives in memory: a reload or Reset clears it, and a shared link opens the screen with default sample data, not the sender\'s state', 'Sheets have no URLs; open them from their screen', 'Browser Back follows the in-app back stack; a typed link starts a new stack', 'Code scan misses links built from variables; the inventory covers the documented ones', 'Icons and fonts load from Google Fonts; offline, icons show as dots'])}
        ${card('keyboard', 'Shortcuts', ['<b>/</b> find a screen', '<b>[</b> and <b>]</b> previous and next screen', '<b>Esc</b> close a sheet or clear the search'])}
      </div>`
    };
  },
  spec: {
    lead: 'Explorer page: build status for the development team. Not part of the Fetchd app.',
    behaviour: ['Links open the Decisions page'],
    fixture: ['Content comes from build-notes.md; per-screen backend items are labelled Docs (with a citation) or Inferred']
  }
});
