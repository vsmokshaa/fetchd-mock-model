/* =========================================================
   CORE — shared state, helpers, stack router, rendering, sheets, toasts, menu and spec panel
   ========================================================= */
const STATE = {
  lang: 'en',
  mode: 'partner',                       // 'partner' | 'rookie'
  user: { phone: '', name: '', email: '', city: 'Chennai', photo: false, consent: false, returning: false, signedIn: false, chose: 'hire', business: '', gstin: '',
    onboarded: true,                     // false from a first OTP until the verification gate is passed
    iq: { earn: {}, hire: {} } },        // interest answers per role, used to suggest gigs and categories
  location: { area: 'Velachery', pin: '600042', addressId: 'ad-home', label: 'Home', line: 'Flat 3B, Lotus Apartments, 14 2nd Main Rd' },
  savedAddresses: DATA.addresses.map(a => ({ ...a })),
  draft: { items: [], cat: null, rookieFirst: null },   // the "cart": task lines {taskId, qty, addons:[ids]}
  booking: {},                           // filled in the post/book flow (phase 3)
  docs: { gigPhotos: [], licence: null },// uploaded documents (phase 3 / 4)
  chosenRookie: null,
  ui: { sheet: null, toast: null, loading: {}, otp: '', otpError: '', otpLeft: 5, resendAt: 0, promo: 0, search: '', searchSection: 'all' }
};

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
const icon = (name, cls = '', style = '') => `<span class="ms ${cls}" aria-hidden="true"${style ? ` style="${style}"` : ''}>${name}</span>`;
const cat = id => DATA.categories.find(c => c.id === id);
const grp = id => DATA.groups.find(g => g.id === id);
const task = id => DATA.tasks.find(t => t.id === id);
const rookie = id => DATA.rookies.find(r => r.id === id);
const setting = k => DATA.settings[k].value;
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
const tone = g => ({ bg: grp(g).color, ink: grp(g).ink });
/* Realistic placeholder imagery: a gradient tile with a large Material Symbol and a soft pattern */
function art(c, h = 120, extra = '') {
  const C = cat(c) || DATA.categories[0]; const t = tone(C.group);
  return `<div class="art" style="height:${h}px;border-radius:12px;position:relative;overflow:hidden;background:
    radial-gradient(circle at 85% 15%,rgba(255,255,255,.55) 0 18%,transparent 19%),
    radial-gradient(circle at 10% 110%,rgba(255,255,255,.35) 0 30%,transparent 31%),${t.bg};display:flex;align-items:center;justify-content:center;${extra}">
    ${icon(C.icon, '', `font-size:${Math.round(h * .42)}px;color:${t.ink};opacity:.9`)}</div>`;
}
function avatar(r, size = 44) {
  const t = tone(r.tone === 'tech' ? 'tech' : r.tone === 'creative' ? 'creative' : r.tone === 'trades' ? 'trades' : 'everyday');
  return `<span class="av" style="width:${size}px;height:${size}px;background:${t.bg};color:${t.ink};font-size:${Math.round(size * .34)}px">${esc(r.ini)}</span>`;
}

/* ---------- registry ---------- */
const SCREENS = {};
const SHEETS = {};
const ACT = {};
const ORDER = [];
const GROUPS = ['Onboarding', 'Partner · Home & browse', 'Partner · Post & book', 'Partner · After booking', 'Rookie · Get verified', 'Rookie · Work', 'Shared', 'Admin web', 'Reference'];
/* Screens not built yet in this delivery: tapping a link to them shows a toast instead of a dead end */
const PLANNED = {};
function screen(id, def) { SCREENS[id] = { id, kind: 'phone', phase: 1, ...def }; ORDER.push(id); }
function sheetDef(id, def) { SHEETS[id] = { id, ...def }; }

