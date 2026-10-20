/* =========================================================
   ROOKIE · GET VERIFIED — R1 intro, R2 skills, R3 work area, R9 status, R4 Aadhaar KYC, R5 selfie,
   R6 PAN and bank, R7 background check, R8 licences; and R24 strikes and standing (Rookie · Work)
   Hard rule: the full Aadhaar number never enters STATE. It lives only in the RVF scratch object while typed
   (the provider's window in the real app) and is wiped the moment the OTP is requested. Same for PAN and account number.
   ========================================================= */

/* ---------- state ---------- */
Object.assign(STATE.rookie, {
  where: null,                 // 'remote' | 'onsite'
  area: null, radius: setting('maxRadiusKm'),
  aadhaarLast4: '', kycName: '', kycDob: '', kycRef: '', kycMethod: 'digilocker',
  selfieScore: null,
  payMethod: null,             // 'bank' | 'upi': not everyone has PAN and bank details handy
  upiId: '', upiName: '', upi: { stage: 'edit', draft: '', demo: 'match', score: null },
  panLast4: '', panName: '', panNameMatch: null, accountLast4: '', ifsc: '', bankName: '', bankBranch: '', holderName: '',
  bgResult: null, bgDone: '', bgForm: { father: '', address: '', years: '3+', consent: false },
  licences: {},                // { [categoryId]: { type, number, expiry, noExpiry, file, status, note } }
  kyc: { stage: 'consent', consent: false, otp: '', otpErr: '', left: 3, dup: false, last4p: '' },
  selfie: { stage: 'ready', outcome: 'pass', tries: 0 },
  bank: { panStage: 'edit', pennyStage: 'edit', demoPan: 'match', demoBank: 'match', panScore: null, holderScore: null },
  strikeDemo: 1, appeal: { strike: '', reason: '', text: '' }, appeals: {},
  onsitePaused: false
}, { steps: Object.assign({ kyc: 'none', selfie: 'none', bank: 'none', bg: 'none' }, STATE.rookie.steps || {}) });

/* sensitive scratch fields: never in STATE, wiped after use */
const RVF = { aadhaar: '', pan: '', acct: '', acct2: '', ifsc: '' };
const RVF_CLEAN = {
  aadhaar: v => v.replace(/[^\d ]/g, '').slice(0, 14),
  pan: v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
  acct: v => v.replace(/\D/g, '').slice(0, 18),
  acct2: v => v.replace(/\D/g, '').slice(0, 18),
  ifsc: v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11)
};
document.addEventListener('input', e => {
  const el = e.target.closest && e.target.closest('[data-rvf]'); if (!el || !el.closest('#frame')) return;
  const k = el.dataset.rvf; RVF[k] = RVF_CLEAN[k](el.value);
  const B = STATE.rookie.bank;
  if (k === 'pan' && B.panStage !== 'edit') B.panStage = 'edit';
  if (k !== 'pan' && k !== 'aadhaar' && B.pennyStage !== 'edit') B.pennyStage = 'edit';
  render(false);
});
/* Enter or Space on a label[role=button] opens its file picker */
document.addEventListener('keydown', e => { const l = e.target.closest && e.target.closest('[data-rvkey]'); if (l && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = l.querySelector('input'); i && i.click(); } });

/* ---------- fixtures local to this flow ---------- */
const RV = {
  maxSkills: 6,
  testAadhaar: '4918 3726 5019', dupAadhaar: '9876 5432 1096', badAadhaar: '2345 6789 0125',
  matchPass: 80, matchReview: 60,           // selfie match thresholds (sample values)
  ifsc: {
    SBIN0006234: ['State Bank of India', 'Velachery Main Road, Chennai'],
    HDFC0001862: ['HDFC Bank', 'Adyar, Chennai'],
    ICIC0006017: ['ICICI Bank', 'T. Nagar, Chennai'],
    IOBA0000318: ['Indian Overseas Bank', 'Mylapore, Chennai'],
    IDIB000A031: ['Indian Bank', 'Anna Nagar, Chennai'],
    CNRB0002789: ['Canara Bank', 'Tambaram West, Chennai'],
    KKBK0000463: ['Kotak Mahindra Bank', 'Guindy, Chennai']
  },
  banks: { SBIN: 'State Bank of India', HDFC: 'HDFC Bank', ICIC: 'ICICI Bank', IOBA: 'Indian Overseas Bank', IDIB: 'Indian Bank', CNRB: 'Canara Bank', KKBK: 'Kotak Mahindra Bank', UTIB: 'Axis Bank', BARB: 'Bank of Baroda', PUNB: 'Punjab National Bank', TMBL: 'Tamilnad Mercantile Bank', KVBL: 'Karur Vysya Bank', CIUB: 'City Union Bank' },
  licTypes: {
    electrical: [['Wireman licence', 'licence'], ['Electrical contractor licence', 'licence'], ['ITI certificate · Electrician', 'cert'], ['Skill India (NSDC) certificate · Electrician', 'cert']],
    plumbing: [['ITI certificate · Plumber', 'cert'], ['Skill India (NSDC) certificate · Plumbing', 'cert'], ['Municipal plumber licence', 'licence']],
    ac: [['ITI certificate · Refrigeration and AC', 'cert'], ['Skill India (NSDC) certificate · AC technician', 'cert'], ['Refrigerant handling certificate', 'licence']]
  },
  strikes: [
    { id: 'st-1', date: '2 Oct 2026', until: '1 Nov', kind: 'Late cancellation', ic: 'event_busy', gig: 'Split AC service · Adyar', why: `You cancelled 5 hours before the slot, inside the ${setting('rookieCancelHours')}-hour window. The Partner got a full refund and a priority re-post.` },
    { id: 'st-2', date: '9 Oct 2026', until: '8 Nov', kind: 'No-show', ic: 'person_off', gig: 'Ceiling fan install × 2 · Velachery', why: 'You didn\'t tap On my way or arrive. The Partner marked a no-show 30 minutes after the slot started.' },
    { id: 'st-3', date: '14 Oct 2026', until: '13 Nov', kind: 'Missed remote deadline', ic: 'timer_off', gig: 'Logo for a tiffin centre · Remote', why: 'Work wasn\'t submitted by the deadline and the Partner cancelled with a full refund.' }
  ],
  oldStrike: { id: 'st-0', date: '21 Aug 2026', until: '20 Sep', kind: 'Late cancellation', ic: 'event_busy', gig: 'Deep clean · 2BHK · Velachery', why: 'Cancelled 3 hours before the slot.' },
  appealReasons: ['Partner asked me to cancel', 'Medical emergency', 'Partner was not reachable', 'App or payment problem', 'Something else']
};
const RV_STEP = {
  kyc: { t: 'Aadhaar KYC', ic: 'badge', go: 'r-kyc', min: 5, why: 'Confirms who you are. Needed for every gig.' },
  selfie: { t: 'Selfie check', ic: 'face', go: 'r-selfie', min: 1, why: 'A live selfie matched to your Aadhaar photo.' },
  bank: { t: 'Payout details', ic: 'account_balance', go: 'r-bank', min: 3, why: 'Where your earnings are paid: a bank account, or a UPI ID like GPay.' },
  bg: { t: 'Background check', ic: 'policy', go: 'r-bgcheck', min: 2, why: 'Court-records check, for gigs at Partners\' homes.' },
  licence: { t: 'Trade licence', ic: 'workspace_premium', go: 'r-licence', min: 3, why: 'For electrician, plumber and AC skills.' }
};
const RV_TAG = { none: ['Not started', 't-sand', 'radio_button_unchecked'], review: ['In review', 't-warn', 'hourglass_top'], done: ['Done', 't-ok', 'check_circle'], failed: ['Failed', 't-bad', 'error'] };

/* ---------- helpers ---------- */
const rvName = () => STATE.user.name || 'Priya Raman';
const rvSkills = () => STATE.rookie.skills.map(cat).filter(Boolean);
const rvLicCats = () => rvSkills().filter(c => c.needs.includes('Licence'));
function rvForced() {                        // where the skills force the work mode, or null when the Rookie can choose
  const C = rvSkills(); if (!C.length) return null;
  if (C.some(c => !c.where.includes('remote'))) return 'onsite';
  if (C.every(c => !c.where.includes('onsite'))) return 'remote';
  return null;
}
const rvWhere = () => rvForced() || STATE.rookie.where;
function rvNeeds() {
  const s = ['kyc', 'selfie', 'bank'];
  if (rvWhere() === 'onsite') s.push('bg');
  if (rvLicCats().length) s.push('licence');
  return s;
}
function rvLic(id) { const L = STATE.rookie.licences; return L[id] || (L[id] = { type: '', number: '', expiry: '', noExpiry: false, file: null, status: 'none', note: '' }); }
function rvStep(k) {
  if (k !== 'licence') return STATE.rookie.steps[k] || 'none';
  const st = rvLicCats().map(c => rvLic(c.id).status); if (!st.length) return 'none';
  if (st.every(s => s === 'done')) return 'done';
  if (st.includes('failed')) return 'failed';
  if (st.every(s => s === 'review' || s === 'done')) return 'review';
  return 'none';
}
const rvTag = s => { const t = RV_TAG[s] || RV_TAG.none; return `<span class="tag ${t[1]}">${icon(t[2], s === 'done' ? 'fill' : '', 'font-size:15px')}${t[0]}</span>`; };
const rvMask4 = l4 => `XXXX XXXX ${esc(l4)}`;
/* the checklist the KYC and selfie screens return to: the Recruiter's or the Rookie's */
const rvHome = () => STATE.ui.kycFrom === 'p-verify' ? 'p-verify' : 'r-status';
function rvTop(title) {
  if (NAV.trail.length) return topBar(title);
  if (!STATE.user.onboarded) return `<header class="top"><h1>${esc(title)}</h1></header>`;   // first-time setup: no way out to Home
  return `<header class="top"><button class="ib" data-act="rvLeave" aria-label="Close Rookie setup">${icon('close')}</button><h1>${esc(title)}</h1></header>`;
}
function rvDemo(title, inner) { return `<div class="rv-demo" role="group" aria-label="Prototype control: ${esc(title)}"><span class="rv-demo-k">${icon('science', '', 'font-size:16px')}Prototype control · ${esc(title)}</span>${inner}</div>`; }
function rvSeg(label, cur, opts, act) { return `<div class="seg" role="group" aria-label="${esc(label)}">${opts.map(([v, l]) => `<button aria-pressed="${cur === v}" data-act="${act}" data-arg="${v}">${esc(l)}</button>`).join('')}</div>`; }
function rvNote(kind, ic, html, extra = '') {
  const s = { ok: 'background:var(--success-soft);color:#23603D', warn: 'background:var(--warning-soft);color:#854D0E', bad: 'background:var(--danger-soft);color:var(--danger)', info: 'background:var(--info-soft);color:var(--tech-ink)', sand: 'background:var(--sand);color:var(--ink)' }[kind];
  return `<div class="notice" style="${s};${extra}">${icon(ic)}<span>${html}</span></div>`;
}
const rvErr = m => `<span class="err">${icon('error', '', 'font-size:16px')}${m}</span>`;
const rvOk = m => `<span class="hint rv-okline">${icon('check_circle', 'fill', 'font-size:16px')}${m}</span>`;
function rvTitle(s) { return s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()); }
function rvNameScore(a, b) {                 // token match with initials: 1 for a full token, 0.5 for a matching initial
  const T = s => s.toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  const A = T(a), B = T(b); if (!A.length || !B.length) return 0;
  let hit = 0; const used = new Set();
  A.forEach(x => { let best = -1, val = 0; B.forEach((y, j) => { if (used.has(j)) return; const v = x === y ? 1 : ((x.length === 1 && y[0] === x) || (y.length === 1 && x[0] === y)) ? .5 : 0; if (v > val) { val = v; best = j; } }); if (best >= 0) { used.add(best); hit += val; } });
  return Math.round(hit / Math.max(A.length, B.length) * 100);
}
function rvMinutes() { return rvNeeds().reduce((s, k) => s + RV_STEP[k].min, 0); }
const rvToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const rvIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rvFmtDate = iso => { const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
/* Verhoeff checksum, as UIDAI uses for the last Aadhaar digit */
const VH_D = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];
const VH_P = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 8, 7, 6, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]];
function verhoeff(num) { let c = 0; String(num).split('').reverse().forEach((x, i) => { c = VH_D[c][VH_P[i % 8][+x]]; }); return c === 0; }
function aadhaarCheck(raw) {                 // null = empty, '' = valid, {hint} or {err}
  const d = raw.replace(/\D/g, ''); if (!d) return null;
  if (/^[01]/.test(d)) return { err: 'Aadhaar numbers never start with 0 or 1' };
  if (d.length < 12) return { hint: `${12 - d.length} more ${12 - d.length === 1 ? 'digit' : 'digits'}` };
  if (!verhoeff(d)) return { err: 'This isn\'t a valid Aadhaar number. Check for a typo.' };
  return '';
}

/* leave setup: an unverified Rookie goes back to hiring; progress is kept */
ACT.rvLeave = () => {
  if (STATE.rookie.verified) { go('account', { jump: true }); return; }
  STATE.mode = 'partner'; go('p-home', { jump: true });
  toast('Setup saved. Finish it any time from Account', 'bookmark');
};

/* =========================================================
   R1 Rookie intro
   ========================================================= */
screen('r-intro', {
  title: 'Become a Rookie', group: 'Rookie · Get verified', phase: 2, ref: 'R1',
  render() {
    const R = STATE.rookie; const known = R.skills.length > 0; const need = rvNeeds();
    const started = known || Object.values(R.steps).some(s => s !== 'none');
    const item = (k, cond) => { const s = RV_STEP[k]; const on = need.includes(k);
      return `<li class="rv-need ${!on && known ? 'off' : ''}"><span class="rv-need-ic">${icon(s.ic)}</span><span class="col" style="flex:1;gap:2px"><b>${s.t}</b><span class="small body">${s.why}</span>
        ${cond && !known ? `<span class="small" style="color:var(--accent-text);font-weight:800">${cond}</span>` : ''}${cond && known && !on ? '<span class="small muted" style="font-weight:800">Not needed for your skills</span>' : ''}</span><span class="small muted rv-min">${s.min} min</span></li>`; };
    const docs = ['Aadhaar card, or the mobile number linked to it', 'PAN card and bank passbook, or just your UPI ID (GPay, PhonePe, Paytm)'];
    if (known && rvWhere() === 'onsite') docs.push('Your current address');
    if (rvLicCats().length) docs.push(`Licence or certificate for ${rvLicCats().map(c => c.name).join(', ')}`);
    return {
      top: rvTop('Become a Rookie'),
      body: `<div class="rv-hero" aria-hidden="true"><span class="rv-hero-a">${icon('verified_user', 'fill', 'font-size:44px;color:var(--accent)')}</span>
          <span class="rv-hero-b"><b class="money" style="font-size:22px">${rs(549)}</b><span class="small">paid in 2 days</span></span>
          <span class="rv-hero-c">${icon('electrical_services', '', 'font-size:34px;color:var(--trades-ink)')}${icon('palette', '', 'font-size:34px;color:var(--creative-ink)')}</span></div>
        <h2 class="h-d" style="font-size:26px;line-height:1.15;margin:16px 0 6px">Earn with gigs near you, or from home</h2>
        <p class="body" style="margin:0 0 14px;line-height:1.5">Pick gigs that fit your skills and time. The Partner pays upfront, Fetchd holds the money, and it reaches your bank after the work is done.</p>
        <div class="sec-h" style="margin-top:6px"><h2>What you'll need</h2><span class="tag t-sand">${icon('schedule', '', 'font-size:15px')}About ${known ? rvMinutes() : 15} min</span></div>
        <ul class="rv-needs">${item('kyc')}${item('selfie')}${item('bank')}${item('bg', 'Only if you work at Partners\' homes')}${item('licence', 'Only for electrician, plumber and AC skills')}</ul>
        <div class="card" style="margin-top:12px"><b style="font-size:14px">Keep these handy</b><ul class="ticks" style="margin-top:8px">${docs.map(d => `<li>${icon('check', '', 'font-size:18px;color:var(--success)')}${esc(d)}</li>`).join('')}</ul></div>
        ${rvNote('info', 'lock', `<b>Your Aadhaar stays private.</b> We never store your full Aadhaar number, only the last 4 digits. Documents are kept in private storage that only our verification team can open. One Aadhaar can be linked to one Rookie account.`, 'margin-top:12px')}
        <p class="small muted" style="margin:12px 0 0">Most Rookies finish in one sitting and can take a first gig the same day. Background checks can take 1–3 working days.</p>`,
      bar: R.verified ? `<button class="btn" data-go="r-status">View verification</button>`
        : started ? `<button class="btn" data-go="${known ? 'r-status' : 'r-skills'}">${known ? 'Continue setup' : 'Pick your skills'}</button><button class="btn sec" data-go="r-skills">Change skills</button>`
        : `<button class="btn" data-go="r-skills">Get started</button>`
    };
  },
  spec: {
    lead: 'Rookie onboarding starts here (R1): what Rookies do, what they need and how long it takes. Shown after Basic profile when the person chose Earn, and from Account when they switch to Rookie mode before KYC.',
    data: ['Steps and minutes: computed from the picked skills (<code>STATE.rookie.skills</code>) and work mode with the same rules as the Verification checklist', 'Before skills are known, background check and licence show with "only if…" notes; afterwards they show as needed or "not needed for your skills"', 'Documents list adapts the same way (address for on-site, licence names for trade skills)', 'Copy: i18n strings'],
    behaviour: ['Get started → Pick skills', 'Once skills are picked: Continue setup → Verification status, Change skills → Pick skills', '× (when opened with an empty back stack) → back to Partner Home in Partner mode, with a toast; progress is kept'],
    fixture: ['Earnings tile (₹549, paid in 2 days) is illustration', 'Minutes per step are estimates: KYC 5, selfie 1, PAN and bank 4, background check 2, licence 3'],
    validation: ['None on this screen'],
    edge: ['Rookie already part way through: the main button resumes at the checklist', 'Opened from the menu: back stack empty, so the close button leaves setup instead of a back arrow', 'Aadhaar linked to another account is caught at the KYC step, not here']
  }
});