/* ---------- navigation: a stack, not a hierarchy ---------- */
const NAV = { cur: null, trail: [], internal: false, dir: 'fade' };
function go(id, opts = {}) {
  if (!SCREENS[id]) { toast(PLANNED[id] ? `${PLANNED[id]} arrives in the next build phase` : 'This screen is not in the prototype', 'construction'); return; }
  STATE.ui.sheet = null;
  if (opts.jump) { NAV.trail = []; NAV.dir = 'fade'; }
  else if (NAV.cur && id !== NAV.cur) {
    const i = NAV.trail.indexOf(id);
    if (i >= 0) { NAV.trail = NAV.trail.slice(0, i); NAV.dir = 'back'; }   // returning to a screen in the trail unwinds it
    else { NAV.trail.push(NAV.cur); NAV.dir = 'fwd'; }
  }
  NAV.cur = id;
  NAV.internal = true;
  if (location.hash !== '#/' + id) location.hash = '#/' + id; else NAV.internal = false;
  enter(id);
  render(true);
}
function back() {
  if (STATE.ui.sheet) { closeSheet(); return; }
  if (!NAV.trail.length) return;
  NAV.cur = NAV.trail.pop(); NAV.dir = 'back';
  NAV.internal = true; location.hash = '#/' + NAV.cur;
  enter(NAV.cur);
  render(true);
}
function enter(id) { const s = SCREENS[id]; if (s && s.enter) s.enter(); }
window.addEventListener('hashchange', () => {
  if (NAV.internal) { NAV.internal = false; return; }
  const id = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
  // Browser Back to the previous screen in the trail is an in-app back (explorer addition)
  if (id && id === NAV.trail[NAV.trail.length - 1]) { STATE.ui.sheet = null; NAV.cur = NAV.trail.pop(); NAV.dir = 'back'; enter(id); render(true); return; }
  // A menu jump or a typed #/ link clears the trail
  go(SCREENS[id] ? id : ORDER[0], { jump: true });
});

/* ---------- sheets and toasts (overlays, never in the back stack) ---------- */
function openSheet(id, arg) { if (!SHEETS[id]) { toast(PLANNED[id] ? `${PLANNED[id]} arrives in the next build phase` : 'This sheet is not in the prototype', 'construction'); return; } STATE.ui.sheet = { id, arg }; render(false); setTimeout(() => { const f = $('#phone .sheet [data-autofocus]') || $('#phone .sheet button, #phone .sheet input'); f && f.focus(); }, 30); }
function closeSheet() { STATE.ui.sheet = null; render(false); }
let toastTimer = null;
function toast(msg, ic = 'check_circle') {
  STATE.ui.toast = { msg, ic, k: Date.now() }; queueMicrotask(() => render(false));   // after any navigation in the same action
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { STATE.ui.toast = null; render(false); }, 2600);
}
/* Real file downloads: inside the claude.ai viewer through its downloads capability (the viewer confirms), opened as a local file through a plain link */
const DL = window.claude && typeof window.claude.use === 'function' ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
function saveFile(filename, blob, okMsg) {
  const plain = () => { const a = document.createElement('a'); const url = URL.createObjectURL(blob); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); toast(okMsg, 'download'); };
  if (!(window.claude && typeof window.claude.use === 'function')) { plain(); return; }
  DL.then(d => {
    if (!d) { toast('Downloads aren\'t available in this view', 'info'); return; }
    d.save({ filename, data: blob }).then(() => toast(okMsg, 'download'), e => { if (e && e.code === 'declined') toast('Download cancelled', 'info'); else if (e && e.code === 'rate_limited') toast('A download is already waiting for your OK', 'info'); else toast('Downloads aren\'t available in this view', 'info'); });
  });
}
/* Skeleton loaders: a screen calls loadFor('id', ms) on enter; while loading, its render shows skeletons */
function loadFor(key, ms = 700) {
  STATE.ui.loading[key] = true;
  setTimeout(() => { STATE.ui.loading[key] = false; if (NAV.cur) render(false); }, ms);
}
const isLoading = k => !!STATE.ui.loading[k];
function skel(lines) { return lines.map(([w, h, mt = 10]) => `<div class="sk" style="width:${w};height:${h}px;margin-top:${mt}px"></div>`).join(''); }

/* ---------- rendering ---------- */
const STATUSBAR = `<div class="sbar" aria-hidden="true"><span>9:41</span><span class="ic">
  <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>
  <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5l2.2-2.6a3.2 3.2 0 0 0-4.4 0zM3.3 6.4a6.8 6.8 0 0 1 9.4 0l1.5-1.7a9 9 0 0 0-12.4 0zM.5 3.3a11 11 0 0 1 15 0L16 2.7a12.5 12.5 0 0 0-16 0z" fill="currentColor"/></svg>
  <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><rect x="24" y="4" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".4"/></svg></span></div>`;
const TABSETS = {
  partner: [['p-home', 'home', 'Home'], ['p-mygigs', 'work', 'My gigs'], ['chat', 'chat', 'Messages'], ['account', 'person', 'Account']],
  rookie: [['r-find', 'grid_view', 'Find gigs'], ['r-mygigs', 'work', 'My gigs'], ['r-earnings', 'account_balance_wallet', 'Earnings'], ['chat', 'chat', 'Messages'], ['account', 'person', 'Account']]
};
function tabsHtml(set, cur) {
  return `<nav class="tabs" aria-label="App tabs">${TABSETS[set].map(([id, ic, l]) =>
    `<button class="tab" data-tab="${id}" ${id === cur || (SCREENS[cur] && SCREENS[cur].tabOf === id) ? 'aria-current="page"' : ''}>${icon(ic)}${l}</button>`).join('')}</nav>`;
}
/* standard top bar with a back button when there is something to go back to */
function topBar(title, right = '', opts = {}) {
  const canBack = NAV.trail.length > 0;
  return `<header class="top">${canBack ? `<button class="ib" data-act="back" aria-label="Back">${icon('arrow_back')}</button>` : (opts.close ? `<button class="ib" data-tab="${opts.close}" aria-label="Close">${icon('close')}</button>` : '')}
    <h1>${esc(title)}</h1>${right}</header>`;
}
function render(nav) {
  const s = SCREENS[NAV.cur]; if (!s) return;
  const site = $('.site');
  site.classList.toggle('wide', s.kind !== 'phone');
  renderMenu(); renderSpec(s); renderTrail();
  const frame = $('#frame');
  // keep focus, caret and scroll positions across re-renders
  const ae = document.activeElement; const fid = ae && ae.id && frame.contains(ae) ? ae.id : null;
  const sel = fid && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  const scrolls = nav ? [] : [...frame.querySelectorAll('.scroll,.sh-body,.wscroll')].map(e => e.scrollTop);
  if (s.kind === 'phone') {
    const out = s.render();
    const sh = STATE.ui.sheet && SHEETS[STATE.ui.sheet.id];
    const shOut = sh ? sh.render(STATE.ui.sheet.arg) : null;
    const t = STATE.ui.toast;
    // overlays animate only when they first appear, not on every re-render (typing, ticking timers)
    const shKey = sh ? STATE.ui.sheet.id + '|' + STATE.ui.sheet.arg : null; const shAnim = sh && render._sh !== shKey; render._sh = shKey;
    const tAnim = t && render._t !== t.k; render._t = t ? t.k : null;
    frame.innerHTML = `<div class="phone ${nav ? '' : 'still'}" id="phone"><div class="screen" role="region" aria-label="${esc(s.title)} screen">
      <div class="island"></div>${STATUSBAR}
      <div class="view ${nav ? NAV.dir : ''}" ${sh ? 'aria-hidden="true"' : ''}>
        ${out.top ?? topBar(s.title)}${typeof offlineBar === 'function' ? offlineBar() : ''}
        <div class="scroll" ${out.scrollStyle ? `style="${out.scrollStyle}"` : ''}>${out.body}</div>
        ${out.bar ? `<div class="bar">${out.bar}</div>` : ''}
        ${s.tabs ? tabsHtml(s.tabs === 'mode' ? STATE.mode : s.tabs, NAV.cur) : ''}
      </div>
      ${sh ? `<div class="scrim ${shAnim ? 'anim' : ''}" data-act="closeSheet"><div class="sheet ${shAnim ? 'anim' : ''}" role="dialog" aria-modal="true" aria-label="${esc(shOut.title)}" data-stop>
        <div class="grab"></div><div class="sh-top"><h2>${esc(shOut.title)}</h2><button class="ib" data-act="closeSheet" aria-label="Close">${icon('close')}</button></div>
        <div class="sh-body">${shOut.body}</div>${shOut.bar ? `<div class="sh-bar">${shOut.bar}</div>` : ''}</div></div>` : ''}
      ${t ? `<div class="toast ${tAnim ? 'anim' : ''}" role="status">${icon(t.ic, 'fill')}<span>${esc(t.msg)}</span></div>` : ''}
    </div></div>`;
    fitPhone();
    placeToast();
  } else {
    const out = s.render();
    frame.innerHTML = s.kind === 'wide'
      ? `<div class="browser" id="browser" style="width:1440px"><div class="bbar"><span class="d" style="background:#E5675C"></span><span class="d" style="background:#E8B13D"></span><span class="d" style="background:#5DBB63"></span><div class="url">admin.fetchd.in/${esc(s.id.replace(/^a-/, ''))}</div></div><div class="wscroll" style="width:1440px">${out.body}</div></div>
         ${STATE.ui.toast ? `<div class="toast" role="status" style="position:fixed;top:24px;bottom:auto;left:50%;transform:translateX(-50%);width:auto;right:auto">${icon(STATE.ui.toast.ic, 'fill')}<span>${esc(STATE.ui.toast.msg)}</span></div>` : ''}`
      : `<div class="refpage">${out.body}</div>`;
    if (s.kind === 'wide') fitWide();
  }
  [...frame.querySelectorAll('.scroll,.sh-body,.wscroll')].forEach((e, i) => { if (scrolls[i] != null) e.scrollTop = scrolls[i]; });
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
  if (nav) { window.scrollTo({ top: 0 }); if (s.after) setTimeout(s.after, 0); }
}
function fitPhone() {
  const ph = $('#phone'); if (!ph) return;
  const narrow = window.innerWidth <= 1180;
  const availH = narrow ? 99999 : window.innerHeight - 70;
  const availW = narrow ? window.innerWidth - 32 : 414;
  const sc = Math.min(1, availH / 868, availW / 414);
  ph.style.transform = sc < 1 ? `scale(${sc})` : '';
  ph.style.marginBottom = sc < 1 ? `${-(868 * (1 - sc))}px` : '';
  ph.style.transformOrigin = narrow ? 'top left' : 'top center';
  $('#frame').style.width = narrow ? (414 * sc) + 'px' : '';
}
/* keep the toast just above whatever is pinned to the bottom (action bar, tabs, draft bar, sheet bar) so it never hides a button */
function placeToast() {
  const scr = $('#phone .screen'); const tEl = scr && scr.querySelector('.toast'); if (!tEl) return;
  const H = el => el ? el.offsetHeight : 0;           // offsetHeight ignores scale and slide-in transforms
  let b;
  if (STATE.ui.sheet) b = H(scr.querySelector('.sheet')) + 10;
  else { const fb = scr.querySelector('.floatbar'); b = Math.max(H(scr.querySelector('.view .bar')) + H(scr.querySelector('.view .tabs')), fb ? 92 + H(fb) : 0, 30) + 10; }
  if (b > 620) { tEl.style.bottom = 'auto'; tEl.style.top = '58px'; } else tEl.style.bottom = b + 'px';
}
function fitWide() {
  const b = $('#browser'); if (!b) return;
  const w = $('#stage').clientWidth; const sc = Math.min(1, w / 1440);
  b.style.transform = `scale(${sc})`; b.style.marginBottom = `${-(b.offsetHeight * (1 - sc))}px`;
}
window.addEventListener('resize', () => { fitPhone(); fitWide(); });