/* =========================================================
   R2 Pick skills
   ========================================================= */
screen('r-skills', {
  title: 'Your skills', group: 'Rookie · Get verified', phase: 2, ref: 'R2',
  render() {
    const R = STATE.rookie; const n = R.skills.length; const full = n >= RV.maxSkills;
    const whereTxt = c => c.where.length > 1 ? 'On-site or remote' : c.where[0] === 'remote' ? 'Remote' : 'On-site';
    const card = c => { const on = R.skills.includes(c.id); const g = grp(c.group); const lock = full && !on;
      const needs = [c.needs.includes('Licence') ? `<span class="tag t-warn rv-mini">${icon('workspace_premium', '', 'font-size:13px')}Licence</span>` : '', c.needs.some(x => /^Background/.test(x)) ? `<span class="tag t-info rv-mini">${icon('policy', '', 'font-size:13px')}${c.where.length > 1 ? 'Check if on-site' : 'Background check'}</span>` : ''].join('');
      return `<button class="rv-skill" aria-pressed="${on}" data-act="rvSkill" data-arg="${c.id}" ${lock ? `aria-disabled="true" data-why="You can pick up to ${RV.maxSkills} skills. Remove one to add another."` : ''} aria-label="${esc(c.name)}, ${whereTxt(c)}${c.needs.length ? ', needs ' + esc(c.needs.join(' and ').toLowerCase()) : ''}">
        <span class="rv-skill-ic" style="background:${g.color};color:${g.ink}">${icon(c.icon)}</span>
        <span class="col" style="gap:2px;min-width:0;flex:1"><b>${esc(c.name)}</b><span class="small body">${whereTxt(c)}</span><span class="row" style="gap:4px;flex-wrap:wrap;margin-top:4px">${needs}</span></span>
        <span class="rv-skill-tick" aria-hidden="true">${icon(on ? 'check_circle' : 'add_circle', on ? 'fill' : '')}</span></button>`; };
    const lic = rvLicCats(); const bg = rvSkills().some(c => !c.where.includes('remote'));
    const sum = !n ? 'Pick at least 1 skill' : [lic.length ? `licence for ${lic.map(c => c.name).join(', ')}` : '', bg ? 'background check' : ''].filter(Boolean).join(' and ');
    return {
      top: rvTop('Your skills'),
      body: `<p class="body" style="margin:0 0 4px;line-height:1.5">Pick what you can do well. You'll only see gigs for these skills. Up to ${RV.maxSkills}; you can change them later.</p>
        ${DATA.groups.map(g => `<div class="sec-h"><h2>${esc(g.name)}</h2></div><div class="rv-skills">${DATA.categories.filter(c => c.active !== false).filter(c => c.group === g.id).map(card).join('')}</div>`).join('')}
        <div style="height:6px"></div>`,
      bar: `<div class="row" style="justify-content:space-between;gap:8px"><span class="small" style="font-weight:800" aria-live="polite">${n} of ${RV.maxSkills} picked</span><span class="small body" style="text-align:right;flex:1">${n ? (sum ? 'Needs ' + esc(sum) : 'ID, selfie, PAN and bank only') : ''}</span></div>
        <button class="btn" data-go="r-area" ${n ? '' : 'aria-disabled="true"'} data-why="Pick at least 1 skill to continue">Continue</button>`
    };
  },
  spec: {
    lead: 'R2: categories grouped Everyday, Skilled trades, Tech and Creative. Each card says where the work happens and what extra check it needs.',
    data: ['Categories: <code>categories</code> with <code>work_modes</code>, <code>requires_licence</code> and <code>requires_background_check</code> (fixture <code>DATA.categories[].where / .needs</code>)', 'Picked skills: <code>STATE.rookie.skills</code>; saved as <code>rookie_skills</code> rows with status <code>pending</code>', 'Bar summary: the extra checks the current picks need'],
    behaviour: ['Tap a card to pick or unpick it (aria-pressed)', `At ${RV.maxSkills} skills, the other cards are disabled; tapping one explains the limit`, 'Continue → Work area'],
    fixture: [`The limit of ${RV.maxSkills} skills is a prototype default (not in the docs)`],
    validation: ['At least 1 skill; Continue is disabled until then and says why when tapped', `At most ${RV.maxSkills}`],
    edge: ['Removing a trade skill drops the licence step from the checklist; a submitted licence for it is kept but no longer required', 'Adding a trade skill after verification adds a licence step; other skills keep working', 'Skills without a licence are approved automatically once KYC passes; licensed skills wait for an Admin (A4)']
  }
});
ACT.rvSkill = id => {
  const S = STATE.rookie.skills; const i = S.indexOf(id);
  if (i >= 0) S.splice(i, 1); else if (S.length < RV.maxSkills) S.push(id);
  const f = rvForced(); if (f) STATE.rookie.where = f;
  render(false);
};

/* =========================================================
   R3 Work area
   ========================================================= */