/* ---------- menu, trail and spec ---------- */
function renderMenu() {
  const by = {}; ORDER.forEach(id => { const s = SCREENS[id]; (by[s.group] = by[s.group] || []).push(s); });
  const groupsHtml = GROUPS.filter(g => by[g]).map(g => `<div class="mgrp"><h2>${esc(g)}</h2>${by[g].map((s, i) =>
    `<a class="mitem" href="#/${s.id}" ${s.id === NAV.cur ? 'aria-current="page"' : ''}><span class="n">${s.kind === 'ref' ? '' : i + 1}</span><span>${esc(s.title)}</span>${s.phase > 1 && s.kind !== 'ref' ? `<span class="ph">Phase ${s.phase}</span>` : ''}</a>`).join('')}</div>`).join('');
  const m = $('#menu');
  if (!m.dataset.built) {
    m.dataset.built = '1';
    m.innerHTML = `<div class="menu-head"><div class="menu-brand"><svg width="34" height="34" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="16" fill="#123E3C"/><path d="M24 44V24a8 8 0 0 1 8-8h5" fill="none" stroke="#F1FAF8" stroke-width="6" stroke-linecap="round"/><path d="M17 29h15" stroke="#F1FAF8" stroke-width="6" stroke-linecap="round"/><circle cx="41" cy="41" r="5" fill="#D6FA72"/></svg><h1>Fetchd · App</h1></div>
      <p>Partner, Rookie and admin flows for the ${esc(DATA.city)} pilot. A high-fidelity mockup: tap through the phone, or jump to any screen. The panel on the right is the <b>build spec</b>: data, behaviour, what is fixture, validation and edge cases. Why screens look this way, and what is still open, is under <b>Reference</b>. Phase tags are the build phases in the GigLoop backlog.</p>
      <div class="menu-tools"><button class="pill-btn" id="menuToggle" aria-expanded="false" aria-controls="menuGroups">${icon('menu')}All screens</button><button class="pill-btn" data-site="reset">${icon('restart_alt')}Reset session</button></div></div><div id="menuGroups"></div>`;
    m.classList.add('closed');
  }
  $('#menuGroups').innerHTML = groupsHtml;
}
function renderTrail() {
  const t = NAV.trail.map(id => SCREENS[id] ? SCREENS[id].title : id);
  $('#trail').innerHTML = t.length ? `Back stack: ${t.map(esc).join(' › ')} › <b>${esc(SCREENS[NAV.cur].title)}</b>` : `<b>${esc(SCREENS[NAV.cur].title)}</b> · opened directly, back stack empty`;
}
function renderSpec(s) {
  const sp = s.spec || {};
  const list = (h, xs) => xs && xs.length ? `<h3>${h}</h3><ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const qs = (typeof DECISIONS !== 'undefined' ? DECISIONS : []).filter(d => d.screens && d.screens.includes(s.id));
  const peers = ORDER; const i = peers.indexOf(s.id);
  const prev = SCREENS[peers[(i - 1 + peers.length) % peers.length]], next = SCREENS[peers[(i + 1) % peers.length]];
  const gi = ORDER.filter(id => SCREENS[id].group === s.group).indexOf(s.id) + 1;
  $('#spec').innerHTML = `<div class="kick">${esc(s.group)}${s.kind === 'ref' ? '' : ' · ' + gi}${s.phase > 1 && s.kind !== 'ref' ? ' · Phase ' + s.phase : ''}${s.ref ? ' · ' + esc(s.ref) : ''}</div>
    <h1>${esc(s.title)}</h1>${sp.lead ? `<p class="lead">${sp.lead}</p>` : ''}
    ${list('Data shown and source', sp.data)}${list('Behaviour on each tap', sp.behaviour)}${list('Fixture vs real', sp.fixture)}${list('Validation', sp.validation)}${list('Edge cases', sp.edge)}
    ${qs.length ? `<div class="q"><b>Decisions and open questions for this screen</b><br>${qs.map(d => `<a href="#/ref-decisions" data-dn="${d.n}">#${d.n}</a> ${esc(d.title)}`).join('<br>')}</div>` : ''}
    <div class="pn"><a class="pill-btn" href="#/${prev.id}">${icon('arrow_back')}${esc(prev.title)}</a><a class="pill-btn" href="#/${next.id}">${esc(next.title)}${icon('arrow_forward')}</a></div>`;
}

/* ---------- events (one delegated handler) ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#menuToggle')) { const m = $('#menu'); const open = m.classList.toggle('closed') === false; t.closest('#menuToggle').setAttribute('aria-expanded', String(open)); return; }
  if (t.closest('.mitem')) { $('#menu').classList.add('closed'); return; }
  const site = t.closest('[data-site]');
  if (site && site.dataset.site === 'reset') { location.hash = '#/welcome'; location.reload(); return; }
  if (!t.closest('#frame')) return;
  const stop = t.closest('[data-stop]');
  const el = t.closest('[data-act],[data-go],[data-tab],[data-sheet]');
  if (!el) return;
  // clicks inside a sheet never fall through to the scrim's close action
  if (stop && !stop.contains(el)) return;
  if (el.matches('[aria-disabled="true"],[disabled]')) { if (el.dataset.why) toast(el.dataset.why, 'info'); return; }
  e.preventDefault();
  if (el.dataset.go) go(el.dataset.go);
  else if (el.dataset.tab) go(el.dataset.tab, { jump: true });
  else if (el.dataset.sheet) openSheet(el.dataset.sheet, el.dataset.arg);
  else if (el.dataset.act === 'back') back();
  else if (el.dataset.act === 'closeSheet') closeSheet();
  else if (ACT[el.dataset.act]) ACT[el.dataset.act](el.dataset.arg, el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-model]'); if (!el || !e.target.closest('#frame')) return;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.num !== undefined) v = v === '' ? '' : Number(v);
  setPath(STATE, el.dataset.model, v);
  if (el.dataset.after && ACT[el.dataset.after]) ACT[el.dataset.after](v, el);
  render(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && STATE.ui.sheet) closeSheet();
});
function boot() {
  const icons = document.fonts && document.fonts.load ? document.fonts.load('24px "Material Symbols Rounded"', 'home') : Promise.resolve([1]);
  Promise.race([icons, new Promise(r => setTimeout(() => r([]), 2500))]).then(f => { if (!f || !f.length) document.documentElement.classList.add('no-icons'); });
  icons.then(f => { if (f && f.length) document.documentElement.classList.remove('no-icons'); });   // slow font: swap the dots for icons once it arrives
  const id = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
  go(SCREENS[id] ? id : ORDER[0], { jump: true });
}