screen('r-area', {
  title: 'Work area', group: 'Rookie · Get verified', phase: 2, ref: 'R3',
  enter() {
    const R = STATE.rookie;
    if (!R.skills.length) R.skills = ['electrical', 'techhelp'];      // opened from the menu: sample skills
    if (R.awaitLoc) { R.awaitLoc = false; R.area = STATE.location.area; }
    const f = rvForced(); if (f) R.where = f;
    if (!R.area) { const a = DATA.areas.find(x => x.name === STATE.location.area); if (a && !a.outside) R.area = a.name; }
    R.radius = Math.min(R.radius || setting('maxRadiusKm'), setting('maxRadiusKm'));
  },
  render() {
    const R = STATE.rookie; const forced = rvForced(); const w = rvWhere(); const max = setting('maxRadiusKm');
    const onOnly = rvSkills().filter(c => !c.where.includes('remote')).map(c => c.name);
    const remOnly = rvSkills().every(c => !c.where.includes('onsite'));
    const area = DATA.areas.find(a => a.name === R.area); const outside = area && area.outside;
    const opt = (k, ic, h, d, block) => block
      ? `<button class="radio-card off" data-act="noop" aria-disabled="true" data-why="${esc(block)}" aria-label="${esc(h)}, not available">${icon(ic, '', 'color:var(--muted)')}<span class="col" style="flex:1;gap:2px"><b>${h}</b><span class="small body">${d}</span><span class="small" style="color:var(--danger);font-weight:800">${esc(block)}</span></span><span class="radio" aria-hidden="true"></span></button>`
      : `<button class="radio-card ${w === k ? 'on' : ''}" aria-pressed="${w === k}" data-act="rvWhere" data-arg="${k}">${icon(ic, '', 'color:var(--accent-text)')}<span class="col" style="flex:1;gap:2px"><b>${h}</b><span class="small body">${d}</span></span><span class="radio" aria-hidden="true"></span></button>`;
    const ring = 54 + R.radius * 46;
    const onsite = w === 'onsite' ? `
      <div class="sec-h"><h2>Home area</h2>${area ? `<span class="small muted">${esc(area.pin)}</span>` : ''}</div>
      <div class="chips rv-chips" role="group" aria-label="Pick your home area" style="flex-wrap:wrap;margin:0;padding:0">${DATA.areas.filter(a => !a.outside).map(a => `<button class="chip" aria-pressed="${R.area === a.name}" data-act="rvArea" data-arg="${esc(a.name)}">${esc(a.name)}</button>`).join('')}</div>
      <button class="list-btn" data-go="location" data-rvloc="1" style="margin-top:10px">${icon('search')}<span class="col" style="flex:1"><b>Search another area or use GPS</b><span class="small body">Opens the location picker and comes back here</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>
      ${outside ? `<div style="margin-top:8px">${rvErr(`${esc(R.area)} is outside ${esc(DATA.city)}. On-site gigs are only in ${esc(DATA.city)} during the pilot. Pick a ${esc(DATA.city)} area${remOnly || !onOnly.length ? ' or choose Remote only' : ''}.`)}</div>` : !R.area ? `<span class="hint" style="display:block;margin-top:8px">Pick the area you start from. Partners never see your exact address.</span>` : ''}
      <div class="sec-h"><h2>How far will you travel?</h2></div>
      <div class="row" style="justify-content:space-between">
        <div class="col" style="gap:2px"><b class="money" style="font-size:24px" aria-live="polite">${R.radius} km</b><span class="small body">${R.radius === max ? `The most allowed during the pilot` : `Up to ${max} km during the pilot`}</span></div>
        <div class="rv-stepper" role="group" aria-label="Travel radius">
          <button data-act="rvRadius" data-arg="-1" aria-label="Decrease radius" ${R.radius <= 1 ? 'aria-disabled="true" data-why="1 km is the smallest radius"' : ''}>${icon('remove')}</button>
          <b>${R.radius}</b>
          <button data-act="rvRadius" data-arg="1" aria-label="Increase radius" ${R.radius >= max ? `aria-disabled="true" data-why="On-site gigs match within ${max} km during the pilot"` : ''}>${icon('add')}</button></div></div>
      <div class="maps rv-map" role="img" aria-label="Map of ${esc(R.area || 'your area')} with a ${R.radius} km travel circle" style="margin-top:12px">
        <div class="road" style="top:62px;transform:rotate(-7deg)"></div><div class="road" style="top:150px;transform:rotate(4deg)"></div><div class="road v" style="left:120px;transform:rotate(9deg)"></div><div class="road v" style="left:268px;transform:rotate(-6deg)"></div>
        <span class="rv-ring" style="width:${ring}px;height:${ring}px"></span><span class="me" style="left:calc(50% - 9px);top:calc(50% - 9px)"></span>
        <span class="small rv-maplbl">${icon('location_on', 'fill', 'font-size:16px;color:var(--danger)')}${esc(R.area || 'Pick an area')}${R.area && !outside ? ` · ${R.radius} km` : ''}</span></div>
      ${rvNote('sand', 'shield_person', 'Partners see your area, never your home address. You share live location only while you\'re on the way to a gig.', 'margin-top:12px')}` : w === 'remote' ? rvNote('info', 'public', 'Remote gigs come from Partners anywhere in India. You can add on-site work later; it needs a background check.', 'margin-top:14px') : '';
    const valid = w && (w === 'remote' || (R.area && !outside));
    const why = !w ? 'Choose remote only or on-site' : !R.area ? 'Pick your home area' : `Pick an area in ${DATA.city}`;
    return {
      top: rvTop('Work area'),
      body: `<p class="body" style="margin:0 0 12px;line-height:1.5">Where will you take gigs? This decides which gigs you see and whether you need a background check.</p>
        <div class="col" style="gap:8px">
          ${opt('remote', 'laptop_mac', 'Remote only', 'Work from anywhere in India. Tech and creative gigs.', onOnly.length ? `${onOnly.join(', ')} ${onOnly.length === 1 ? 'is' : 'are'} on-site only. Remove ${onOnly.length === 1 ? 'it' : 'them'} in Skills to work remote only.` : '')}
          ${opt('onsite', 'home_pin', `On-site in ${DATA.city}`, `Go to Partners' homes within your radius${remOnly ? '' : ', plus any remote gigs for your skills'}. Needs a background check.`, remOnly ? 'None of your skills are done on-site' : '')}
        </div>
        ${forced ? `<span class="hint" style="display:block;margin-top:8px">${forced === 'onsite' ? 'Set by your skills: at least one is on-site only.' : 'Set by your skills: they are all remote.'}</span>` : ''}
        ${onsite}`,
      bar: `<button class="btn" data-act="rvAreaNext" ${valid ? '' : 'aria-disabled="true"'} data-why="${esc(why)}">Continue</button>`
    };
  },
  spec: {
    lead: 'R3: remote only, or on-site too with a home area and a travel radius. On-site gigs match within min(Rookie radius, the on-site matching radius setting).',
    data: ['Work mode: <code>rookie_profiles.works_on_site</code> (<code>STATE.rookie.where</code>)', 'Home area: <code>rookie_profiles.base_location</code> (area centroid here; a map pin in the app). Chips from the launch-city area list', `Radius: <code>service_radius_km</code>, capped at setting <code>max_radius_km</code> (sample ${setting('maxRadiusKm')} km)`, 'Map: static preview with the travel circle'],
    behaviour: ['Remote only / On-site cards pick the mode; a blocked card explains why when tapped', 'Area chip sets the home area', 'Search another area or use GPS → the shared Location picker, which returns here and the chosen area becomes the home area', '− / + change the radius by 1 km; the circle redraws', 'Continue → Verification status'],
    fixture: ['Opened from the menu with no skills: Electrician and Phone & PC help are pre-picked', 'Home area is pre-filled from the current location if it is in the launch city', 'Map is an illustration, not a map tile'],
    validation: ['Remote only is allowed only when every skill allows remote', 'On-site needs a home area inside the launch city', `Radius 1–${setting('maxRadiusKm')} km`, 'Continue disabled until valid, with the reason on tap'],
    edge: ['Area outside the launch city (Coimbatore from the picker) → inline error; remote-only Rookies are unaffected', 'Switching from on-site to remote only removes the background-check step; a check already passed is kept for later', 'Location permission denied in the picker → explain and link to settings (States page)']
  }
});
document.addEventListener('click', e => { const el = e.target.closest('[data-rvloc]'); if (el && e.target.closest('#frame')) STATE.rookie.awaitLoc = true; }, true);
ACT.rvWhere = w => { STATE.rookie.where = w; render(false); };
ACT.rvArea = a => { STATE.rookie.area = a; render(false); };
ACT.rvRadius = d => { const R = STATE.rookie; R.radius = Math.max(1, Math.min(setting('maxRadiusKm'), R.radius + Number(d))); render(false); };
ACT.rvAreaNext = () => go('r-status');

/* =========================================================
   R9 Verification status
   ========================================================= */
let rvBgTimer = null, rvLicTimers = {};
function rvStepSub(k) {
  const R = STATE.rookie; const s = rvStep(k);
  if (k === 'kyc') return s === 'done' ? `Aadhaar ${rvMask4(R.aadhaarLast4)} · ${esc(R.kycName)}` : s === 'failed' ? 'This Aadhaar is linked to another account' : 'DigiLocker or Aadhaar Offline e-KYC';
  if (k === 'selfie') return s === 'done' ? `Matched ${R.selfieScore}% with your Aadhaar photo` : s === 'review' ? 'Our team is comparing your photos' : rvStep('kyc') !== 'done' ? 'After Aadhaar KYC' : 'Takes about a minute';
  if (k === 'bank') return s === 'done' ? (R.payMethod === 'upi' ? `UPI ${esc(R.upiId)} · name matched` : `${esc(R.bankName)} ···· ${esc(R.accountLast4)} · name matched`) : s === 'review' ? 'Name check sent to our team' : 'Bank account, or a UPI ID like GPay';
  if (k === 'bg') return s === 'done' ? `Clear · valid until ${esc(R.bgDone)}` : s === 'review' ? (R.bgResult === 'match' ? 'A record needs an Admin review' : 'Results usually in 1–3 working days') : s === 'failed' ? 'Couldn\'t be completed. Check your details' : 'Court records, needed for on-site gigs';
  if (k === 'licence') { const L = rvLicCats(); const sub = L.filter(c => ['review', 'done'].includes(rvLic(c.id).status)).length;
    return s === 'done' ? `Approved for ${L.map(c => c.name).join(', ')}` : s === 'failed' ? 'An Admin asked for a clearer photo' : s === 'review' ? 'An Admin checks it within 1 working day' : `${sub} of ${L.length} submitted · ${L.map(c => c.name).join(', ')}`; }
  return '';
}
screen('r-status', {
  title: 'Verification', group: 'Rookie · Get verified', phase: 2, ref: 'R9',
  enter() { STATE.ui.kycFrom = 'r-status'; if (!this.seen) { this.seen = true; loadFor('r-status', 600); } },
  render() {
    const R = STATE.rookie; const need = rvNeeds(); const sk = rvSkills();
    const done = need.filter(k => rvStep(k) === 'done').length;
    const left = need.filter(k => rvStep(k) !== 'done'); const todo = left.filter(k => rvStep(k) !== 'review');
    const areaOk = rvWhere() === 'remote' || (rvWhere() === 'onsite' && R.area && !(DATA.areas.find(a => a.name === R.area) || {}).outside);
    // entry gate: identity, selfie and payout submitted (done, or in review). Background check and licence never block
    const core = ['kyc', 'selfie', 'bank']; const coreLeft = core.filter(k => !['done', 'review'].includes(rvStep(k)));
    const ready = sk.length && areaOk && !coreLeft.length; const allDone = ready && !left.length;
    const inReview = core.filter(k => rvStep(k) === 'review');
    const later = need.filter(k => (k === 'bg' || k === 'licence') && rvStep(k) !== 'done');
    const remoteSkills = sk.filter(c => c.where.includes('remote'));
    const why = !sk.length ? 'Pick your skills first' : !areaOk ? 'Set your work area first' : `Still to do: ${coreLeft.map(k => RV_STEP[k].t).join(', ')}`;
    const loading = isLoading('r-status');
    const row = k => { const s = RV_STEP[k]; const st = rvStep(k); return `<button class="list-btn rv-row ${st}" data-go="${s.go}" aria-label="${s.t}: ${RV_TAG[st][0]}. Open">
      <span class="rv-row-ic">${icon(st === 'done' ? 'check' : s.ic)}</span><span class="col" style="flex:1;gap:3px;min-width:0"><b>${s.t}</b><span class="small body">${rvStepSub(k)}</span></span>${rvTag(st)}</button>`; };
    return {
      top: rvTop('Verification'),
      body: loading ? skel([['100%', 70, 4], ['100%', 62, 16], ['100%', 62], ['100%', 62], ['100%', 62]]) : `
        <div class="card">
          <div class="row" style="justify-content:space-between"><b style="font-size:16px">${allDone ? 'All steps done' : `${done} of ${need.length} steps done`}</b><span class="small muted">${allDone ? 'Ready to earn' : ready ? 'Ready to go in' : todo.length ? `About ${todo.reduce((a, k) => a + RV_STEP[k].min, 0)} min left` : 'Waiting on review'}</span></div>
          <div class="meter" role="progressbar" aria-label="Verification progress" aria-valuemin="0" aria-valuemax="${need.length}" aria-valuenow="${done}"><span style="width:${Math.round(done / need.length * 100)}%"></span></div>
          <div class="row rv-setup" style="margin-top:8px;align-items:flex-start">
            <span class="col" style="flex:1;gap:2px;min-width:0"><span class="small muted" style="font-weight:800">Skills</span><span class="small" style="font-weight:700">${sk.length ? esc(sk.map(c => c.name).join(', ')) : 'None picked yet'}</span></span>
            <button class="link" data-go="r-skills" aria-label="Edit skills">Edit</button></div>
          <div class="row rv-setup" style="align-items:flex-start">
            <span class="col" style="flex:1;gap:2px;min-width:0"><span class="small muted" style="font-weight:800">Work area</span><span class="small" style="font-weight:700">${rvWhere() === 'remote' ? 'Remote only' : rvWhere() === 'onsite' ? (R.area ? `${esc(R.area)} · within ${R.radius} km, plus remote` : 'On-site · no area yet') : 'Not set'}</span></span>
            <button class="link" data-go="r-area" aria-label="Edit work area">Edit</button></div></div>
        ${!sk.length ? rvNote('warn', 'info', 'Pick your skills so we know which checks you need.', 'margin-top:12px') : ''}
        <div class="sec-h"><h2>Steps</h2><span class="small muted">Tap a step to open it</span></div>
        <div class="col" style="gap:8px">${need.map(row).join('')}</div>
        ${ready && !allDone ? rvNote('info', 'login', `<b>You can go in now.</b> ${inReview.length ? `${esc(inReview.map(k => RV_STEP[k].t).join(' and '))} ${inReview.length === 1 ? 'is' : 'are'} with our team; we'll notify you when approved. ` : ''}${later.includes('bg') ? `On-site gigs unlock when your background check clears${remoteSkills.length ? `; remote gigs for ${esc(remoteSkills.map(c => c.name).join(', '))} are open now` : ''}. ` : ''}${later.includes('licence') ? 'Licensed trade gigs open once your licence is approved.' : ''}`, 'margin-top:12px') : ''}
        ${rvNote('sand', 'lock', 'Fetchd keeps only the last 4 digits of your Aadhaar, PAN and account number, plus the provider\'s reference.', 'margin-top:12px')}
        ${rvDemo('provider results', `<p class="small body" style="margin:0">Background checks finish by themselves about 6 seconds after you submit, and licences after about 8 seconds.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvResolveAll">${icon('task_alt')}Approve everything in review</button><button class="btn sec sm" data-act="rvFillAll">${icon('fast_forward')}Mark all steps done</button></div>`)}`,
      bar: `<button class="btn" data-act="rvStart" ${ready ? '' : 'aria-disabled="true"'} data-why="${esc(why)}">${icon('rocket_launch')}${allDone ? 'Start earning' : 'Continue to Fetchd'}</button>`
    };
  },
  spec: {
    lead: 'R9: one checklist for every required step, computed from the skills and work mode. "Start earning" unlocks Rookie mode.',
    data: ['Required steps: always Aadhaar KYC, selfie, PAN and bank; background check when the Rookie works on-site; licence when any skill <code>requires_licence</code>', 'Status per step from <code>kyc_records.status</code>, <code>payout_accounts.penny_drop_status</code>, <code>background_checks.status</code>, <code>rookie_skills.status</code>; shown as Not started, In review, Done or Failed (always with words)', 'Skills and work area summary from <code>STATE.rookie</code>', 'Progress meter and minutes left'],
    behaviour: ['Each row → its step screen; step screens come back here', 'Edit → Pick skills or Work area', 'Start earning (all done) or Continue to Fetchd (identity, selfie and payout done or in review) → sets <code>verified</code> and Rookie mode, opens Find gigs with an empty back stack', 'Background check still pending → on-site gigs stay paused, remote gigs are open', 'Prototype control: approve everything in review, or mark all steps done'],
    fixture: ['Background check auto-clears about 6 s after submitting; licences auto-approve after about 8 s', 'Skeleton shows for 0.6 s on first visit'],
    validation: ['The button stays disabled until skills are picked, the work area is valid and Aadhaar KYC, selfie and payout details are each Done or In review; tapping it lists what is left'],
    edge: ['First-time setup: no close button, so Home is only reachable through this gate', 'Steps in review never block entry; the Rookie is notified when approved', 'Background check and licence never block entry: on-site and licensed gigs stay hidden until they clear', 'Adding a trade skill later adds a licence row; on-site gigs for that skill stay hidden until approved', 'Failed KYC (Aadhaar already linked) → contact support; the other steps can still be filled', 'Background check older than 12 months → re-check requested; on-site gigs pause if it fails']
  }
});
ACT.rvStart = () => {
  const R = STATE.rookie; const all = rvNeeds().every(k => rvStep(k) === 'done');
  R.verified = true; R.onsitePaused = rvNeeds().includes('bg') && rvStep('bg') !== 'done';
  STATE.user.onboarded = true; STATE.mode = 'rookie'; go('r-find', { jump: true });
  toast(all ? `You're verified. Welcome aboard, ${rvName().split(' ')[0]}!` : 'You\'re in. We\'ll notify you as your checks are approved', all ? 'verified' : 'login');
};
function rvBgClear() { const R = STATE.rookie; R.steps.bg = 'done'; R.bgResult = 'clear'; if (R.verified) R.onsitePaused = false; const d = new Date(); d.setFullYear(d.getFullYear() + 1); R.bgDone = d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); }
ACT.rvResolveAll = () => {
  const R = STATE.rookie; let n = 0;
  if (R.steps.bg === 'review') { rvBgClear(); n++; }
  rvLicCats().forEach(c => { const L = rvLic(c.id); if (L.status === 'review') { L.status = 'done'; n++; } });
  if (R.steps.selfie === 'review') { R.steps.selfie = 'done'; R.selfieScore = R.selfieScore || 74; n++; }
  if (R.steps.bank === 'review' && R.payMethod === 'upi') { R.steps.bank = 'done'; R.upi.stage = 'ok'; n++; }
  else if (R.steps.bank === 'review') {        // manual name check approved: PAN is accepted; the account too if the ₹1 already landed
    R.panNameMatch = true; R.bank.panStage = 'ok'; n++;
    if (R.accountLast4) { R.bank.pennyStage = 'ok'; R.steps.bank = 'done'; RVF.acct = RVF.acct2 = RVF.ifsc = ''; } else R.steps.bank = 'none';
  }
  toast(n ? `${n} ${n === 1 ? 'step' : 'steps'} approved` : 'Nothing is in review right now', n ? 'task_alt' : 'info');
};
ACT.rvFillAll = () => {
  const R = STATE.rookie; if (!R.skills.length) { R.skills = ['electrical', 'techhelp']; }
  if (!rvWhere()) R.where = 'onsite'; if (rvWhere() === 'onsite' && !R.area) R.area = 'Velachery';
  rvKycDone('5019'); R.steps.selfie = 'done'; R.selfieScore = 92;
  Object.assign(R, { panLast4: '234F', panName: rvName().toUpperCase(), panNameMatch: true, accountLast4: '4821', ifsc: 'HDFC0001862', bankName: 'HDFC Bank', bankBranch: 'Adyar, Chennai', holderName: rvName().toUpperCase() });
  R.payMethod = 'bank'; R.bank.panStage = 'ok'; R.bank.pennyStage = 'ok'; R.steps.bank = 'done';
  if (rvNeeds().includes('bg')) rvBgClear();
  rvLicCats().forEach(c => Object.assign(rvLic(c.id), { type: RV.licTypes[c.id] ? RV.licTypes[c.id][0][0] : 'Trade certificate', number: 'TN/EL/2023/04512', expiry: '2029-03-31', file: { kind: 'camera', name: 'LICENCE_FRONT.jpg' }, status: 'done' }));
  toast('All steps marked done', 'fast_forward');
};

/* =========================================================
   R4 Aadhaar KYC
   ========================================================= */
function rvKycDone(last4) {
  const R = STATE.rookie;
  Object.assign(R, { aadhaarLast4: last4, kycName: rvName(), kycDob: '2001', kycRef: 'KYC-' + Math.random().toString(16).slice(2, 10).toUpperCase() });
  R.steps.kyc = 'done'; R.kyc.stage = 'result'; R.kyc.dup = false;
  RVF.aadhaar = '';                    // hard rule: no full number anywhere after verification
}
screen('r-kyc', {
  title: 'Aadhaar KYC', group: 'Rookie · Get verified', phase: 3, ref: 'R4',
  enter() { const K = STATE.rookie.kyc; if (STATE.rookie.steps.kyc === 'done') K.stage = 'result'; else if (K.stage === 'fetching') K.stage = 'otp'; },
  after() { const i = $('#rv-otp-in') || $('#rv-aad'); i && i.focus(); },
  render() {
    const R = STATE.rookie; const K = R.kyc; const st = K.stage;
    const prov = (step, inner) => `<div class="rv-prov"><div class="rv-prov-top">${icon('lock', 'fill', 'font-size:16px')}<span style="flex:1">Secure KYC window · ${R.kycMethod === 'digilocker' ? 'DigiLocker' : 'Aadhaar Offline e-KYC'}</span><span class="small">${step}</span></div><div class="rv-prov-body">${inner}</div></div>`;
    if (st === 'consent') {
      const m = (k, h, d, tag) => `<button class="radio-card ${R.kycMethod === k ? 'on' : ''}" aria-pressed="${R.kycMethod === k}" data-act="rvKycMethod" data-arg="${k}">${icon(k === 'digilocker' ? 'cloud_done' : 'folder_zip', '', 'color:var(--accent-text)')}<span class="col" style="flex:1;gap:2px"><b>${h}${tag ? ` <span class="tag t-ok rv-mini" style="vertical-align:1px">${tag}</span>` : ''}</b><span class="small body">${d}</span></span><span class="radio" aria-hidden="true"></span></button>`;
      return {
        top: rvTop('Aadhaar KYC'),
        body: `<h2 class="h-d" style="font-size:22px;margin:4px 0 6px">Verify your identity</h2>
          <p class="body" style="margin:0 0 12px;line-height:1.5">A licensed KYC provider fetches your details from UIDAI. It takes about 5 minutes and you need the mobile number linked to your Aadhaar.</p>
          <div class="card"><b style="font-size:14px">What we keep</b><ul class="ticks" style="margin:8px 0 12px">${['Name, date of birth and gender', 'Your Aadhaar photo, only to match your selfie', 'The last 4 digits of your Aadhaar and the provider\'s reference'].map(x => `<li>${icon('check', '', 'font-size:18px;color:var(--success)')}${x}</li>`).join('')}</ul>
            <b style="font-size:14px">What we never keep</b><ul class="ticks" style="margin-top:8px">${['Your full Aadhaar number', 'Aadhaar card images or the XML file'].map(x => `<li>${icon('block', '', 'font-size:18px;color:var(--danger)')}${x}</li>`).join('')}</ul></div>
          <p class="small body" style="margin:10px 0 12px;line-height:1.5"><b>Why:</b> every Rookie and Recruiter is identity-checked, and one Aadhaar can be linked to only one Fetchd account. <b>How long:</b> while your account is open, then as Indian law requires.</p>
          <div class="field"><span class="lbl">How do you want to verify?</span><div class="col" style="gap:8px">${m('digilocker', 'DigiLocker', 'Aadhaar number and an OTP. Quickest.', 'Recommended')}${m('offline_xml', 'Aadhaar Offline e-KYC', 'Use if DigiLocker is down. Same number and OTP from UIDAI, then a share code.')}</div></div>
          <label class="check card" style="align-items:flex-start"><input type="checkbox" id="rv-kyc-consent" data-model="rookie.kyc.consent" ${K.consent ? 'checked' : ''}><span>I agree that Fetchd and its KYC provider may fetch my Aadhaar details for identity verification, as described above. I can withdraw consent by deleting my account.</span></label>`,
        bar: `<button class="btn" data-act="rvKycStart" ${K.consent ? '' : 'aria-disabled="true"'} data-why="Tick the consent box to continue">Continue to ${R.kycMethod === 'digilocker' ? 'DigiLocker' : 'Offline e-KYC'}</button>`
      };
    }
    if (st === 'number') {
      const c = aadhaarCheck(RVF.aadhaar); const ok = c === '';
      return {
        top: rvTop('Aadhaar KYC'),
        body: prov('Step 1 of 2', `<h2 class="h-d" style="font-size:20px;margin:0 0 6px">Enter your Aadhaar number</h2>
            <p class="small body" style="margin:0 0 14px;line-height:1.5">We'll send an OTP to the mobile number linked to this Aadhaar. Fetchd receives only the last 4 digits.</p>
            <div class="field"><label for="rv-aad">12-digit Aadhaar number</label>
              <input class="input rv-num" id="rv-aad" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="0000 0000 0000" value="${esc(RVF.aadhaar)}" data-rvf="aadhaar" aria-invalid="${!!(c && c.err)}" aria-describedby="rv-aad-msg">
              <span id="rv-aad-msg">${c && c.err ? rvErr(esc(c.err)) : c && c.hint ? `<span class="hint">${esc(c.hint)}</span>` : ok ? rvOk('Valid Aadhaar number') : '<span class="hint">Spaces are fine. Virtual ID (16 digits) is not supported yet.</span>'}</span></div>`)
          + rvDemo('test numbers', `<p class="small body" style="margin:0;line-height:1.5">Valid: <b>${RV.testAadhaar}</b> · Already linked to another Rookie: <b>${RV.dupAadhaar}</b> · Fails the checksum: <b>${RV.badAadhaar}</b></p>`),
        bar: `<button class="btn" data-act="rvKycSend" ${ok ? '' : 'aria-disabled="true"'} data-why="${esc(c && c.err ? c.err : 'Enter all 12 digits of your Aadhaar')}">Send OTP</button><button class="btn sec" data-act="rvKycStage" data-arg="consent">Cancel</button>`
      };
    }
    if (st === 'otp' || st === 'fetching') {
      const locked = K.left <= 0; const busy = st === 'fetching';
      const boxes = Array.from({ length: 6 }, (_, i) => `<span class="otp-box ${i === K.otp.length && !locked && !busy ? 'cur' : ''} ${K.otpErr ? 'bad' : ''}">${esc(K.otp[i] || '')}</span>`).join('');
      return {
        top: rvTop('Aadhaar KYC'),
        body: prov('Step 2 of 2', busy ? `<div class="col" style="align-items:center;gap:10px;padding:22px 0;text-align:center">${icon('progress_activity', 'spin', 'font-size:40px;color:var(--accent-text)')}<b>Fetching your details from UIDAI…</b><span class="small body">This takes a few seconds. Don't close the app.</span></div>${skel([['100%', 16], ['70%', 16], ['50%', 16]])}`
          : `<h2 class="h-d" style="font-size:20px;margin:0 0 6px">Enter the OTP from UIDAI</h2>
            <p class="small body" style="margin:0 0 14px;line-height:1.5">Sent to the mobile linked to Aadhaar <b class="rv-mask">${rvMask4(K.last4p)}</b>.</p>
            <label class="otp-wrap" for="rv-otp-in"><span class="sr">6-digit OTP</span>${boxes}
              <input id="rv-otp-in" class="otp-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(K.otp)}" data-model="rookie.kyc.otp" data-after="rvKycOtp" ${locked ? 'disabled' : ''} aria-describedby="rv-otp-msg"></label>
            <div id="rv-otp-msg" style="min-height:24px;margin-top:10px">${locked ? rvErr('Too many wrong OTPs. Start again in 30 minutes, or try Offline e-KYC.') : K.otpErr ? rvErr(esc(K.otpErr)) : `<span class="hint">Test OTP: ${DATA.testOtp}. The OTP is valid for 10 minutes.</span>`}</div>
            <button class="link" data-act="rvKycStage" data-arg="number" style="padding:0">${icon('edit', '', 'font-size:18px')}Use a different Aadhaar number</button>`),
        bar: busy ? `<button class="btn" aria-disabled="true" data-why="Fetching your details, one moment">${icon('progress_activity', 'spin')}Verifying…</button>`
          : locked ? `<button class="btn sec" data-act="rvKycStage" data-arg="consent">Start again</button>`
          : `<button class="btn" data-act="rvKycVerify" ${K.otp.length === 6 ? '' : 'aria-disabled="true"'} data-why="Enter all 6 digits of the OTP">Verify OTP</button>`
      };
    }
    if (st === 'failed') {
      return {
        top: rvTop('Aadhaar KYC'),
        body: `<div class="empty" style="padding-top:20px">${icon('person_alert', '', 'font-size:48px;color:var(--danger)')}<b style="font-size:18px">This Aadhaar is already linked</b>
            <span class="small body" style="line-height:1.5">Aadhaar <b class="rv-mask">${rvMask4(K.last4p)}</b> is verified on another Fetchd account. Each person can have one account.</span></div>
          ${rvNote('sand', 'support_agent', 'If that account is yours, log in with its phone number. If you never made it, contact support and we\'ll look into it within 2 working days.')}`,
        bar: `<button class="btn" data-go="help">${icon('support_agent')}Contact support</button><button class="btn sec" data-act="rvKycStage" data-arg="number">Enter a different Aadhaar</button>`
      };
    }
    /* result */
    return {
      top: rvTop('Aadhaar KYC'),
      body: `<div class="col" style="align-items:center;text-align:center;gap:6px;padding:12px 0 16px">${icon('verified', 'fill', 'font-size:54px;color:var(--success)')}<h2 class="h-d" style="font-size:22px;margin:4px 0 0">Identity verified</h2><span class="small body">via ${R.kycMethod === 'digilocker' ? 'DigiLocker' : 'Aadhaar Offline e-KYC'}</span></div>
        <div class="card"><div class="kv"><span class="body">Name on Aadhaar</span><b>${esc(R.kycName)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Aadhaar</span><b class="rv-mask" aria-label="Aadhaar ending ${esc(R.aadhaarLast4)}">${rvMask4(R.aadhaarLast4)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Year of birth</span><b>${esc(R.kycDob)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Provider reference</span><b class="small">${esc(R.kycRef)}</b></div></div>
        ${rvNote('ok', 'lock', 'Only the last 4 digits are saved. Your full number was never sent to Fetchd.', 'margin-top:12px')}
        ${R.kycName !== rvName() ? rvNote('warn', 'info', 'The name on your Aadhaar is different from your profile name. Partners will see the Aadhaar name.', 'margin-top:8px') : ''}`,
      bar: `<button class="btn" data-go="${rvStep('selfie') === 'done' ? rvHome() : 'r-selfie'}">${rvStep('selfie') === 'done' ? 'Back to checklist' : 'Next: selfie check'}</button>${rvStep('selfie') === 'done' ? '' : `<button class="btn sec" data-go="${rvHome()}">Back to checklist</button>`}`
    };
  },
  spec: {
    lead: 'R4: consent first, then the KYC provider\'s flow inside the app (DigiLocker or Aadhaar Offline e-KYC), then a result that shows only the last 4 digits.',
    data: ['Consent: <code>kyc_records.consent_at</code> (DPDP consent before KYC)', 'Method: <code>kyc_records.method</code> (digilocker | offline_xml)', 'Result: <code>aadhaar_last4</code>, <code>name_on_id</code>, <code>dob</code>, <code>provider_ref</code>, <code>status</code>; duplicate check by <code>aadhaar_ref_hash</code>', 'The Aadhaar number is typed into the provider\'s window; Fetchd never receives it'],
    behaviour: ['Method cards pick DigiLocker or Offline e-KYC', 'Continue (consent ticked) → number entry in the provider window', 'Send OTP → keeps only the last 4 digits and wipes the typed number, shows the OTP step', 'Use a different number → back to number entry (empty)', 'Sixth digit or Verify OTP → fetching (1.4 s) → result', 'Result → Next: selfie check, or Back to checklist'],
    fixture: [`Valid test Aadhaar ${RV.testAadhaar}; ${RV.dupAadhaar} is "already linked"; OTP ${DATA.testOtp}`, 'Name on Aadhaar is the profile name; year of birth 2001; the provider reference is random', 'Provider window is drawn by the app here; in the real app it is the provider\'s SDK or web flow'],
    validation: ['Aadhaar: 12 digits, spaces allowed, cannot start with 0 or 1, Verhoeff checksum on the last digit, all live', 'OTP: 6 digits; wrong OTP counts down 3 attempts, then locks for 30 minutes', 'Send OTP and Verify disabled until valid, with the reason on tap'],
    edge: ['Aadhaar already linked to another Rookie → failed state, contact support (step shows Failed)', 'DigiLocker down → Offline e-KYC', 'Name on Aadhaar differs from the profile name → warning; Partners see the Aadhaar name', 'The full number never reaches <code>STATE</code>, logs or analytics; only <code>STATE.rookie.aadhaarLast4</code> is kept']
  }
});
ACT.rvKycMethod = m => { STATE.rookie.kycMethod = m; render(false); };
ACT.rvKycStage = s => { const K = STATE.rookie.kyc; K.stage = s; K.otp = ''; K.otpErr = ''; if (s !== 'otp') RVF.aadhaar = ''; if (s === 'consent' || s === 'number') K.left = 3; render(false); };
ACT.rvKycStart = () => { STATE.rookie.kyc.stage = 'number'; render(false); setTimeout(() => { const i = $('#rv-aad'); i && i.focus(); }, 30); };
ACT.rvKycSend = () => {
  const K = STATE.rookie.kyc; const d = RVF.aadhaar.replace(/\D/g, '');
  if (aadhaarCheck(RVF.aadhaar) !== '') return;
  K.last4p = d.slice(-4); K.dup = d === RV.dupAadhaar.replace(/\D/g, '');
  RVF.aadhaar = '';                    // the provider has it now; the app forgets it
  K.stage = 'otp'; K.otp = ''; K.otpErr = ''; K.left = 3;
  render(false); toast(`OTP sent to the mobile linked to Aadhaar ending ${K.last4p}`, 'sms');
  setTimeout(() => { const i = $('#rv-otp-in'); i && i.focus(); }, 30);
};
ACT.rvKycOtp = v => { const K = STATE.rookie.kyc; K.otp = String(v).replace(/\D/g, '').slice(0, 6); K.otpErr = ''; if (K.otp.length === 6) setTimeout(() => ACT.rvKycVerify(), 120); };
ACT.rvKycVerify = () => {
  const R = STATE.rookie; const K = R.kyc; if (K.stage !== 'otp' || K.otp.length !== 6 || K.left <= 0) return;
  if (K.otp !== DATA.testOtp) { K.left -= 1; K.otp = ''; K.otpErr = K.left > 0 ? `That OTP is wrong. ${K.left} ${K.left === 1 ? 'attempt' : 'attempts'} left.` : ''; render(false); return; }
  K.stage = 'fetching'; render(false);
  setTimeout(() => {
    if (K.stage !== 'fetching') return;
    if (K.dup) { K.stage = 'failed'; R.steps.kyc = 'failed'; render(false); toast('This Aadhaar is linked to another account', 'error'); return; }
    rvKycDone(K.last4p); K.otp = ''; render(false); toast('Aadhaar verified', 'verified');
  }, 1400);
};

/* =========================================================
   R5 Selfie check
   ========================================================= */
let rvSelfieT = null;
screen('r-selfie', {
  title: 'Selfie check', group: 'Rookie · Get verified', phase: 3, ref: 'R5',
  enter() { const S = STATE.rookie.selfie; clearTimeout(rvSelfieT); if (['blink', 'left', 'checking'].includes(S.stage)) S.stage = 'ready'; if (STATE.rookie.steps.selfie === 'done') S.stage = 'pass'; },
  render() {
    const R = STATE.rookie; const S = R.selfie; const st = S.stage;
    if (rvStep('kyc') !== 'done') return {
      top: rvTop('Selfie check'),
      body: `<div class="empty">${icon('badge', '', 'font-size:48px;color:var(--muted)')}<b style="font-size:17px">Do Aadhaar KYC first</b><span class="small body" style="line-height:1.5">Your selfie is matched to the photo on your Aadhaar, so we need that first. It takes about 5 minutes.</span></div>
        ${rvDemo('skip KYC', `<button class="btn sec sm" data-act="rvDemoKyc">Fill a sample KYC result</button>`)}`,
      bar: `<button class="btn" data-go="r-kyc">Go to Aadhaar KYC</button>`
    };
    const prompt = { ready: ['center_focus_strong', 'Fit your face inside the oval'], blink: ['visibility', 'Blink twice'], left: ['turn_left', 'Slowly turn your head left'], capture: ['photo_camera', 'Look straight and tap the button'], checking: ['progress_activity', 'Matching with your Aadhaar photo…'], lowlight: ['dark_mode', 'Too dark to see your face'], pass: ['check_circle', 'Done'], review: ['hourglass_top', 'Sent for review'] }[st];
    const vf = `<div class="viewfinder rv-vf ${st === 'lowlight' ? 'dark' : ''} ${STATE.ui.flash ? 'flash' : ''}" aria-label="Front camera preview">
        <span class="rv-oval ${st === 'blink' || st === 'left' ? 'live' : ''} ${st === 'pass' ? 'ok' : st === 'lowlight' ? 'bad' : ''}"><span class="rv-face ${st === 'left' ? 'turn' : ''} ${st === 'blink' ? 'blink' : ''}">${icon('face', 'fill')}</span></span>
        <span class="rv-prompt" role="status" aria-live="polite">${icon(prompt[0], st === 'checking' ? 'spin' : '', 'font-size:18px')}${prompt[1]}</span>
        ${['blink', 'left', 'capture'].includes(st) ? `<span class="rv-dots" aria-hidden="true"><span class="${['left', 'capture'].includes(st) || st === 'blink' ? 'on' : ''}"></span><span class="${['left', 'capture'].includes(st) ? 'on' : ''}"></span><span class="${st === 'capture' ? 'on' : ''}"></span></span>` : ''}</div>`;
    let body, bar;
    if (st === 'pass') {
      body = `<div class="col" style="align-items:center;text-align:center;gap:6px;padding:12px 0 14px">${icon('verified', 'fill', 'font-size:54px;color:var(--success)')}<h2 class="h-d" style="font-size:22px;margin:4px 0 0">Selfie matched</h2><span class="small body">Liveness passed</span></div>
        <div class="card"><div class="kv"><span class="body">Match with Aadhaar photo</span><b>${R.selfieScore}%</b></div><div class="meter"><span style="width:${R.selfieScore}%;background:var(--success)"></span></div><span class="small muted">${RV.matchPass}% or more passes automatically</span></div>
        ${rvNote('sand', 'lock', 'The selfie is stored privately for verification and shown as your profile photo only if you choose it.', 'margin-top:12px')}`;
      bar = rvHome() === 'p-verify' || rvStep('bank') === 'done' ? `<button class="btn" data-go="${rvHome()}">Back to checklist</button>`
        : `<button class="btn" data-go="r-bank">Next: payout details</button><button class="btn sec" data-go="r-status">Back to checklist</button>`;
    } else if (st === 'review') {
      body = `${vf}<div style="margin-top:14px">${rvNote('warn', 'hourglass_top', `${S.tries >= 3 ? 'We couldn\'t get a clear match after 3 tries.' : `The match was ${R.selfieScore}%, a little low for an automatic pass.`} Our verification team will compare your photos, usually within 1 working day. We'll notify you.`)}</div>`;
      bar = `<button class="btn" data-go="${rvHome()}">Back to checklist</button><button class="btn sec" data-act="rvSelfieRetry">Try again instead</button>`;
    } else if (st === 'lowlight') {
      body = `${vf}<div style="margin-top:14px">${rvErr('We couldn\'t see your face clearly. Try again with the light in front of you.')}</div>
        <ul class="ticks" style="margin-top:10px">${['Face a window or a lamp, not away from it', 'Take off your cap, mask or sunglasses', 'Hold the phone at eye level'].map(x => `<li>${icon('lightbulb', '', 'font-size:18px;color:var(--warning)')}${x}</li>`).join('')}</ul>
        <p class="small muted" style="margin:10px 0 0">Attempt ${S.tries} of 3. After 3, our team reviews it instead.</p>`;
      bar = `<button class="btn" data-act="rvSelfieRetry">${icon('refresh')}Try again</button>`;
    } else {
      body = `${vf}
        ${st === 'ready' ? `<ul class="ticks" style="margin-top:14px">${['Good light on your face', 'Only you in the frame', 'Glasses are fine; no cap or mask'].map(x => `<li>${icon('check', '', 'font-size:18px;color:var(--success)')}${x}</li>`).join('')}</ul>` : ''}
        ${st === 'capture' ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="shutter" data-act="rvSelfieSnap" aria-label="Take the selfie"><span></span></button></div>` : ''}
        ${st === 'ready' ? rvDemo('result', `${rvSeg('Selfie outcome', S.outcome, [['pass', 'Pass'], ['dark', 'Too dark'], ['weak', 'Weak match']], 'rvSelfieOutcome')}`) : ''}`;
      bar = st === 'ready' ? `<button class="btn" data-act="rvSelfieGo">${icon('photo_camera_front')}Start selfie check</button>`
        : st === 'capture' ? `<button class="btn sec" data-act="rvSelfieRetry">Start over</button>`
        : `<button class="btn" aria-disabled="true" data-why="Follow the prompt on screen">${icon('progress_activity', 'spin')}${st === 'checking' ? 'Checking…' : 'Watching for movement…'}</button>`;
    }
    return { top: rvTop('Selfie check'), body, bar };
  },
  spec: {
    lead: 'R5: a liveness check through the KYC provider\'s SDK, then a face match against the Aadhaar photo.',
    data: ['Result: <code>kyc_records.selfie_match_score</code> and <code>liveness_passed</code>', `Thresholds (sample): ${RV.matchPass}% or more passes; ${RV.matchReview}–${RV.matchPass - 1}% goes to an Admin (<code>needs_review</code>); lower fails`, 'Attempts this session'],
    behaviour: ['Start selfie check → prompts "Blink twice" then "Turn your head left" (detected automatically, about 1.3 s each)', 'Then the shutter: capture → matching (1.2 s) → result', 'Pass → Next: payout details, or Back to checklist (Recruiters: back to their verification screen)', 'Too dark → tips and Try again; the third failure sends it to review', 'Weak match → In review; Try again instead is allowed', 'Without KYC done: a prompt to do KYC first'],
    fixture: ['Camera is simulated with a face icon in an oval; no real camera is opened', 'Prototype control picks the outcome: Pass (92%), Too dark, or Weak match (68%)'],
    validation: ['Liveness prompts must complete before the shutter appears', 'Up to 3 attempts, then manual review'],
    edge: ['Camera permission denied → explain and link to settings (States page)', 'Another face in frame or a photo of a photo → liveness fails like low light', 'Leaving mid-check resets to the start']
  }
});
ACT.rvDemoKyc = () => { rvKycDone('5019'); render(false); toast('Sample KYC result filled', 'science'); };
ACT.rvSelfieOutcome = o => { STATE.rookie.selfie.outcome = o; render(false); };
ACT.rvSelfieRetry = () => { clearTimeout(rvSelfieT); const S = STATE.rookie.selfie; S.stage = 'ready'; if (STATE.rookie.steps.selfie === 'review') STATE.rookie.steps.selfie = 'none'; render(false); };
ACT.rvSelfieGo = () => {
  const S = STATE.rookie.selfie; S.stage = 'blink'; render(false);
  clearTimeout(rvSelfieT);
  rvSelfieT = setTimeout(() => {
    if (S.stage !== 'blink') return;
    if (S.outcome === 'dark') { S.tries += 1; if (S.tries >= 3) { S.stage = 'review'; STATE.rookie.steps.selfie = 'review'; } else S.stage = 'lowlight'; render(false); return; }
    S.stage = 'left'; render(false);
    rvSelfieT = setTimeout(() => { if (S.stage !== 'left') return; S.stage = 'capture'; render(false); }, 1300);
  }, 1300);
};
ACT.rvSelfieSnap = () => {
  const R = STATE.rookie; const S = R.selfie; STATE.ui.flash = true; render(false);
  setTimeout(() => { STATE.ui.flash = false; S.stage = 'checking'; render(false); }, 200);
  rvSelfieT = setTimeout(() => {
    if (S.stage !== 'checking') return;
    if (S.outcome === 'weak') { R.selfieScore = 68; S.stage = 'review'; R.steps.selfie = 'review'; render(false); return; }
    R.selfieScore = 92; S.stage = 'pass'; R.steps.selfie = 'done'; render(false); toast('Selfie matched', 'verified');
  }, 1400);
};

/* =========================================================
   R6 PAN and bank
   ========================================================= */
function rvPanCheck(p) {
  if (!p) return null;
  if (p.length < 10) { const pos = p.length; const wantLetter = pos < 5 || pos === 9; if (!/^[A-Z]{0,5}$/.test(p.slice(0, 5)) || (p.length > 5 && !/^\d{0,4}$/.test(p.slice(5, 9)))) return { err: 'PAN looks like ABCPK1234F: 5 letters, 4 digits, 1 letter' }; return { hint: `${10 - p.length} more · next is a ${wantLetter ? 'letter' : 'digit'}` }; }
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(p)) return { err: 'PAN looks like ABCPK1234F: 5 letters, 4 digits, 1 letter' };
  if (p[3] !== 'P') return { err: `This PAN isn't for an individual (4th letter is ${p[3]}, should be P). Use your personal PAN.` };
  return '';
}
function rvIfscCheck(c) {
  if (!c) return null;
  if (c.length < 11) { if (!/^[A-Z]{0,4}$/.test(c.slice(0, 4)) || (c.length > 4 && c[4] !== '0')) return { err: 'IFSC is 4 letters, then 0, then 6 letters or digits' }; return { hint: `${11 - c.length} more characters` }; }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(c)) return { err: 'IFSC is 4 letters, then 0, then 6 letters or digits' };
  const k = RV.ifsc[c]; if (k) return { bank: k[0], branch: k[1] };
  const b = RV.banks[c.slice(0, 4)]; if (b) return { bank: b, branch: '' };
  return { err: `No bank uses the code ${c.slice(0, 4)}. Check the IFSC on your passbook or cheque.` };
}
screen('r-bank', {
  title: 'Payout details', group: 'Rookie · Get verified', phase: 3, ref: 'R6',
  render() {
    const R = STATE.rookie; const B = R.bank; const name = rvName();
    if (!R.payMethod) return rvPayChooser();
    if (R.payMethod === 'upi') return rvUpiScreen();
    if (R.steps.bank === 'done' && B.pennyStage === 'ok') return {
      top: rvTop('PAN and bank'),
      body: `<div class="col" style="align-items:center;text-align:center;gap:6px;padding:12px 0 14px">${icon('account_balance', 'fill', 'font-size:50px;color:var(--success)')}<h2 class="h-d" style="font-size:22px;margin:4px 0 0">Payout account verified</h2><span class="small body">Earnings are paid here after each gig</span></div>
        <div class="card"><div class="kv"><span class="body">PAN</span><b class="rv-mask">XXXXXX${esc(R.panLast4)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Name on PAN</span><b>${esc(R.panName)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Bank</span><b>${esc(R.bankName)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Account</span><b class="rv-mask">···· ${esc(R.accountLast4)}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">IFSC</span><b>${esc(R.ifsc)}${R.bankBranch ? ` · ${esc(R.bankBranch)}` : ''}</b></div><div class="divider" style="margin:4px 0"></div>
          <div class="kv"><span class="body">Name at bank</span><b>${esc(R.holderName)} ${icon('check_circle', 'fill', 'font-size:16px;color:var(--success);vertical-align:-3px')}</b></div></div>
        ${rvNote('sand', 'lock', 'We keep the last 4 characters of your PAN and account number. The ₹1 test deposit is yours to keep.', 'margin-top:12px')}`,
      bar: `<button class="btn" data-go="${rvNeeds().includes('bg') && rvStep('bg') === 'none' ? 'r-bgcheck' : 'r-status'}">${rvNeeds().includes('bg') && rvStep('bg') === 'none' ? 'Next: background check' : 'Back to checklist'}</button><button class="btn sec" data-act="rvBankChange">Change payout account</button>`
    };
    const pc = rvPanCheck(RVF.pan); const panOk = pc === '';
    const a1 = RVF.acct, a2 = RVF.acct2; const a1Ok = /^\d{9,18}$/.test(a1) && !/^(\d)\1+$/.test(a1); const a2Ok = a1Ok && a2 === a1;
    const ic = rvIfscCheck(RVF.ifsc); const ifscOk = ic && !ic.err && !ic.hint;
    const panDone = B.panStage === 'ok' || (B.panStage === 'mismatch' && R.steps.bank === 'review');
    const bankReady = a1Ok && a2Ok && ifscOk;
    const panBlock = B.panStage === 'ok' || B.panStage === 'mismatch'
      ? `<div class="card rv-res ${B.panStage === 'ok' ? 'ok' : 'warn'}"><div class="row" style="gap:10px;align-items:flex-start">${icon(B.panStage === 'ok' ? 'check_circle' : 'warning', 'fill', `color:${B.panStage === 'ok' ? 'var(--success)' : 'var(--warning)'}`)}
          <span class="col" style="flex:1;gap:2px"><b>PAN XXXXXX${esc(R.panLast4)} · ${esc(R.panName)}</b><span class="small body">${B.panStage === 'ok' ? `Name matches your profile (${B.panScore}%)` : `Doesn't match your profile name "${esc(name)}" (${B.panScore}% match)`}</span></span>
          <button class="link" data-act="rvPanEdit" style="padding:0 4px;margin:-10px -4px 0 0">Change</button></div>
          ${B.panStage === 'mismatch' ? `<p class="small body" style="margin:10px 0 8px;line-height:1.5">Payouts go only to the person on the PAN. If "${esc(R.panName)}" is your legal name, update your profile to match. If your PAN has a spelling error, fix it on the Income Tax portal and try again, or ask our team to check.</p>
            <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvPanUseName">Use "${esc(rvTitle(R.panName))}" as my name</button>${R.steps.bank === 'review' ? '<span class="tag t-warn">Sent for review</span>' : '<button class="btn sec sm" data-act="rvBankReview">Ask for a manual check</button>'}</div>` : ''}</div>`
      : `<div class="field"><label for="rv-pan">PAN</label><input class="input rv-num" id="rv-pan" autocomplete="off" maxlength="10" placeholder="ABCPK1234F" value="${esc(RVF.pan)}" data-rvf="pan" aria-invalid="${!!(pc && pc.err)}" style="text-transform:uppercase">
          ${pc && pc.err ? rvErr(esc(pc.err)) : pc && pc.hint ? `<span class="hint">${esc(pc.hint)}</span>` : panOk ? rvOk('Format looks right') : '<span class="hint">10 characters, printed on your PAN card</span>'}</div>
        <button class="btn sec" data-act="rvPanVerify" ${panOk && B.panStage !== 'checking' ? '' : 'aria-disabled="true"'} data-why="${esc(pc && pc.err ? pc.err : 'Enter your 10-character PAN')}">${B.panStage === 'checking' ? `${icon('progress_activity', 'spin')}Checking with the Income Tax database…` : `${icon('fact_check')}Verify PAN`}</button>`;
    const pennyRes = B.pennyStage === 'mismatch' ? `<div class="card rv-res warn" style="margin-top:12px"><div class="row" style="gap:10px;align-items:flex-start">${icon('warning', 'fill', 'color:var(--warning)')}<span class="col" style="flex:1;gap:2px"><b>₹1 sent, but the name doesn't match</b><span class="small body">Name at bank: <b>${esc(R.holderName)}</b> (${B.holderScore}% match with ${esc(R.panName || name.toUpperCase())})</span></span></div>
          <p class="small body" style="margin:10px 0 8px;line-height:1.5">Payouts can only go to an account in your own name. Joint accounts work if you are the first holder. Use another account, or ask our team to check if the bank has your name in a different form.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvBankReset">Use a different account</button>${R.steps.bank === 'review' ? '<span class="tag t-warn">Sent for review</span>' : '<button class="btn sec sm" data-act="rvBankReview">Ask for a manual check</button>'}</div></div>`
      : B.pennyStage === 'ok' ? `<div class="card rv-res ok" style="margin-top:12px"><div class="row" style="gap:10px;align-items:flex-start">${icon('check_circle', 'fill', 'color:var(--success)')}<span class="col" style="flex:1;gap:2px"><b>₹1 received · ${esc(R.bankName)} ···· ${esc(R.accountLast4)}</b><span class="small body">Name at bank: ${esc(R.holderName)}. Waiting for the manual check of your PAN name.</span></span></div></div>`
      : B.pennyStage === 'invalid' ? `<div style="margin-top:10px">${rvErr('The bank couldn\'t credit ₹1 to this account. It may be closed, or the number or IFSC is wrong. Check your passbook and try again.')}</div>` : '';
    return {
      top: rvTop('PAN and bank'),
      body: `<p class="body" style="margin:0 0 12px;line-height:1.5">Earnings are paid to your bank after each gig. The account must be in the same name as your PAN. <button class="link" data-act="rvPayMethod" data-arg="upi" style="min-height:0;padding:0">No PAN or passbook? Use a UPI ID</button></p>
        <div class="sec-h" style="margin-top:4px"><h2>1. PAN</h2>${B.panStage === 'ok' ? rvTag('done') : ''}</div>
        ${panBlock}
        <div class="sec-h"><h2>2. Bank account</h2>${R.steps.bank === 'review' ? rvTag('review') : ''}</div>
        <fieldset class="rv-fs" ${panDone ? '' : 'disabled'}>${panDone ? '' : '<p class="hint" style="margin:-4px 0 10px">Verify your PAN first</p>'}
          <div class="field"><label for="rv-acct">Account number</label><input class="input rv-num" id="rv-acct" inputmode="numeric" autocomplete="off" maxlength="18" value="${esc(a1)}" data-rvf="acct" aria-invalid="${a1.length >= 9 && !a1Ok}">
            ${a1.length && !a1Ok ? (a1.length < 9 ? `<span class="hint">Account numbers are 9 to 18 digits</span>` : rvErr('That doesn\'t look like a real account number')) : '<span class="hint">Savings or current account in your name</span>'}</div>
          <div class="field"><label for="rv-acct2">Confirm account number</label><input class="input rv-num" id="rv-acct2" inputmode="numeric" autocomplete="off" maxlength="18" value="${esc(a2)}" data-rvf="acct2" aria-invalid="${a2.length > 0 && a2 !== a1 && (a2.length >= a1.length || !a1.startsWith(a2))}" onpaste="return false">
            ${a2.length && a2 !== a1 ? (a1.startsWith(a2) ? '<span class="hint">Keep typing</span>' : rvErr('The account numbers don\'t match')) : a2Ok ? rvOk('Numbers match') : '<span class="hint">Type it again; pasting is turned off</span>'}</div>
          <div class="field"><label for="rv-ifsc">IFSC</label><input class="input rv-num" id="rv-ifsc" autocomplete="off" maxlength="11" placeholder="HDFC0001862" value="${esc(RVF.ifsc)}" data-rvf="ifsc" aria-invalid="${!!(ic && ic.err)}" style="text-transform:uppercase">
            ${ic && ic.err ? rvErr(esc(ic.err)) : ic && ic.hint ? `<span class="hint">${esc(ic.hint)}</span>` : ifscOk ? `<span class="rv-bankline">${icon('account_balance', '', 'font-size:18px')}<span class="col"><b>${esc(ic.bank)}</b><span class="small body">${ic.branch ? esc(ic.branch) : 'Branch not in our list yet; the bank will confirm it'}</span></span></span>` : '<span class="hint">11 characters, on your passbook or cheque leaf</span>'}</div>
        </fieldset>
        ${B.pennyStage === 'sending' ? `<div class="card rv-res" style="margin-top:4px"><div class="row" style="gap:10px">${icon('progress_activity', 'spin', 'color:var(--accent-text)')}<span class="col"><b>Sending ₹1 to ···· ${esc(a1.slice(-4))}</b><span class="small body">The bank tells us the account holder's name. About 10 seconds.</span></span></div></div>` : pennyRes}
        ${rvDemo('provider results', `<span class="small body" style="font-weight:700">Name on PAN</span>${rvSeg('Name on PAN', B.demoPan, [['match', 'Matches profile'], ['diff', 'Different name']], 'rvDemoPan')}
          <span class="small body" style="font-weight:700">₹1 deposit</span>${rvSeg('Penny drop result', B.demoBank, [['match', 'Name matches'], ['diff', 'Other name'], ['invalid', 'No account']], 'rvDemoBank')}
          <span class="small muted">IFSC to try: HDFC0001862, SBIN0006234, ICIC0006017</span>`)}`,
      bar: `<button class="btn" data-act="rvPenny" ${panDone && bankReady && !['sending', 'mismatch', 'ok'].includes(B.pennyStage) ? '' : 'aria-disabled="true"'} data-why="${esc(B.pennyStage === 'ok' ? 'Account verified. Waiting for the manual check' : !panDone ? 'Verify your PAN first' : !a1Ok ? 'Enter a 9 to 18 digit account number' : !a2Ok ? 'The two account numbers must match' : !ifscOk ? (ic && ic.err ? ic.err : 'Enter the 11-character IFSC') : B.pennyStage === 'mismatch' ? 'Use a different account or ask for a manual check' : 'Sending ₹1, one moment')}">${icon('currency_rupee')}Verify with ₹1 deposit</button>
        ${R.steps.bank === 'review' ? '<button class="btn sec" data-go="r-status">Back to checklist</button>' : ''}`
    };
  },
  spec: {
    lead: 'R6: the Rookie picks how to be paid. Bank: PAN, then a bank account confirmed by a ₹1 penny drop whose account-holder name must match the PAN. UPI: a UPI ID (GPay, PhonePe, Paytm) whose registered name must match the Aadhaar name; no PAN needed. Bank path detail: whose account-holder name must match the PAN. Needed to create the Rookie\'s Razorpay Route linked account.',
    data: ['PAN check: KYC provider PAN API → <code>payout_accounts.pan_last4</code>, <code>pan_name_match</code>', 'Profile name: <code>profiles.full_name</code> (Basic profile)', 'IFSC → bank and branch: RBI IFSC list (fixture of 7 Chennai branches plus 13 bank codes)', 'Penny drop: provider bank-verification API → <code>account_holder_name</code>, <code>account_last4</code>, <code>ifsc</code>, <code>penny_drop_status</code>', 'After both pass, the <code>rookie-linked-account</code> Edge Function creates the Route account'],
    behaviour: ['Verify PAN → checking (1 s) → name and match score; Change re-opens the field', 'Name mismatch → Use the PAN name as my profile name (re-checks and passes), or Ask for a manual check (step goes In review)', 'Bank fields unlock after the PAN is verified', 'Verify with ₹1 deposit → sending (1.6 s) → verified summary, or mismatch / no-account messages', 'Mismatch → Use a different account (clears the fields) or Ask for a manual check', 'Verified: Next: background check (on-site) or Back to checklist; Change payout account starts again'],
    fixture: ['Prototype controls pick what the provider returns: PAN name matches or differs; ₹1 deposit name matches, differs, or no account', 'Any valid PAN works; the matching name is the profile name in capitals', 'The PAN, account number and IFSC are typed into a scratch object outside <code>STATE</code> and cleared after verification; only last 4 characters are kept'],
    validation: ['PAN: AAAAA9999A live, 4th letter P (individual)', 'Account number: 9–18 digits, not all the same digit', 'Confirm must equal the account number; paste is off; partial input says "Keep typing"', 'IFSC: AAAA0XXXXXX live; unknown bank code is an error; unknown branch for a known bank is allowed', 'Name match: 80% or more passes (token match with initials)'],
    edge: ['Business PAN (4th letter not P) → error', 'Joint account with the Rookie as second holder → mismatch, manual check', 'Changing the payout account later pauses payouts until the new account passes', 'Penny drop provider down → retry later; the step stays Not started']
  }
});
ACT.rvDemoPan = v => { STATE.rookie.bank.demoPan = v; render(false); };
ACT.rvDemoBank = v => { STATE.rookie.bank.demoBank = v; if (STATE.rookie.bank.pennyStage !== 'sending') STATE.rookie.bank.pennyStage = 'edit'; render(false); };
ACT.rvPanVerify = () => {
  const R = STATE.rookie; const B = R.bank; if (rvPanCheck(RVF.pan) !== '') return;
  B.panStage = 'checking'; render(false);
  setTimeout(() => {
    if (B.panStage !== 'checking') return;
    R.panLast4 = RVF.pan.slice(-4); RVF.pan = '';
    R.panName = B.demoPan === 'match' ? rvName().toUpperCase() : 'PRIYADHARSHINI R';
    B.panScore = rvNameScore(R.panName, rvName()); R.panNameMatch = B.panScore >= 80;
    B.panStage = R.panNameMatch ? 'ok' : 'mismatch';
    render(false); toast(R.panNameMatch ? 'PAN verified' : 'PAN found, but the name is different', R.panNameMatch ? 'check_circle' : 'warning');
  }, 1000);
};
ACT.rvPanEdit = () => { const R = STATE.rookie; R.bank.panStage = 'edit'; R.panLast4 = ''; R.panName = ''; R.panNameMatch = null; if (R.steps.bank === 'review') R.steps.bank = 'none'; render(false); };
ACT.rvPanUseName = () => {
  const R = STATE.rookie; const B = R.bank; STATE.user.name = rvTitle(R.panName);
  B.panScore = rvNameScore(R.panName, rvName()); R.panNameMatch = true; B.panStage = 'ok';
  if (R.steps.bank === 'review') R.steps.bank = 'none';
  render(false); toast(`Profile name updated to ${STATE.user.name}`, 'badge');
};
ACT.rvBankReview = () => { STATE.rookie.steps.bank = 'review'; render(false); toast('Sent to our team. We\'ll reply within 1 working day', 'hourglass_top'); };
ACT.rvBankReset = () => { const B = STATE.rookie.bank; RVF.acct = ''; RVF.acct2 = ''; RVF.ifsc = ''; B.pennyStage = 'edit'; if (STATE.rookie.steps.bank === 'review' && B.panStage === 'ok') STATE.rookie.steps.bank = 'none'; render(false); };
/* payout method chooser and the UPI path */
const UPI_APPS = { okaxis: 'Google Pay', okhdfcbank: 'Google Pay', okicici: 'Google Pay', oksbi: 'Google Pay', ybl: 'PhonePe', ibl: 'PhonePe', axl: 'PhonePe', paytm: 'Paytm', ptyes: 'Paytm', pthdfc: 'Paytm', ptsbi: 'Paytm', apl: 'Amazon Pay' };
const upiOk = v => /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9]{1,63}$/.test(v);
const upiApp = v => UPI_APPS[v.split('@')[1]] || 'your UPI app';
function rvPayChooser() {
  const card = (k, ic, h, d) => `<button class="radio-card" data-act="rvPayMethod" data-arg="${k}">${icon(ic, '', 'color:var(--accent-text)')}<span class="col" style="flex:1;gap:2px"><b>${h}</b><span class="small body">${d}</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`;
  return {
    top: rvTop('Payout details'),
    body: `<h2 class="h-d" style="font-size:22px;margin:4px 0 6px">How do you want to be paid?</h2>
      <p class="body" style="margin:0 0 14px;line-height:1.5">Earnings reach you after each gig. Pick whichever is easier; you can change it later.</p>
      <div class="col" style="gap:8px">${card('upi', 'qr_code_2', 'UPI ID', 'GPay, PhonePe, Paytm or any UPI app. No PAN or passbook needed. About 1 minute.')}${card('bank', 'account_balance', 'Bank account', 'PAN, account number and IFSC. Checked with a ₹1 deposit. About 4 minutes.')}</div>
      ${rvNote('sand', 'badge', 'The name on your payout account must match the name on your Aadhaar.', 'margin-top:12px')}`,
    bar: `<button class="btn sec" data-go="r-status">Back to checklist</button>`
  };
}
function rvUpiScreen() {
  const R = STATE.rookie; const U = R.upi; const d = U.draft.trim().toLowerCase(); const ok = upiOk(d);
  const who = R.kycName || rvName(); const next = rvNeeds().includes('bg') && rvStep('bg') === 'none';
  if (R.steps.bank === 'done') return {
    top: rvTop('Payout details'),
    body: `<div class="col" style="align-items:center;text-align:center;gap:6px;padding:12px 0 14px">${icon('qr_code_2', '', 'font-size:50px;color:var(--success)')}<h2 class="h-d" style="font-size:22px;margin:4px 0 0">UPI ID verified</h2><span class="small body">Earnings are paid here after each gig</span></div>
      <div class="card"><div class="kv"><span class="body">UPI ID</span><b>${esc(R.upiId)}</b></div><div class="divider" style="margin:4px 0"></div>
        <div class="kv"><span class="body">App</span><b>${esc(upiApp(R.upiId))}</b></div><div class="divider" style="margin:4px 0"></div>
        <div class="kv"><span class="body">Registered name</span><b>${esc(R.upiName)} ${icon('check_circle', 'fill', 'font-size:16px;color:var(--success);vertical-align:-3px')}</b></div></div>`,
    bar: `<button class="btn" data-go="${next ? 'r-bgcheck' : 'r-status'}">${next ? 'Next: background check' : 'Back to checklist'}</button><button class="btn sec" data-act="rvBankChange">Change payout account</button>`
  };
  const res = U.stage === 'mismatch' ? `<div class="card rv-res warn" style="margin-top:4px"><div class="row" style="gap:10px;align-items:flex-start">${icon('warning', 'fill', 'color:var(--warning)')}<span class="col" style="flex:1;gap:2px"><b>The name doesn't match</b><span class="small body">Registered on this UPI ID: <b>${esc(R.upiName)}</b> (${U.score}% match with ${esc(who)})</span></span></div>
        <p class="small body" style="margin:10px 0 8px;line-height:1.5">Payouts can only go to your own account. Use a UPI ID linked to your own bank account, or ask our team to check.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvUpiReset">Use a different UPI ID</button>${R.steps.bank === 'review' ? '<span class="tag t-warn">Sent for review</span>' : '<button class="btn sec sm" data-act="rvBankReview">Ask for a manual check</button>'}</div></div>`
    : U.stage === 'notfound' ? rvErr('No UPI account was found for this ID. Check the spelling, or copy it from your UPI app\'s profile page.') : '';
  return {
    top: rvTop('Payout details'),
    body: `<p class="body" style="margin:0 0 12px;line-height:1.5">Earnings are sent to this UPI ID after each gig. It must be registered in your own name. <button class="link" data-act="rvPayMethod" data-arg="bank" style="min-height:0;padding:0">Use a bank account instead</button></p>
      <div class="field"><label for="rv-upi">UPI ID</label><input class="input" id="rv-upi" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="yourname@okaxis" value="${esc(U.draft)}" data-model="rookie.upi.draft" data-after="rvUpiTyped" aria-invalid="${d.length > 3 && d.includes('@') && !ok}" ${U.stage === 'checking' ? 'disabled' : ''}>
        ${!d ? '<span class="hint">Find it in GPay, PhonePe or Paytm under your profile. It looks like name@okaxis or 98400xxxxx@ybl</span>' : ok ? rvOk(`Looks like a ${esc(upiApp(d))} ID`) : d.includes('@') && d.split('@')[1].length > 1 ? rvErr('A UPI ID is letters or numbers, then @, then the app\'s handle') : '<span class="hint">Keep typing: name@handle</span>'}</div>
      ${U.stage === 'checking' ? `<div class="card rv-res"><div class="row" style="gap:10px">${icon('progress_activity', 'spin', 'color:var(--accent-text)')}<span class="col"><b>Checking ${esc(d)}</b><span class="small body">The bank tells us the name registered on it. A few seconds.</span></span></div></div>` : res}
      ${rvNote('sand', 'lock', 'We only check the name on the UPI ID. No money is taken and no UPI PIN is ever asked for.', 'margin-top:12px')}
      ${rvDemo('provider result', `${rvSeg('UPI check result', U.demo, [['match', 'Name matches'], ['diff', 'Other name'], ['none', 'Not found']], 'rvUpiDemo')}<span class="small muted">Any valid ID works, like arun.k@okaxis</span>`)}`,
    bar: `<button class="btn" data-act="rvUpiVerify" ${ok && U.stage === 'edit' ? '' : 'aria-disabled="true"'} data-why="${esc(U.stage === 'checking' ? 'Checking, one moment' : U.stage === 'mismatch' ? 'Use a different UPI ID or ask for a manual check' : 'Enter a valid UPI ID, like name@okaxis')}">${icon('fact_check')}Verify UPI ID</button>
      ${R.steps.bank === 'review' ? '<button class="btn sec" data-go="r-status">Back to checklist</button>' : ''}`
  };
}
ACT.rvPayMethod = m => { STATE.rookie.payMethod = m; render(true); };
ACT.rvUpiTyped = () => { const U = STATE.rookie.upi; if (U.stage !== 'checking') U.stage = 'edit'; if (STATE.rookie.steps.bank === 'review') STATE.rookie.steps.bank = 'none'; };
ACT.rvUpiDemo = v => { const U = STATE.rookie.upi; U.demo = v; if (U.stage !== 'checking') U.stage = 'edit'; render(false); };
ACT.rvUpiReset = () => { const R = STATE.rookie; R.upi.draft = ''; R.upi.stage = 'edit'; if (R.steps.bank === 'review') R.steps.bank = 'none'; render(false); };
ACT.rvUpiVerify = () => {
  const R = STATE.rookie; const U = R.upi; const d = U.draft.trim().toLowerCase(); if (!upiOk(d)) return;
  U.stage = 'checking'; render(false);
  setTimeout(() => {
    if (U.stage !== 'checking') return;
    if (U.demo === 'none') { U.stage = 'notfound'; render(false); return; }
    const who = R.kycName || rvName();
    R.upiName = U.demo === 'match' ? who.toUpperCase() : 'P R K ENTERPRISES'; R.upiId = d;
    U.score = rvNameScore(R.upiName, who);
    if (U.score >= 80) { U.stage = 'ok'; R.steps.bank = 'done'; toast('UPI ID verified. Payouts will go here', 'qr_code_2'); }
    else U.stage = 'mismatch';
    render(false);
  }, 1200);
};
ACT.rvBankChange = () => { const R = STATE.rookie; R.payMethod = null; R.upi.stage = 'edit'; R.upi.draft = ''; R.steps.bank = 'none'; R.bank.pennyStage = 'edit'; RVF.acct = RVF.acct2 = RVF.ifsc = ''; render(false); toast('Payouts pause until the new account is verified', 'info'); };
ACT.rvPenny = () => {
  const R = STATE.rookie; const B = R.bank; const ic = rvIfscCheck(RVF.ifsc);
  B.pennyStage = 'sending'; render(false);
  setTimeout(() => {
    if (B.pennyStage !== 'sending') return;
    if (B.demoBank === 'invalid') { B.pennyStage = 'invalid'; render(false); return; }
    R.holderName = B.demoBank === 'match' ? (R.panName || rvName().toUpperCase()) : 'P R K ENTERPRISES';
    B.holderScore = rvNameScore(R.holderName, R.panName || rvName());
    Object.assign(R, { accountLast4: RVF.acct.slice(-4), ifsc: RVF.ifsc, bankName: ic.bank, bankBranch: ic.branch });
    if (B.holderScore >= 80) {
      B.pennyStage = 'ok'; RVF.acct = RVF.acct2 = RVF.ifsc = '';
      if (B.panStage === 'mismatch') { R.steps.bank = 'review'; toast('₹1 received. Waiting for the manual name check', 'hourglass_top'); }
      else { R.steps.bank = 'done'; toast('₹1 received and name matched. Payout account verified', 'account_balance'); }
    } else B.pennyStage = 'mismatch';
    render(false);
  }, 1600);
};

/* =========================================================
   R7 Background check
   ========================================================= */
screen('r-bgcheck', {
  title: 'Background check', group: 'Rookie · Get verified', phase: 3, ref: 'R7',
  enter() {
    const R = STATE.rookie;
    if (!R.skills.length) { R.skills = ['cleaning']; R.where = 'onsite'; R.area = R.area || 'Velachery'; }
    const F = R.bgForm; if (!F.address && STATE.location.line) F.address = `${STATE.location.line}, ${STATE.location.area}, ${DATA.city} ${STATE.location.pin}`;
  },
  render() {
    const R = STATE.rookie; const F = R.bgForm; const st = rvStep('bg');
    if (rvWhere() !== 'onsite') return {
      top: rvTop('Background check'),
      body: `<div class="empty">${icon('laptop_mac', '', 'font-size:48px;color:var(--muted)')}<b style="font-size:17px">Not needed for remote work</b><span class="small body" style="line-height:1.5">Background checks are only for Rookies who go to Partners' homes. If you add on-site work later, you'll do it then.</span></div>`,
      bar: `<button class="btn" data-go="r-status">Back to checklist</button><button class="btn sec" data-go="r-area">Change work area</button>`
    };
    const checked = ['Criminal cases in district and high courts across India', 'Your name, father\'s name and address are matched to court records', 'Done again every 12 months while you take on-site gigs'];
    if (st !== 'none') {
      const match = R.bgResult === 'match'; const failed = st === 'failed';
      const steps = [['Consent given', true], ['Sent to the background-check provider', true], ['Court records search', st === 'done' || match], [match ? 'Admin review of a possible match' : 'Result', st === 'done']];
      const cur = steps.findIndex(s => !s[1]);
      return {
        top: rvTop('Background check'),
        body: `<div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:16px">${st === 'done' ? 'Clear' : failed ? 'Couldn\'t be completed' : match ? 'Needs an Admin review' : 'In progress'}</b>${rvTag(st)}</div>
            <p class="small body" style="margin:6px 0 14px;line-height:1.5">${st === 'done' ? `No court records found. On-site gigs are unlocked. Valid until ${esc(R.bgDone)}.` : failed ? 'The provider couldn\'t match your address. Check the details below and submit again.' : match ? 'A record with a similar name was found. That doesn\'t mean you\'re rejected: an Admin checks it by hand, usually within 2 working days.' : 'Results usually take 1–3 working days. We\'ll notify you. You can do the other steps meanwhile.'}</p>
            <ol class="tl">${steps.map((s, i) => `<li class="${s[1] ? 'done' : (i === cur && !failed ? 'now' : '')}">${esc(s[0])}${i === 0 ? `<span class="small muted" style="display:block;font-weight:600">${esc(R.bgAt || 'Today')}</span>` : ''}</li>`).join('')}</ol></div>
          ${failed ? '' : rvNote('sand', 'lock', 'The report is stored privately. Only our verification team can open it.', 'margin-top:12px')}
          ${st === 'review' ? rvDemo('provider result', `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvBgResult" data-arg="clear">Clear</button><button class="btn sec sm" data-act="rvBgResult" data-arg="match">Possible match</button><button class="btn sec sm" data-act="rvBgResult" data-arg="failed">Couldn't complete</button></div>`) : ''}`,
        bar: failed ? `<button class="btn" data-act="rvBgRetry">Fix details and resubmit</button>` : `<button class="btn" data-go="${st === 'done' && rvNeeds().includes('licence') && rvStep('licence') === 'none' ? 'r-licence' : 'r-status'}">${st === 'done' && rvNeeds().includes('licence') && rvStep('licence') === 'none' ? 'Next: licence' : 'Back to checklist'}</button>`
      };
    }
    const fOk = nameOk(F.father); const aOk = F.address.trim().length >= 15;
    const miss = !fOk ? 'Add your father\'s or guardian\'s name' : !aOk ? 'Add your full current address' : !F.consent ? 'Tick the consent box to continue' : '';
    return {
      top: rvTop('Background check'),
      body: `<p class="body" style="margin:0 0 12px;line-height:1.5">Partners let you into their homes, so on-site Rookies pass a court-records check. It's free for you and takes 2 minutes to submit.</p>
        <div class="card"><b style="font-size:14px">What's checked</b><ul class="ticks" style="margin-top:8px">${checked.map(x => `<li>${icon('policy', '', 'font-size:18px;color:var(--accent-text)')}${x}</li>`).join('')}</ul></div>
        <div class="field" style="margin-top:14px"><label for="rv-bg-f">Father's or guardian's name</label><input class="input" id="rv-bg-f" autocomplete="off" value="${esc(F.father)}" data-model="rookie.bgForm.father" aria-invalid="${F.father.length > 0 && !fOk}">
          ${F.father.length > 0 && !fOk ? rvErr('Use letters only, at least 2') : '<span class="hint">As on your Aadhaar or school records</span>'}</div>
        <div class="field"><label for="rv-bg-a">Current address</label><textarea class="input" id="rv-bg-a" rows="3" maxlength="300" data-model="rookie.bgForm.address" aria-invalid="${F.address.length > 0 && !aOk}">${esc(F.address)}</textarea>
          ${F.address.length > 0 && !aOk ? rvErr(`Add door number, street and area (${15 - F.address.trim().length} more characters)`) : '<span class="hint">Door number, street, area and pincode</span>'}</div>
        <div class="field"><label for="rv-bg-y">How long have you lived here?</label><select class="input" id="rv-bg-y" data-model="rookie.bgForm.years">${[['lt1', 'Less than 1 year'], ['1-3', '1 to 3 years'], ['3+', 'More than 3 years']].map(([v, l]) => `<option value="${v}" ${F.years === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          ${F.years === 'lt1' ? '<span class="hint">The provider may also check your previous address; they\'ll ask you by SMS if needed</span>' : ''}</div>
        <label class="check card" style="align-items:flex-start"><input type="checkbox" id="rv-bg-c" data-model="rookie.bgForm.consent" ${F.consent ? 'checked' : ''}><span>I agree that Fetchd and its background-check provider may search court records using my name, father's name, date of birth and address, now and every 12 months while I take on-site gigs. A match is reviewed by a person and never rejects me automatically.</span></label>`,
      bar: `<button class="btn" data-act="rvBgSubmit" ${miss ? 'aria-disabled="true"' : ''} data-why="${esc(miss)}">Submit for background check</button>`
    };
  },
  spec: {
    lead: 'R7: only for Rookies who work on-site. Consent and a few details, then a court-records check by the provider, with a status timeline.',
    data: ['Status: <code>background_checks.status</code> (pending | clear | match_found | failed) and <code>rookie_profiles.background_status</code>', 'Consent: <code>background_checks.consent_at</code>; re-check at <code>expires_at</code> (12 months)', 'Extra fields for the provider: father\'s name, address (pre-filled from the saved location), years at the address', 'Report: <code>report_path</code> in the private <code>kyc-private</code> bucket'],
    behaviour: ['Submit → status timeline In progress; the check clears by itself after about 6 s', 'Prototype control (while in progress): Clear, Possible match (Admin review, stays In review), Couldn\'t complete (Failed)', 'Failed → Fix details and resubmit re-opens the form', 'Clear → Next: licence (if a trade skill) or Back to checklist', 'Remote-only Rookie → "Not needed" with a link to Work area'],
    fixture: ['Provider is not chosen yet (AuthBridge, IDfy or OnGrid in the docs)', 'Opened from the menu with no skills: Cleaning (on-site) is pre-picked'],
    validation: ['Father\'s name: letters, 2–50', 'Address: at least 15 characters', 'Consent required; Submit disabled until all valid, with the reason on tap'],
    edge: ['Match found → never auto-reject; Admin decides in A4', 'Pending: the Rookie can already take remote gigs (see Verification)', 'Re-check fails after 12 months → on-site gigs pause, remote continue']
  }
});
ACT.rvBgSubmit = () => {
  const R = STATE.rookie; R.steps.bg = 'review'; R.bgResult = null;
  R.bgAt = 'Today, ' + new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const tok = R.bgTok = Date.now(); clearTimeout(rvBgTimer);
  rvBgTimer = setTimeout(() => { if (R.bgTok === tok && R.steps.bg === 'review' && !R.bgResult) { rvBgClear(); toast('Background check clear. On-site gigs unlocked', 'verified_user'); } }, 6000);
  render(false); toast('Background check submitted', 'policy');
};
ACT.rvBgResult = r => {
  const R = STATE.rookie; R.bgTok = 0; clearTimeout(rvBgTimer);
  if (r === 'clear') { rvBgClear(); toast('Background check clear', 'verified_user'); }
  else if (r === 'match') { R.bgResult = 'match'; R.steps.bg = 'review'; render(false); }
  else { R.bgResult = 'failed'; R.steps.bg = 'failed'; render(false); }
};
ACT.rvBgRetry = () => { const R = STATE.rookie; R.steps.bg = 'none'; R.bgResult = null; R.bgForm.consent = false; render(false); };

/* =========================================================
   R8 Licences
   ========================================================= */
const RV_MAX_MB = 10;
function rvLicFile(f, h = 150) {
  if (!f) return '';
  if (f.src && f.pdf) return `<div class="rv-pdf" style="height:${h}px">${icon('picture_as_pdf', '', 'font-size:44px;color:var(--danger)')}<b class="small">${esc(f.name)}</b></div>`;
  if (f.src) return `<img src="${f.src}" alt="Licence photo: ${esc(f.name)}" style="width:100%;height:${h}px;object-fit:cover;border-radius:12px;display:block">`;
  return `<div class="camshot rv-licshot" style="height:${h}px">${icon('badge', '', `font-size:${Math.round(h * .42)}px;color:var(--trades-ink);opacity:.7`)}<span class="stamp">${esc(f.name)}</span></div>`;
}
function rvLicMiss(L, types) {
  const kind = (types.find(t => t[0] === L.type) || [])[1];
  if (!L.type) return 'Pick the type of licence or certificate';
  if (!rvLicNumOk(L.number)) return 'Enter the licence or certificate number';
  if (!(kind === 'cert' && L.noExpiry)) { if (!L.expiry) return 'Add the expiry date'; if (new Date(L.expiry + 'T00:00:00') <= rvToday()) return 'The expiry date must be in the future'; }
  if (!L.file) return 'Add a photo of the licence';
  return '';
}
const rvLicNumOk = n => /^[A-Z0-9][A-Z0-9\/\- ]{4,24}$/.test(n.trim()) && /\d/.test(n);
screen('r-licence', {
  title: 'Licences', group: 'Rookie · Get verified', phase: 3, ref: 'R8',
  enter() {
    const R = STATE.rookie;
    if (!R.skills.length) { R.skills = ['electrical', 'ac']; R.where = 'onsite'; R.area = R.area || 'Velachery'; }
    const L = rvLicCats(); if (L.length && !L.find(c => c.id === R.licView)) R.licView = L[0].id;
  },
  render() {
    const R = STATE.rookie; const cats = rvLicCats();
    if (!cats.length) return {
      top: rvTop('Licences'),
      body: `<div class="empty">${icon('workspace_premium', '', 'font-size:48px;color:var(--muted)')}<b style="font-size:17px">None of your skills need a licence</b><span class="small body" style="line-height:1.5">Licences are needed for Electrician, Plumber and AC service.</span></div>`,
      bar: `<button class="btn" data-go="r-status">Back to checklist</button><button class="btn sec" data-go="r-skills">Change skills</button>`
    };
    const c = cats.find(x => x.id === R.licView) || cats[0]; const L = rvLic(c.id); const types = RV.licTypes[c.id] || [['Trade certificate', 'cert']];
    const kind = (types.find(t => t[0] === L.type) || [])[1];
    const minD = new Date(rvToday()); minD.setDate(minD.getDate() + 1);
    const expD = L.expiry ? new Date(L.expiry + 'T00:00:00') : null; const past = expD && expD <= rvToday();
    const soon = expD && !past && (expD - rvToday()) / 864e5 < 30;
    const numT = L.number.length > 0; const numOk = rvLicNumOk(L.number);
    const miss = rvLicMiss(L, types); const locked = L.status === 'review' || L.status === 'done';
    const tabs = cats.length > 1 ? `<div class="seg" role="group" aria-label="Skill" style="margin-bottom:12px">${cats.map(x => `<button aria-pressed="${x.id === c.id}" data-act="rvLicView" data-arg="${x.id}">${esc(x.name)} ${rvLic(x.id).status === 'done' ? '✓' : ''}</button>`).join('')}</div>` : '';
    const head = `<div class="row" style="gap:12px;margin-bottom:12px"><span class="rv-skill-ic" style="background:var(--trades);color:var(--trades-ink)">${icon(c.icon)}</span><span class="col" style="flex:1"><b style="font-size:16px">${esc(c.name)}</b><span class="small body">Licence or certificate for this skill</span></span>${rvTag(L.status)}</div>`;
    if (locked) return {
      top: rvTop('Licences'),
      body: `${tabs}${head}<div class="card">${rvLicFile(L.file, 170)}
          <div class="kv" style="margin-top:8px"><span class="body">Type</span><b style="text-align:right">${esc(L.type)}</b></div><div class="kv"><span class="body">Number</span><b>${esc(L.number)}</b></div><div class="kv"><span class="body">Expiry</span><b>${kind === 'cert' && L.noExpiry ? 'No expiry' : esc(rvFmtDate(L.expiry))}</b></div></div>
        ${L.status === 'review' ? rvNote('warn', 'hourglass_top', 'An Admin checks the licence against the issuing board, usually within 1 working day. Other skills keep working meanwhile.', 'margin-top:12px')
          + rvDemo('Admin decision', `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-act="rvLicDecide" data-arg="done">Approve</button><button class="btn sec sm" data-act="rvLicDecide" data-arg="failed">Ask for a clearer photo</button></div>`)
          : rvNote('ok', 'verified', `Approved. Partners see a "Licensed" badge on your profile for ${esc(c.name.toLowerCase())}.${kind === 'cert' && L.noExpiry ? '' : ` We'll remind you 30 days before ${esc(rvFmtDate(L.expiry))}.`}`, 'margin-top:12px')}`,
      bar: `${cats.some(x => rvLic(x.id).status === 'none' || rvLic(x.id).status === 'failed') ? `<button class="btn" data-act="rvLicView" data-arg="${cats.find(x => ['none', 'failed'].includes(rvLic(x.id).status)).id}">Next: ${esc(cats.find(x => ['none', 'failed'].includes(rvLic(x.id).status)).name)} licence</button>` : '<button class="btn" data-go="r-status">Back to checklist</button>'}
        ${L.status === 'done' ? `<button class="btn sec" data-act="rvLicRenew">Replace with a renewed licence</button>` : ''}`
    };
    return {
      top: rvTop('Licences'),
      body: `${tabs}${head}
        ${L.status === 'failed' ? rvNote('bad', 'error', `<b>Not approved:</b> ${esc(L.note || 'the photo is blurred and the number can\'t be read')}. Upload a clearer photo and submit again.`, 'margin-bottom:12px') : ''}
        <div class="field"><label for="rv-lt">Type</label><select class="input" id="rv-lt" data-model="rookie.licences.${c.id}.type" aria-invalid="false"><option value="" ${L.type ? '' : 'selected'} disabled>Choose a licence or certificate</option>${types.map(([t]) => `<option ${L.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="field"><label for="rv-ln">Licence or certificate number</label><input class="input rv-num" id="rv-ln" autocomplete="off" maxlength="25" placeholder="TN/EL/2023/04512" value="${esc(L.number)}" data-model="rookie.licences.${c.id}.number" data-after="rvUpper" aria-invalid="${numT && !numOk}">
          ${numT && !numOk ? rvErr('5 to 25 letters and digits, with at least one digit. / and - are fine') : '<span class="hint">As printed on the document</span>'}</div>
        <div class="field"><label for="rv-le">Expiry date</label><input class="input" id="rv-le" type="date" min="${rvIso(minD)}" value="${esc(L.expiry)}" data-model="rookie.licences.${c.id}.expiry" ${kind === 'cert' && L.noExpiry ? 'disabled' : ''} aria-invalid="${!!past}">
          ${kind === 'cert' && L.noExpiry ? '<span class="hint">Not needed: this certificate has no expiry</span>' : past ? rvErr('This licence has expired. Renew it, then upload the new one.') : soon ? `<span class="hint" style="color:var(--warning);font-weight:800">Expires in under 30 days. You'll need to renew it soon.</span>` : '<span class="hint">Must be after today</span>'}
          ${kind === 'cert' ? `<label class="check" style="padding-top:2px"><input type="checkbox" id="rv-lnx" data-model="rookie.licences.${c.id}.noExpiry" ${L.noExpiry ? 'checked' : ''}><span>This certificate has no expiry date</span></label>` : ''}</div>
        <div class="sec-h" style="margin-top:4px"><h2>Photo of the licence</h2><span class="small ${L.file ? 'muted' : ''}" style="${L.file ? '' : 'color:var(--danger);font-weight:800'}">${L.file ? '1 added' : 'Required'}</span></div>
        ${L.file ? `<button class="ph-thumb rv-licprev" data-sheet="sheet-rlic-photo" data-arg="${c.id}" aria-label="Licence photo ${esc(L.file.name)}. Preview, replace or remove">${rvLicFile(L.file, 150)}<span class="cover">Tap to preview</span></button>`
          : `<div class="rv-addrow"><button class="ph-add" data-sheet="sheet-rlic-camera" data-arg="${c.id}">${icon('photo_camera')}<span>Take photo</span></button>
          <label class="ph-add" tabindex="0" role="button" data-rvkey>${icon('upload_file')}<span>Choose file</span><input type="file" accept="image/*,application/pdf" data-licfile="${c.id}" class="sr" aria-label="Choose a licence photo or PDF"></label></div>`}
        <span class="hint" style="display:block;margin-top:8px">Front side, all four corners visible, no glare. JPG, PNG or PDF up to ${RV_MAX_MB} MB.</span>`,
      bar: `<button class="btn" data-act="rvLicSubmit" data-arg="${c.id}" ${miss ? 'aria-disabled="true"' : ''} data-why="${esc(miss)}">Submit for review</button>`
    };
  },
  spec: {
    lead: 'R8: one licence or certificate per trade skill (electrician, plumber, AC service), with number, expiry and a photo. An Admin approves it in A4.',
    data: ['Per skill: <code>rookie_skills.licence_number</code>, <code>licence_expires</code>, <code>licence_path</code> (private storage), <code>status</code>', 'Skills needing a licence: categories with <code>requires_licence</code> among the picked skills', 'Licence types: fixture list per trade (licence or certificate)'],
    behaviour: ['Skill switcher (when more than one trade skill)', 'Take photo → camera sheet with a document frame; the shutter adds a photo', 'Choose file → device picker; images really preview, PDFs show a file tile', 'Photo → preview sheet with Retake, Replace (file) and Remove', 'Submit for review → In review; auto-approved after about 8 s, or a prototype control approves or rejects', 'Rejected → reason shown, form re-opens; Approved → Replace with a renewed licence'],
    fixture: ['Camera is simulated; file upload is real and stays in the browser', 'Opened from the menu with no skills: Electrician and AC service are pre-picked'],
    validation: ['Type required', 'Number: 5–25 letters, digits, / or -, with at least one digit (upper-cased live)', 'Expiry required and after today; certificates may tick "no expiry"', 'Under 30 days to expiry → warning, still allowed', 'Photo required; images or PDF only, up to 10 MB', 'Submit disabled until valid, with the reason on tap'],
    edge: ['Wrong file type or too big → toast, nothing added', 'Licence expires while active → reminder 30 days before; the skill pauses on expiry', 'One document covering two skills → upload it for each (open question)']
  }
});
ACT.rvUpper = (v, el) => setPath(STATE, el.dataset.model, String(v).toUpperCase().replace(/[^A-Z0-9\/\- ]/g, ''));
ACT.rvLicView = id => { STATE.rookie.licView = id; render(false); };
ACT.rvLicSubmit = id => {
  const L = rvLic(id); L.status = 'review'; L.note = '';
  const tok = L.tok = Date.now(); clearTimeout(rvLicTimers[id]);
  rvLicTimers[id] = setTimeout(() => { if (L.tok === tok && L.status === 'review') { L.status = 'done'; toast(`${cat(id).name} licence approved`, 'workspace_premium'); } }, 8000);
  render(false); toast('Licence submitted for review', 'workspace_premium');
};
ACT.rvLicDecide = r => { const L = rvLic(STATE.rookie.licView); L.tok = 0; L.status = r; if (r === 'failed') L.note = 'the photo is blurred and the licence number can\'t be read'; render(false); toast(r === 'done' ? 'Licence approved' : 'Admin asked for a clearer photo', r === 'done' ? 'verified' : 'error'); };
ACT.rvLicRenew = () => { const L = rvLic(STATE.rookie.licView); Object.assign(L, { status: 'none', expiry: '', file: null }); render(false); };
sheetDef('sheet-rlic-camera', {
  render(id) {
    return {
      title: rvLic(id).file ? 'Retake licence photo' : 'Photo of your licence',
      body: `<div class="viewfinder ${STATE.ui.flash ? 'flash' : ''}" style="background:radial-gradient(circle at 70% 20%,rgba(255,255,255,.25),transparent 55%),linear-gradient(160deg,#5B5245,#2F2A24)">
          <span class="rv-docframe"><span class="rv-doccard">${icon('badge', '', 'font-size:64px;color:var(--trades-ink);opacity:.8')}<span class="rv-docline"></span><span class="rv-docline s"></span></span></span>
          <span class="vf-hint">${icon('crop_free', '', 'font-size:18px')} Fit all four corners inside the frame</span></div>
        <div class="row" style="justify-content:space-between;margin-top:14px"><button class="ib" data-act="camFlip" aria-label="Switch camera">${icon('flip_camera_android')}</button>
          <button class="shutter" data-act="rvLicSnap" data-arg="${esc(id)}" aria-label="Take the photo"><span></span></button>
          <button class="ib" data-act="rvLicFlash" aria-label="Flash ${STATE.ui.camFlash ? 'on' : 'off'}">${icon(STATE.ui.camFlash ? 'flash_on' : 'flash_off')}</button></div>`
    };
  }
});
ACT.rvLicFlash = () => { STATE.ui.camFlash = !STATE.ui.camFlash; render(false); };
let rvLicSeq = 1;
ACT.rvLicSnap = id => {
  STATE.ui.flash = true; render(false);
  setTimeout(() => { STATE.ui.flash = false; rvPutLic(id, { kind: 'camera', name: `LICENCE_${String(rvLicSeq++).padStart(2, '0')}.jpg` }); }, 220);
};
function rvPutLic(id, f) { const L = rvLic(id); const had = !!L.file; L.file = f; STATE.ui.sheet = null; toast(had ? 'Licence photo replaced' : 'Licence photo added', 'add_photo_alternate'); }
document.addEventListener('change', e => {
  const el = e.target.closest && e.target.closest('input[type=file][data-licfile]'); if (!el || !el.files || !el.files[0]) return;
  const f = el.files[0]; const id = el.dataset.licfile; el.value = '';
  const pdf = f.type === 'application/pdf';
  if (!/^image\//.test(f.type) && !pdf) { toast('That file isn\'t a photo or PDF. Choose a JPG, PNG or PDF.', 'error'); return; }
  if (f.size > RV_MAX_MB * 1024 * 1024) { toast(`That file is over ${RV_MAX_MB} MB`, 'error'); return; }
  const r = new FileReader();
  r.onload = () => rvPutLic(id, { kind: 'file', pdf, name: f.name.length > 24 ? f.name.slice(0, 21) + '…' : f.name, src: r.result, size: f.size });
  r.readAsDataURL(f);
});
sheetDef('sheet-rlic-photo', {
  render(id) {
    const L = rvLic(id); const f = L.file;
    if (!f) return { title: 'Licence photo', body: '<p class="body">This photo was removed.</p>', bar: '<button class="btn sec" data-act="closeSheet">Close</button>' };
    const size = f.size ? ' · ' + (f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB') : ' · from camera';
    return {
      title: 'Licence photo',
      body: `${rvLicFile(f, 280)}<div class="row" style="justify-content:space-between;margin-top:10px"><span class="small body">${esc(f.name)}${size}</span><span class="tag t-sand">${esc(cat(id).name)}</span></div>`,
      bar: `<div class="row" style="gap:8px"><button class="btn sec" data-sheet="sheet-rlic-camera" data-arg="${id}">${icon('photo_camera')}Retake</button>
        <label class="btn sec" tabindex="0" role="button" data-rvkey>${icon('upload_file')}Replace<input type="file" accept="image/*,application/pdf" data-licfile="${id}" class="sr" aria-label="Replace with a file"></label></div>
        <button class="btn danger" data-act="rvLicRemove" data-arg="${id}">${icon('delete')}Remove photo</button>`
    };
  }
});
ACT.rvLicRemove = id => { rvLic(id).file = null; STATE.ui.sheet = null; toast('Licence photo removed', 'delete'); };

/* =========================================================
   R24 Strikes and standing
   ========================================================= */
screen('r-strikes', {
  title: 'Strikes and standing', group: 'Rookie · Work', phase: 2, ref: 'R24',
  enter() { if (!this.seen) { this.seen = true; loadFor('r-strikes', 600); } },
  render() {
    const R = STATE.rookie; const n = R.strikeDemo; const lim = setting('strikeLimit');
    const active = RV.strikes.slice(0, n); const susp = n >= lim; const A = R.appeal;
    const open = active.filter(s => !R.appeals[s.id]);
    if (A.strike && !open.find(s => s.id === A.strike)) A.strike = '';
    if (!A.strike && open.length) A.strike = open[0].id;
    const tl = A.text.trim().length; const minL = 30;
    const miss = !A.strike ? 'Pick the strike you want to appeal' : !A.reason ? 'Pick a reason' : tl < minL ? `Explain what happened in at least ${minL} characters (${tl}/${minL})` : '';
    const stand = susp ? ['bad', 'block', 'Suspended pending review', 'You can\'t take new gigs right now. Your past gigs and earnings stay visible. An Admin reviews suspended accounts within 2 working days; an appeal helps.']
      : n === lim - 1 ? ['warn', 'warning', `${n} strikes in the last 30 days`, 'One more strike suspends your account. Cancel more than ' + setting('rookieCancelHours') + ' hours before a gig to avoid strikes.']
      : n ? ['warn', 'info', `${n} strike in the last 30 days`, `${lim - n} more within 30 days would suspend your account. Strikes stop counting after 30 days.`]
      : ['ok', 'verified_user', 'Good standing', 'No strikes in the last 30 days. Keep it up.'];
    const strikeRow = (s, old) => { const ap = R.appeals[s.id]; return `<div class="card rv-strike ${old ? 'old' : ''}"><div class="row" style="gap:10px;align-items:flex-start">
        <span class="rv-row-ic" style="${old ? '' : 'background:var(--danger-soft);color:var(--danger)'}">${icon(s.ic)}</span>
        <span class="col" style="flex:1;gap:3px;min-width:0"><span class="row" style="justify-content:space-between;gap:6px"><b>${esc(s.kind)}</b><span class="small muted">${esc(s.date)}</span></span>
          <span class="small" style="font-weight:700">${esc(s.gig)}</span><span class="small body" style="line-height:1.45">${esc(s.why)}</span>
          <span class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${old ? `<span class="tag t-sand">No longer counts · expired ${esc(s.until)}</span>` : `<span class="tag t-bad">Counts until ${esc(s.until)}</span>`}${ap ? `<span class="tag t-warn">${icon('hourglass_top', '', 'font-size:14px')}Appeal ${esc(ap)} in review</span>` : ''}</span></span></div></div>`; };
    const loading = isLoading('r-strikes');
    return {
      top: NAV.trail.length ? topBar('Strikes and standing') : `<header class="top"><button class="ib" data-tab="account" aria-label="Close">${icon('close')}</button><h1>Strikes and standing</h1></header>`,
      body: loading ? skel([['100%', 130, 4], ['40%', 20, 22], ['100%', 110], ['100%', 110]]) : `
        <div class="card rv-stand ${stand[0]}"><div class="row" style="gap:10px">${icon(stand[1], 'fill', 'font-size:28px')}<b style="font-size:17px;flex:1">${stand[2]}</b></div>
          <div class="rv-meter3" role="img" aria-label="${n} of ${lim} strikes">${Array.from({ length: lim }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>
          <span class="small" style="font-weight:800">${n} of ${lim} strikes in 30 days</span>
          <p class="small body" style="margin:6px 0 0;line-height:1.5">${stand[3]}</p></div>
        <div class="sec-h"><h2>Your strikes</h2><span class="small muted">Last 90 days</span></div>
        <div class="col" style="gap:8px">${active.length ? active.slice().reverse().map(s => strikeRow(s, false)).join('') : ''}${strikeRow(RV.oldStrike, true)}</div>
        <div class="sec-h"><h2>How strikes work</h2></div>
        <ul class="ticks">${[`You cancel within ${setting('rookieCancelHours')} hours of the slot`, 'You don\'t show up (the Partner can mark a no-show 30 minutes after the slot; the app does it at 60)', 'You miss a remote deadline and the Partner cancels'].map(x => `<li>${icon('gpp_maybe', '', 'font-size:18px;color:var(--danger)')}${x}</li>`).join('')}
          <li>${icon('check_circle', '', 'font-size:18px;color:var(--success)')}No strike if you cancel more than ${setting('rookieCancelHours')} hours before; the gig goes back to other Rookies</li>
          <li>${icon('block', '', 'font-size:18px;color:var(--ink)')}${lim} strikes within 30 days suspends the account until an Admin reviews it</li></ul>
        <div class="sec-h"><h2>Appeal a strike</h2></div>
        ${!open.length ? (active.length ? rvNote('info', 'hourglass_top', 'Your appeal is with our team. We reply within 2 working days by notification.') : rvNote('sand', 'thumb_up', 'Nothing to appeal. Strikes that still count would show here.'))
          : `<div class="field"><label for="rv-ap-s">Strike</label><select class="input" id="rv-ap-s" data-model="rookie.appeal.strike">${open.map(s => `<option value="${s.id}" ${A.strike === s.id ? 'selected' : ''}>${esc(s.kind)} · ${esc(s.date)}</option>`).join('')}</select></div>
          <div class="field"><span class="lbl" id="rv-ap-r">Reason</span><div class="chips rv-chips" role="group" aria-labelledby="rv-ap-r" style="flex-wrap:wrap;margin:0;padding:0">${RV.appealReasons.map(r => `<button class="chip" aria-pressed="${A.reason === r}" data-act="rvApReason" data-arg="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>
          <div class="field"><label for="rv-ap-t">What happened?</label><textarea class="input" id="rv-ap-t" rows="4" maxlength="600" data-model="rookie.appeal.text" placeholder="For example: the Partner messaged me to come the next day instead, see chat on 2 Oct." aria-invalid="${tl > 0 && tl < minL}">${esc(A.text)}</textarea>
            <span class="row" style="justify-content:space-between">${tl > 0 && tl < minL ? rvErr(`${minL - tl} more characters`) : '<span class="hint">Mention dates and chat messages; our team can see the gig\'s chat and call log</span>'}<span class="hint">${A.text.length}/600</span></span></div>
          <button class="btn" data-act="rvApSend" ${miss ? 'aria-disabled="true"' : ''} data-why="${esc(miss)}">Send appeal</button>`}
        <button class="link" data-go="help" style="margin-top:6px">${icon('support_agent')}Talk to support instead</button>
        ${rvDemo('standing', rvSeg('Active strikes', String(n), [['0', '0'], ['1', '1'], ['2', '2'], ['3', '3']], 'rvStrikeDemo'))}`
    };
  },
  spec: {
    lead: 'R24: the Rookie\'s current standing, strikes from late cancellations, no-shows and missed remote deadlines, and an appeal form.',
    data: ['Strikes: <code>strikes</code> rows (reason, gig, <code>created_at</code>, <code>expires_at</code> = +30 days); only unexpired ones count', `Limit: setting <code>strikeLimit</code> (sample ${setting('strikeLimit')}); at the limit <code>profiles.status = 'suspended'</code> pending Admin review`, `Rules text from gig-rules §2 and §5 with the Rookie cancel window setting (sample ${setting('rookieCancelHours')} h)`, 'Appeals: a support ticket linked to the strike (no table in the data model yet)'],
    behaviour: ['Pick a strike, a reason chip and explain → Send appeal → the strike shows "Appeal AP-… in review"', 'Talk to support → Help', 'Prototype control: 0–3 active strikes; 3 shows the suspended state'],
    fixture: ['Three sample strikes and one expired strike; default 1 active', 'Appeal reference numbers are generated'],
    validation: ['Strike and reason required', 'Explanation at least 30 characters, at most 600, with a live counter', 'Send disabled until valid, with the reason on tap'],
    edge: ['Suspended: Find gigs is replaced by this screen; past gigs and earnings stay readable', 'Appeal accepted → the strike is removed and standing recalculates', 'Each strike can be appealed once']
  }
});
ACT.rvStrikeDemo = v => { STATE.rookie.strikeDemo = Number(v); STATE.rookie.appeal.strike = ''; render(false); };
ACT.rvApReason = r => { STATE.rookie.appeal.reason = r; render(false); };
ACT.rvApSend = () => {
  const R = STATE.rookie; const A = R.appeal; const ref = 'AP-' + (1040 + Object.keys(R.appeals).length + 3);
  R.appeals[A.strike] = ref; R.appeal = { strike: '', reason: '', text: '' };
  render(false); toast(`Appeal ${ref} sent. We reply within 2 working days`, 'send');
};
