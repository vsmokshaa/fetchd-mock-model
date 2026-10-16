/* =========================================================
   PHASE 4a — Partner after booking: gig detail, tracking, start code, working (material / quote / extra time),
   completion, remote delivery review, cash confirmation, rating, receipt (real PDF), dispute, My gigs
   ========================================================= */
const T0 = Date.now();
const clockNow = () => new Date(NOW.getTime() + (Date.now() - T0));      // the prototype clock starts at 9:41 am
const hhmm = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', ' ').toLowerCase();
const stamp = () => { const d = clockNow(); return `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}, ${hhmm(d)}`; };
const ACTIVE = ['posted', 'accepted', 'en_route', 'in_progress', 'submitted', 'cash_pending', 'disputed'];
const gigById = id => DATA.partnerGigs.find(g => g.id === id);
const code4 = () => String(1000 + Math.floor(Math.random() * 9000));
function fillGig(g) {
  g.events = g.events || []; g.materials = g.materials || []; g.revisions = g.revisions || 0;
  g.startCode = g.startCode || code4(); g.doneCode = g.doneCode || code4();
  if (!g.items) g.items = [];
  return g;
}
/* Demo gigs: used when a screen is opened straight from the menu and the current gig isn't in a fitting state.
   They never appear in My gigs or Home. */
const DEMO_BASE = {
  onsite: () => ({ ...JSON.parse(JSON.stringify(gigById('g-fans'))), id: 'd-onsite', demo: true }),
  remote: () => ({ ...JSON.parse(JSON.stringify(gigById('g-site'))), id: 'd-remote', demo: true }),
  cash: () => ({ id: 'd-cash', demo: true, title: 'Bathroom deep clean', rookie: 'rk-selvi', status: 'submitted', match: 'instant', when: 'Fri 16 Oct · 12:00 pm', amount: 499, paid: 49, cat: 'cleaning', where: 'onsite', payment: 'cash', area: 'Velachery', items: [{ taskId: 't-bath', qty: 1, addons: [] }], events: [['Fri 16 Oct, 9:02 am', 'Booking fee ₹49 paid online'], ['Fri 16 Oct, 9:05 am', 'Selvi M. accepted']] })
};
function gigFor(statuses, kind, status) {
  let g = gigById(STATE.ui.gigView);
  if (!g || !statuses.includes(g.status) || (kind === 'remote' && g.where !== 'remote') || (kind === 'onsite' && g.where === 'remote') || (kind === 'cash' && g.payment !== 'cash')) {
    const k = kind === 'any' ? 'onsite' : kind;
    g = gigById('d-' + k);
    if (!g) { g = DEMO_BASE[k](); DATA.partnerGigs.push(g); }
    if (!statuses.includes(g.status)) g.status = status;
    STATE.ui.gigView = g.id;
  }
  return fillGig(g);
}
const firstName = r => r.name.split(' ')[0];
function logEv(g, text) { g.events.push([stamp(), text]); }
function rookieCard(g, opts = {}) {
  const r = rookie(g.rookie); if (!r) return '';
  return `<div class="card row" style="gap:12px">${avatar(r, 48)}<span class="col" style="flex:1;min-width:0"><b>${esc(r.name)}</b><span class="small body">★ ${r.rating} · ${r.gigs} gigs · ${esc(r.badges[r.badges.length - 1])}</span></span>
    <button class="ib" data-go="chat" data-chat="${r.id}" aria-label="Chat with ${esc(firstName(r))}">${icon('chat')}</button>${opts.noCall || g.where === 'remote' ? '' : `<button class="ib" data-sheet="sheet-call" data-arg="call|${r.id}" aria-label="Call ${esc(firstName(r))}">${icon('call')}</button>`}</div>`;
}
/* Prototype-only control: stands in for what the other side (the Rookie, an admin, or time passing) does */
const demoBox = (label, btns) => `<div class="demo" role="group" aria-label="Prototype control"><span class="small">${icon('science', '', 'font-size:16px;vertical-align:-3px')} Prototype control · ${esc(label)}</span><div class="row" style="gap:8px;flex-wrap:wrap">${btns}</div></div>`;
const demoBtn = (act, arg, text) => `<button class="btn sec sm" style="width:auto" data-act="${act}" data-arg="${esc(arg || '')}">${text}</button>`;

/* ---------- S5 Gig detail ---------- */
function stepsFor(g) {
  const on = g.where !== 'remote';
  const s = on ? [['posted', 'Booked'], ['accepted', 'Assigned'], ['en_route', 'On the way'], ['in_progress', 'Working'], ['completed', 'Done']]
    : [['posted', 'Booked'], ['accepted', 'Assigned'], ['in_progress', 'Working'], ['submitted', 'Delivered'], ['completed', 'Done']];
  const order = on ? ['posted', 'accepted', 'en_route', 'in_progress', 'submitted', 'cash_pending', 'completed'] : ['posted', 'accepted', 'in_progress', 'submitted', 'completed'];
  const map = { submitted: on ? 'in_progress' : 'submitted', cash_pending: 'in_progress', disputed: 'completed' };
  const cur = order.indexOf(map[g.status] || g.status);
  return `<ol class="gsteps" aria-label="Gig progress">${s.map(([k, l]) => { const i = order.indexOf(k); return `<li class="${i < cur || g.status === 'completed' ? 'done' : i === cur ? 'now' : ''}"><span></span>${l}</li>`; }).join('')}</ol>`;
}
function nextAction(g) {
  const r = rookie(g.rookie); const n = r ? firstName(r) : '';
  switch (g.status) {
    case 'posted': return `<button class="btn" data-go="p-waiting" data-gig="${g.id}">${g.match === 'choose' ? 'See applicants' : 'See status'}</button>`;
    case 'accepted': return g.where === 'remote' ? `<button class="btn" data-go="chat" data-chat="${g.rookie}">${icon('chat')}Send files and details to ${esc(n)}</button>` : `<button class="btn sec" data-go="chat" data-chat="${g.rookie}">${icon('chat')}Message ${esc(n)}</button>`;
    case 'en_route': return `<button class="btn" data-go="p-track" data-gig="${g.id}">${icon('near_me')}Track ${esc(n)}</button>`;
    case 'in_progress': return g.where === 'remote' ? `<button class="btn sec" data-go="chat" data-chat="${g.rookie}">${icon('chat')}Message ${esc(n)}</button>` : `<button class="btn" data-go="p-working" data-gig="${g.id}">See work in progress</button>`;
    case 'submitted': return g.where === 'remote' ? `<button class="btn" data-go="p-delivery" data-gig="${g.id}">Review delivery</button>` : `<button class="btn" data-go="p-done" data-gig="${g.id}">Confirm the work is done</button>`;
    case 'cash_pending': return `<button class="btn" data-go="p-cash" data-gig="${g.id}">Confirm cash payment</button>`;
    case 'completed': return `${g.rated ? '' : `<button class="btn" data-go="p-rate" data-gig="${g.id}">Rate ${esc(n)}</button>`}<button class="btn ${g.rated ? '' : 'sec'}" data-go="p-receipt" data-gig="${g.id}">${icon('receipt_long')}Receipt</button>`;
    case 'disputed': return `<button class="btn" data-go="p-dispute" data-gig="${g.id}">Dispute status</button>`;
    default: return `<button class="btn" data-tab="p-home">Post again</button>`;
  }
}
screen('p-gig', {
  title: 'Gig', group: 'Partner · After booking', phase: 2, ref: 'S5',
  render() {
    let g = gigById(STATE.ui.gigView); if (!g) { g = gigById('g-fans'); STATE.ui.gigView = g.id; } fillGig(g);
    const c = cat(g.cat); const st = STATUS_LABEL[g.status] || ['', 't-sand']; const L = STATE.location; const r = rookie(g.rookie);
    const canCancel = ['posted', 'accepted', 'en_route'].includes(g.status);
    const inWindow = g.status === 'completed' && !g.disputeClosed;
    const items = g.items.map(x => ({ t: task(x.taskId), q: x.qty })).filter(x => x.t);
    return {
      top: topBar('', canCancel ? `<button class="ib" data-sheet="sheet-cancelgig" aria-label="Cancel gig">${icon('more_horiz')}</button>` : `<button class="ib" data-sheet="sheet-help-gig" aria-label="Get help">${icon('help')}</button>`),
      body: `<span class="tag ${st[1]}" style="height:28px;font-size:13px">${esc(st[0])}</span>
        <h2 class="h-d" style="font-size:24px;margin:8px 0 2px;line-height:1.2">${esc(g.title)}</h2>
        <span class="small body">${esc(c.name)} · ${g.where === 'remote' ? 'Remote' : 'At your place'} · ${g.match === 'instant' ? 'Instant' : 'You chose'}</span>
        ${stepsFor(g)}
        ${r ? rookieCard(g) : ''}
        ${g.status === 'accepted' && g.where !== 'remote' ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:10px">${icon('schedule')}<span>${esc(firstName(r))} taps "On my way" up to 3 h before the slot. You'll see them on a map, then share your start code at the door.</span></div>` : ''}
        ${g.status === 'cancelled' || g.status === 'expired' ? `<div class="notice" style="background:var(--sand);color:var(--ink);margin-top:10px">${icon('undo')}<span>${g.status === 'expired' ? 'No Rookie took this gig in time. ' : ''}${rs(g.refund != null ? g.refund : g.paid || 0)} refund started to your payment method (5–7 working days).</span></div>` : ''}
        <div class="card" style="margin-top:10px">
          <div class="kv"><span class="body">${g.where === 'remote' ? 'Deadline' : 'When'}</span><b>${esc(g.when)}</b></div>
          ${g.where === 'remote' ? '' : `<div class="kv"><span class="body">Where</span><b style="text-align:right">${esc(L.label)} · ${esc(g.area || L.area)}</b></div>`}
          <div class="kv"><span class="body">${g.payment === 'cash' ? 'Pay in cash' : 'Amount held'}</span><b>${rs(g.amount)}</b></div>
          ${items.length ? `<div class="divider"></div>${items.map(x => `<div class="kv"><span class="body">${esc(x.t.name)}${x.q > 1 ? ' × ' + x.q : ''}</span><span>${rs(x.t.price * x.q)}</span></div>`).join('')}` : ''}</div>
        ${g.where === 'remote' ? '' : `<div class="maps" style="height:110px;margin-top:10px"><span class="road" style="top:44px"></span><span class="road v" style="left:200px"></span>${icon('location_on', 'fill', 'font-size:36px;color:var(--danger);position:relative;top:-6px')}</div>`}
        ${g.desc ? `<div class="sec-h"><h2>Details</h2></div><p class="body" style="margin:0;line-height:1.55">${esc(g.desc)}</p>` : ''}
        ${(g.photos && g.photos.length) || g.photoCount ? `<div class="row" style="gap:8px;margin-top:10px">${(g.photos && g.photos.length ? g.photos : Array.from({ length: g.photoCount }, (_, i) => ({ cat: g.cat, name: 'IMG_09' + (21 + i) + '.jpg' }))).map(x => `<span style="width:72px;flex:none">${photoImg(x, 72)}</span>`).join('')}</div>` : ''}
        <div class="sec-h"><h2>Timeline</h2></div>
        <ol class="tl">${g.events.map(([t, e], i) => `<li class="${i === g.events.length - 1 ? 'now' : 'done'}"><span class="col"><span>${esc(e)}</span><span class="small muted" style="font-weight:600">${esc(t)}</span></span></li>`).join('')}</ol>
        ${inWindow ? `<button class="link" data-go="p-dispute" data-gig="${g.id}" style="margin-top:4px">${icon('report')}Something wrong? Raise a dispute within ${setting('disputeWindowH')} h</button>` : ''}
        ${g.status === 'accepted' && g.where !== 'remote' ? demoBox('the Rookie', demoBtn('simEnroute', g.id, `${esc(firstName(r))} taps "On my way"`)) : ''}
        ${g.status === 'accepted' && g.where === 'remote' ? demoBox('the Rookie', demoBtn('simStartRemote', g.id, `${esc(firstName(r))} starts work`)) : ''}
        ${g.status === 'in_progress' && g.where === 'remote' ? demoBox('the Rookie', demoBtn('simDeliver', g.id, `${esc(firstName(r))} delivers the work`)) : ''}`,
      bar: nextAction(g)
    };
  },
  spec: {
    lead: 'S5, the shared gig shell: the status bar shows where the gig is, and the actions change with the status and the role (gig-rules §2).',
    data: ['Gig row: status, slot, amount, address (map for on-site), description, photos', 'Other party\'s card: public profile fields only', 'Timeline: status changes and payments, with IST times', `Dispute window: settings <code>dispute_window_hours</code> (sample ${setting('disputeWindowH')} h)`],
    behaviour: ['Main action by status: posted → Finding a Rookie; en route → Track; in progress → Working; submitted → Confirm done (on-site) or Review delivery (remote); cash pending → Cash confirmation; completed → Rate and Receipt; disputed → Dispute status', 'Chat and Call on the Rookie card (masked)', '⋯ → cancel sheet while cancelling is allowed; ? → help sheet after that', 'Raise a dispute link while inside the window'],
    fixture: ['Prototype controls (dashed boxes) stand in for the Rookie\'s actions; they are not part of the app', 'Times advance from 9:41 am as you use the prototype'],
    validation: ['Cancel shows the refund for the current case before confirming'],
    edge: ['Rookie cancels > 12 h before → gig goes back to Finding a Rookie, no charge', 'Rookie no-show 30 min after the slot → "Mark no-show" (full refund, Rookie strike)', 'Expired or cancelled → refund line and Post again']
  }
});
ACT.simEnroute = id => { const g = gigById(id); g.status = 'en_route'; g.etaAt = Date.now() + 12 * 60000; logEv(g, `${firstName(rookie(g.rookie))} is on the way`); toast(`${firstName(rookie(g.rookie))} is on the way`, 'near_me'); go('p-track'); };
ACT.simStartRemote = id => { const g = gigById(id); g.status = 'in_progress'; logEv(g, `${firstName(rookie(g.rookie))} started work`); render(false); };
ACT.simDeliver = id => { const g = gigById(id); g.status = 'submitted'; g.deliveredH = 0; g.delivery = g.delivery || { note: 'First version is ready. Have a look and tell me what to change.', files: [['concepts-v' + (g.revisions + 1) + '.pdf', '2.4 MB']] }; logEv(g, `${firstName(rookie(g.rookie))} delivered the work`); toast('Work delivered', 'inventory_2'); go('p-delivery'); };
sheetDef('sheet-help-gig', {
  render() {
    return {
      title: 'Help with this gig',
      body: `<div class="col" style="gap:8px">${[['report', 'Raise a dispute', 'data-go="p-dispute"'], ['support_agent', 'Chat with support', 'data-go="help"'], ['receipt_long', 'Receipt', 'data-go="p-receipt"']].map(([i, l, a]) => `<button class="list-btn" ${a}>${icon(i, '', 'color:var(--accent-text)')}<span style="flex:1"><b>${l}</b></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`).join('')}</div>`
    };
  }
});

/* ---------- P9 Track Rookie ---------- */
screen('p-track', {
  title: 'On the way', group: 'Partner · After booking', phase: 4, ref: 'P9',
  enter() { const g = gigFor(['en_route'], 'onsite', 'en_route'); if (!g.etaAt) g.etaAt = Date.now() + 12 * 60000; },
  render() {
    const g = gigFor(['en_route'], 'onsite', 'en_route'); const r = rookie(g.rookie);
    const mins = Math.max(1, Math.round((g.etaAt - Date.now()) / 60000)); const arrived = !!g.arrived;
    return {
      top: topBar(arrived ? `${firstName(r)} is here` : `${firstName(r)} is on the way`),
      body: `<div class="maps track" role="img" aria-label="Map: ${esc(firstName(r))} ${arrived ? 'has arrived' : mins + ' minutes away'}">
          <span class="road" style="top:70px"></span><span class="road" style="top:200px"></span><span class="road v" style="left:90px"></span><span class="road v" style="left:270px"></span>
          <svg class="route" viewBox="0 0 358 300" aria-hidden="true"><path d="M96 290 L96 206 L276 206 L276 76" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/></svg>
          <span class="rk-dot ${arrived ? 'here' : ''}">${esc(r.ini)}</span>${icon('home', 'fill', 'position:absolute;left:262px;top:52px;font-size:30px;color:var(--ink)')}</div>
        <div class="card row" style="margin-top:12px;justify-content:space-between"><span class="col"><b class="h-d" style="font-size:26px">${arrived ? 'Arrived' : mins + ' min'}</b><span class="small body">${arrived ? 'Waiting at your gate' : `${(mins * 0.3).toFixed(1)} km away · arrives about ${hhmm(new Date(clockNow().getTime() + mins * 60000))}`}</span></span><span class="tag t-acc">${icon('near_me', '', 'font-size:14px')}Live</span></div>
        <div style="margin-top:10px">${rookieCard(g)}</div>
        <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:10px">${icon('pin')}<span>Your start code is ready. Share it only when ${esc(firstName(r))} is at your door.</span></div>
        ${demoBox('the Rookie', demoBtn('simArrive', g.id, `${esc(firstName(r))} arrives`))}`,
      bar: `<button class="btn" data-go="p-start" data-gig="${g.id}">${icon('pin')}Show start code</button><button class="btn sec" data-sheet="sheet-call" data-arg="call|${r.id}">${icon('call')}Call ${esc(firstName(r))}</button>`
    };
  },
  spec: {
    lead: 'P9 while the Rookie is en route: live location on a map, ETA, and a masked call or chat.',
    data: ['Rookie location: Supabase Realtime channel updated every 10 s while <code>en_route</code> (only during the trip)', 'ETA and distance: Google or Ola Maps directions API', 'Status <code>en_route</code> set when the Rookie taps On my way (within 3 h of the slot)'],
    behaviour: ['Show start code → Start code screen', 'Call → masked call sheet (Exotel); chat icon → Chat', 'Rookie card shows rating and verified badge'],
    fixture: ['Map, route and moving pin are drawn; ETA counts down from 12 min of prototype time', 'Prototype control: Rookie arrives'],
    validation: ['None'],
    edge: ['Location stale for over 2 min → "Last seen 2 min ago" and the ETA greys out', 'Rookie not at the gate 30 min after the slot → Mark no-show', 'Partner cancels now → cancel fee applies (Rookie already on the way)']
  }
});
ACT.simArrive = id => { const g = gigById(id); g.arrived = true; logEv(g, `${firstName(rookie(g.rookie))} arrived`); toast(`${firstName(rookie(g.rookie))} has arrived`, 'where_to_vote'); go('p-start'); };

/* ---------- P10 Start code ---------- */
screen('p-start', {
  title: 'Start code', group: 'Partner · After booking', phase: 2, ref: 'P10',
  render() {
    const g = gigFor(['en_route'], 'onsite', 'en_route'); const r = rookie(g.rookie);
    return {
      body: `<div class="col" style="align-items:center;text-align:center;gap:8px;padding-top:12px">${avatar(r, 72)}<b class="h-d" style="font-size:22px">${g.arrived ? `${esc(firstName(r))} is at your door` : `When ${esc(firstName(r))} arrives`}</b><span class="body">Tell ${esc(firstName(r))} this code. Work and payment start only after they enter it.</span></div>
        <div class="bigcode" aria-label="Start code ${g.startCode.split('').join(' ')}">${g.startCode.split('').map(d => `<span>${d}</span>`).join('')}</div>
        <ul class="ticks">${['Only share it in person, never on a call', 'Fetchd will never ask you for this code', `The Rookie has ${setting('otpAttempts')} tries; then support unlocks it`].map(x => `<li>${icon('shield', '', 'color:var(--success);font-size:20px')}${x}</li>`).join('')}</ul>
        ${demoBox('the Rookie', demoBtn('simStartCode', g.id, `${esc(firstName(r))} enters ${g.startCode}`))}`,
      bar: `<button class="btn sec" data-sheet="sheet-call" data-arg="call|${r.id}">${icon('call')}Call ${esc(firstName(r))}</button>`
    };
  },
  spec: {
    lead: 'P10: the 4-digit start code the Partner reads out at the door. Entering it moves the gig to in progress.',
    data: ['Start OTP: generated per gig, stored hashed; shown to the Partner only', 'Attempts: <code>otp_attempts</code>, max 5 then Admin unlock (gig-rules §2)'],
    behaviour: ['Call → masked call sheet', 'When the Rookie enters the right code → Working screen opens by itself'],
    fixture: ['Start code is random per gig (the sample gig uses 4821)', 'Prototype control: the Rookie enters the code'],
    validation: ['Code is 4 digits'],
    edge: ['5 wrong tries → locked; Partner sees "Ask support to unlock"', 'Partner absent: Rookie waits 15 min at the address and calls twice → visit fee paid to the Rookie, rest refunded']
  }
});
ACT.simStartCode = id => { const g = gigById(id); g.status = 'in_progress'; g.startedAt = Date.now(); logEv(g, 'Start code accepted · work started'); toast('Work started', 'play_circle'); go('p-working'); };

/* ---------- P11–P13 Working ---------- */
const elapsedMin = g => Math.floor((Date.now() - (g.startedAt || Date.now())) / 60000 * 30);   // prototype time runs 30× faster here
let workTick = null;
screen('p-working', {
  title: 'Work in progress', group: 'Partner · After booking', phase: 2, ref: 'P11–P13',
  enter() { const g = gigFor(['in_progress'], 'onsite', 'in_progress'); if (!g.startedAt) g.startedAt = Date.now() - 60000; clearInterval(workTick); workTick = setInterval(() => { if (NAV.cur !== 'p-working') { clearInterval(workTick); return; } if (!document.activeElement || !document.activeElement.matches('input,textarea')) { const e = $('#work-clock'); if (e) e.textContent = clockText(gigById(STATE.ui.gigView)); } }, 1000); },
  render() {
    const g = gigFor(['in_progress'], 'onsite', 'in_progress'); const r = rookie(g.rookie);
    const hourly = g.items.some(x => task(x.taskId) && task(x.taskId).type === 'hourly'); const inspect = g.items.some(x => task(x.taskId) && task(x.taskId).type === 'inspect');
    const reqs = [...g.materials.map(m => ({ k: 'material', ...m })), ...(g.quote ? [{ k: 'quote', ...g.quote }] : []), ...(g.extra ? [{ k: 'extra', ...g.extra }] : [])];
    const open = reqs.filter(x => x.status === 'pending');
    return {
      body: `<div class="card row" style="gap:12px">${icon('construction', '', 'font-size:32px;color:var(--accent-text)')}<span class="col" style="flex:1"><b>${esc(firstName(r))} is working</b><span class="small body">Started ${esc(g.events.find(e => /started/.test(e[1])) ? g.events.find(e => /started/.test(e[1]))[0].split(', ')[1] : hhmm(clockNow()))} · ${esc(g.title)}</span></span>${hourly ? `<span class="col" style="align-items:flex-end"><b class="money" id="work-clock" style="font-size:20px">${clockText(g)}</b><span class="small muted">timer</span></span>` : ''}</div>
        ${open.length ? `<div class="sec-h"><h2>Needs your answer</h2><span class="tag t-warn">${open.length}</span></div>` : ''}
        <div class="col" style="gap:8px">${reqs.map(x => reqRow(g, x)).join('')}</div>
        ${!reqs.length ? `<div class="empty" style="padding:24px 8px">${icon('task_alt', '', 'font-size:40px;color:var(--muted)')}<span class="body">If ${esc(firstName(r))} needs to buy parts, send a quote${hourly ? ' or needs more time' : ''}, you'll be asked here first. Nothing is charged without your OK.</span></div>` : ''}
        <div style="margin-top:12px">${rookieCard(g)}</div>
        <button class="sos" data-sheet="sheet-sos" aria-label="SOS: get help now">${icon('e911_emergency', 'fill')}SOS</button>
        ${demoBox('the Rookie', [demoBtn('simMaterial', g.id, 'Asks for material'), inspect && !g.quote ? demoBtn('simQuote', g.id, 'Sends a quote') : '', hourly && !g.extra ? demoBtn('simExtra', g.id, 'Asks for 30 min more') : '', demoBtn('simRequestDone', g.id, 'Requests completion')].join(''))}`,
      bar: `<button class="btn" data-go="p-done" data-gig="${g.id}" ${open.length ? 'aria-disabled="true"' : ''} data-why="Answer the open request first">Work is done? Give the completion code</button>`
    };
  },
  spec: {
    lead: 'P11–P13 while the gig is in progress. Material costs, a quote (inspect and quote) or extra time (hourly) arrive as requests the Partner approves and pays, or declines.',
    data: ['Requests: <code>material_requests</code>, <code>quotes</code>, <code>extra_time_requests</code> (each its own payment, gig-rules §6)', 'Hourly timer: started by the start code, rounded up to 15 min, minimum 1 h', 'Materials go 100% to the Rookie, no commission'],
    behaviour: ['Request row → its sheet: Approve and pay / Decline (material, quote, extra time)', 'SOS → SOS sheet', 'Give the completion code → Completion screen; disabled while a request is open', 'Chat and call on the Rookie card'],
    fixture: ['Prototype controls create each kind of request; the timer runs 30× faster than real time', 'Payments inside the sheets are simulated UPI'],
    validation: ['Completion is blocked while a material request is open (gig-rules §2)', 'Decline needs a reason for quotes'],
    edge: ['Quote declined → gig completes with the visit fee only', 'Extra time declined → Rookie wraps up within the paid time', 'Bill photo for approved material arrives later and is attached to the receipt']
  }
});
function clockText(g) { if (!g) return ''; const m = elapsedMin(g); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
function reqRow(g, x) {
  const T = { material: ['inventory_2', 'Material', `${x.item} · ${rs(x.amount)}`], quote: ['request_quote', 'Quote', `${rs(x.amount)} total · you pay ${rs(Math.max(0, x.amount - g.amount))} more`], extra: ['more_time', 'Extra time', `${x.mins} min · ${rs(x.amount)}`] }[x.k];
  const st = { pending: ['Waiting for you', 't-warn'], approved: ['Approved and paid', 't-ok'], declined: ['Declined', 't-sand'] }[x.status];
  return `<button class="list-btn" ${x.status === 'pending' ? `data-sheet="sheet-${x.k}" data-arg="${x.id || ''}"` : 'data-act="noop"'}>${icon(T[0], '', 'color:var(--accent-text)')}<span class="col" style="flex:1;min-width:0"><b>${T[1]}</b><span class="small body">${esc(T[2])}</span></span><span class="tag ${st[1]}">${st[0]}</span></button>`;
}
ACT.simMaterial = id => { const g = gigById(id); const items = [['Copper wire 1.5 sq mm, 20 m', 640], ['Ceiling rose and 2 connectors', 180], ['Fan capacitor 2.5 µF', 120]]; const it = items[g.materials.length % 3]; g.materials.push({ id: 'm' + Date.now() % 10000, item: it[0], amount: it[1], status: 'pending' }); toast('New material request', 'inventory_2'); render(false); };
ACT.simQuote = id => { const g = gigById(id); g.quote = { amount: 1450, desc: 'Replace the burnt MCB and rewire the kitchen socket line. Parts included.', status: 'pending' }; toast('Quote received', 'request_quote'); render(false); };
ACT.simExtra = id => { const g = gigById(id); const t = g.items.map(x => task(x.taskId)).find(t => t.type === 'hourly'); g.extra = { mins: 30, amount: Math.round(t.price / 2), status: 'pending' }; toast('Extra time requested', 'more_time'); render(false); };
ACT.simRequestDone = id => { const g = gigById(id); if (g.materials.some(m => m.status === 'pending')) { toast('The Rookie can\'t finish while a material request is open', 'info'); return; } g.status = 'submitted'; g.completionRequested = true; logEv(g, `${firstName(rookie(g.rookie))} asked you to confirm the work is done`); toast('Completion requested', 'task_alt'); go('p-done'); };
function payInSheet(label, fn) { STATE.ui.sheetBusy = true; render(false); setTimeout(() => { STATE.ui.sheetBusy = false; fn(); STATE.ui.sheet = null; toast(label, 'check_circle'); }, 900); }
const busyBody = t => `<div class="empty" style="padding:40px 10px">${icon('progress_activity', 'spin', 'font-size:44px;color:var(--accent-text)')}<b>${t}</b></div>`;
sheetDef('sheet-material', {
  render(id) {
    const g = gigById(STATE.ui.gigView); const m = g.materials.find(x => x.id === id); if (!m) return { title: 'Material', body: '' };
    if (STATE.ui.sheetBusy) return { title: 'Material request', body: busyBody('Paying ' + rs(m.amount) + ' by UPI…') };
    return {
      title: 'Material request',
      body: `<div class="row" style="gap:12px">${art(g.cat, 88, 'width:88px;flex:none')}<span class="col"><b style="font-size:17px">${esc(m.item)}</b><span class="money" style="font-size:22px">${rs(m.amount)}</span><span class="small body">From Sri Murugan Electricals, Velachery</span></span></div>
        <ul class="ticks" style="margin-top:14px">${['Paid separately, goes fully to the Rookie', 'The bill photo is added to your receipt', 'Decline and the Rookie works with what they have'].map(x => `<li>${icon('check_circle', 'fill', 'color:var(--success);font-size:20px')}${x}</li>`).join('')}</ul>`,
      bar: `<button class="btn" data-act="matOk" data-arg="${m.id}">Approve and pay ${rs(m.amount)}</button><button class="btn sec" data-act="matNo" data-arg="${m.id}">Decline</button>`
    };
  }
});
ACT.matOk = id => { const g = gigById(STATE.ui.gigView); const m = g.materials.find(x => x.id === id); payInSheet(`Paid ${rs(m.amount)} for material`, () => { m.status = 'approved'; logEv(g, `Material approved · ${rs(m.amount)} paid`); }); };
ACT.matNo = id => { const g = gigById(STATE.ui.gigView); g.materials.find(x => x.id === id).status = 'declined'; logEv(g, 'Material request declined'); STATE.ui.sheet = null; toast('Declined', 'block'); };
sheetDef('sheet-quote', {
  render() {
    const g = gigById(STATE.ui.gigView); const q = g.quote; if (!q) return { title: 'Quote', body: '' };
    if (STATE.ui.sheetBusy) return { title: 'Quote', body: busyBody(`Paying ${rs(q.amount - g.amount)} by UPI…`) };
    const why = STATE.ui.quoteWhy || '';
    return {
      title: `Quote from ${firstName(rookie(g.rookie))}`,
      body: `<div class="card"><div class="kv"><span class="body">Quote</span><b>${rs(q.amount)}</b></div><div class="kv"><span class="body">Visit fee already paid</span><b>−${rs(g.amount)}</b></div><div class="divider"></div><div class="kv" style="font-size:16px"><b>You pay now</b><b class="money" style="font-size:20px">${rs(q.amount - g.amount)}</b></div></div>
        <p class="body" style="line-height:1.5">${esc(q.desc)}</p><div class="row" style="gap:8px">${[1, 2].map(i => `<span style="width:88px">${photoImg({ cat: g.cat, name: 'fault-' + i + '.jpg' }, 72)}</span>`).join('')}</div>
        <div class="field" style="margin-top:14px"><label for="q-why">If you decline, tell ${esc(firstName(rookie(g.rookie)))} why</label><input class="input" id="q-why" value="${esc(why)}" data-model="ui.quoteWhy" placeholder="Too expensive, will think about it"></div>`,
      bar: `<button class="btn" data-act="quoteOk">Accept and pay ${rs(q.amount - g.amount)}</button><button class="btn sec" data-act="quoteNo" ${why.trim().length < 3 ? 'aria-disabled="true"' : ''} data-why="Add a short reason to decline">Decline · pay only the visit fee</button>`
    };
  }
});
ACT.quoteOk = () => { const g = gigById(STATE.ui.gigView); payInSheet('Quote accepted', () => { g.quote.status = 'approved'; logEv(g, `Quote accepted · ${rs(g.quote.amount - g.amount)} paid`); g.amount = g.quote.amount; }); };
ACT.quoteNo = () => { const g = gigById(STATE.ui.gigView); g.quote.status = 'declined'; logEv(g, 'Quote declined · visit fee only'); STATE.ui.sheet = null; STATE.ui.quoteWhy = ''; toast('Quote declined', 'block'); };
sheetDef('sheet-extra', {
  render() {
    const g = gigById(STATE.ui.gigView); const x = g.extra; if (!x) return { title: 'Extra time', body: '' };
    if (STATE.ui.sheetBusy) return { title: 'Extra time', body: busyBody(`Paying ${rs(x.amount)} by UPI…`) };
    return {
      title: 'Extra time',
      body: `<p class="body" style="margin-top:0;line-height:1.5">${esc(firstName(rookie(g.rookie)))} needs about <b>${x.mins} more minutes</b> to finish. You've used ${clockText(g)} of the time you paid for.</p>
        <div class="card"><div class="kv" style="font-size:16px"><b>Extra ${x.mins} min</b><b class="money" style="font-size:20px">${rs(x.amount)}</b></div><span class="hint">Billed in 15-minute steps. Unused time is refunded at the end.</span></div>`,
      bar: `<button class="btn" data-act="extraOk">Approve and pay ${rs(x.amount)}</button><button class="btn sec" data-act="extraNo">Decline</button>`
    };
  }
});
ACT.extraOk = () => { const g = gigById(STATE.ui.gigView); payInSheet('Extra time approved', () => { g.extra.status = 'approved'; g.amount += g.extra.amount; logEv(g, `Extra ${g.extra.mins} min approved · ${rs(g.extra.amount)} paid`); }); };
ACT.extraNo = () => { const g = gigById(STATE.ui.gigView); g.extra.status = 'declined'; logEv(g, 'Extra time declined'); STATE.ui.sheet = null; toast('Declined', 'block'); };

/* ---------- P15 Completion ---------- */
screen('p-done', {
  title: 'Finish the gig', group: 'Partner · After booking', phase: 2, ref: 'P15',
  render() {
    const g = gigFor(['in_progress', 'submitted'], 'onsite', 'submitted'); const r = rookie(g.rookie);
    const open = g.materials.some(m => m.status === 'pending');
    const total = g.amount + g.materials.filter(m => m.status === 'approved').reduce((s, m) => s + m.amount, 0);
    return {
      body: `<div class="col" style="align-items:center;text-align:center;gap:8px;padding-top:8px">${icon('task_alt', '', 'font-size:56px;color:var(--success)')}<b class="h-d" style="font-size:22px">${g.completionRequested ? `${esc(firstName(r))} says the work is done` : 'Happy with the work?'}</b><span class="body">Check the work first. Then give ${esc(firstName(r))} this code, or tap Confirm done.</span></div>
        <div class="bigcode" aria-label="Completion code ${g.doneCode.split('').join(' ')}">${g.doneCode.split('').map(d => `<span>${d}</span>`).join('')}</div>
        <div class="card"><div class="kv"><span class="body">${g.payment === 'cash' ? 'Pay in cash now' : 'Released to ' + esc(firstName(r))}</span><b>${rs(total)}</b></div><span class="hint">${g.payment === 'cash' ? 'Hand over the cash after you confirm. You both confirm the amount.' : `Released when you confirm. If you don't respond, it completes automatically ${setting('autoApproveOnsiteH')} h after the request.`}</span></div>
        ${open ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:10px">${icon('inventory_2')}<span>A material request is waiting for your answer.</span></div>` : ''}
        ${demoBox('the Rookie', demoBtn('confirmDone', 'code', `${esc(firstName(r))} enters ${g.doneCode}`))}`,
      bar: `<button class="btn" data-act="confirmDone" ${open ? 'aria-disabled="true"' : ''} data-why="Answer the material request first">Confirm done</button><button class="btn sec" data-go="p-dispute" data-gig="${g.id}">Something's not right</button>`
    };
  },
  spec: {
    lead: 'P15: the completion code, or a one-tap Confirm done when the Rookie has requested completion.',
    data: ['Completion OTP (4 digits) shown to the Partner', 'Total: gig amount + approved extras + approved materials', `Auto-complete: <code>auto_approve_onsite_hours</code> after the request (sample ${setting('autoApproveOnsiteH')} h)`],
    behaviour: ['Confirm done (or the Rookie entering the code): [cash gig] → Cash confirmation; [online] → completed, money released, Rate', 'Something\'s not right → Raise a dispute'],
    fixture: ['Prototype control: the Rookie enters the code'],
    validation: ['Blocked while a material request is open'],
    edge: ['No answer for 24 h → completes automatically', 'Dispute after completion is still possible for 48 h']
  }
});
ACT.confirmDone = how => {
  const g = gigById(STATE.ui.gigView); const r = rookie(g.rookie);
  if (g.materials.some(m => m.status === 'pending')) { toast('Answer the material request first', 'info'); return; }
  if (g.payment === 'cash') { g.status = 'cash_pending'; logEv(g, how === 'code' ? 'Completion code entered' : 'You confirmed the work is done'); go('p-cash'); return; }   // guard: cash gig
  g.status = 'completed'; g.completedAt = Date.now(); logEv(g, `Completed · ${rs(g.amount)} released to ${firstName(r)}`); toast('Gig completed', 'celebration'); go('p-rate');
};

/* ---------- P14 Review delivery (remote) ---------- */
screen('p-delivery', {
  title: 'Review delivery', group: 'Partner · After booking', phase: 2, ref: 'P14',
  render() {
    const g = gigFor(['submitted'], 'remote', 'submitted'); const r = rookie(g.rookie); const d = g.delivery || { note: '', files: [] };
    const left = setting('maxRevisions') - g.revisions; const h = setting('autoApproveRemoteH') - (g.deliveredH || 0);
    return {
      body: `<div class="row" style="gap:10px">${avatar(r, 44)}<span class="col"><b>${esc(r.name)} delivered</b><span class="small body">${g.revisions ? `Round ${g.revisions + 1} · ` : ''}auto-approves in ${h} h if you don't respond</span></span></div>
        <div class="card" style="margin-top:12px"><p class="body" style="margin:0;line-height:1.55">"${esc(d.note)}"</p></div>
        <div class="sec-h"><h2>Files</h2></div>
        <div class="col" style="gap:8px">${d.files.map(([n, sz]) => `<button class="list-btn" data-act="openFile" data-arg="${esc(n)}">${icon(/link/.test(n) ? 'link' : /pdf/.test(n) ? 'picture_as_pdf' : 'image', '', 'color:var(--accent-text)')}<span class="col" style="flex:1;min-width:0"><b>${esc(n)}</b><span class="small body">${esc(sz)}</span></span>${icon(/link/.test(n) ? 'open_in_new' : 'download', '', 'color:var(--muted)')}</button>`).join('')}</div>
        ${d.files.some(f => /png/.test(f[0])) ? `<div class="mock-site" aria-label="Preview of the delivered home page"><div class="ms-bar"><span></span><span></span><span></span></div><div class="ms-hero"><b>Lakshmi Textiles</b><span>Silk and cotton sarees · Mylapore since 1987</span><i>Shop on WhatsApp</i></div><div class="ms-grid">${['Kanchipuram silk', 'Chettinad cotton', 'Kurtis', 'Dhotis'].map(x => `<span>${x}</span>`).join('')}</div></div>` : ''}
        <div class="card row" style="margin-top:12px;justify-content:space-between"><span class="col"><b>Change rounds left</b><span class="small body">You can ask for changes ${setting('maxRevisions')} times</span></span><b class="money" style="font-size:22px">${left}</b></div>
        ${demoBox('time passing', demoBtn('simAutoApprove', g.id, `${setting('autoApproveRemoteH')} h pass with no answer`))}`,
      bar: `<button class="btn" data-act="approveDelivery">Approve · release ${rs(g.amount)}</button><div class="row" style="gap:8px"><button class="btn sec" data-sheet="sheet-changes" ${left <= 0 ? 'aria-disabled="true"' : ''} data-why="No change rounds left. Approve or raise a dispute.">Request changes</button><button class="btn sec" data-go="p-dispute" data-gig="${g.id}">Dispute</button></div>`
    };
  },
  spec: {
    lead: 'P14 for remote gigs: files and the Rookie\'s note, then Approve, Request changes (rounds left) or Dispute.',
    data: ['Deliverables: <code>gig-media</code> storage, listed per submission', `Rounds: <code>revision_count</code> against <code>max_revisions</code> (sample ${setting('maxRevisions')})`, `Auto-approve: <code>auto_approve_at</code> = delivery + ${setting('autoApproveRemoteH')} h`],
    behaviour: ['File row → opens or downloads it', 'Approve → completed, money released, Rate', 'Request changes → sheet with what to change (required) → back to in progress, rounds −1', 'Dispute → Raise a dispute'],
    fixture: ['Files and the website preview are illustrations', 'Prototype control: auto-approve'],
    validation: ['Request changes needs at least 15 characters', 'Disabled when no rounds are left'],
    edge: ['Deadline passes with no delivery → "Cancel with full refund" or "Extend"', 'Multi-day gig: approve per milestone; each releases its share']
  }
});
ACT.openFile = n => toast(/link/.test(n) ? 'Opening lakshmitextiles.fetchd.site' : `Downloading ${n}`, /link/.test(n) ? 'open_in_new' : 'download');
ACT.approveDelivery = () => { const g = gigById(STATE.ui.gigView); g.status = 'completed'; g.completedAt = Date.now(); logEv(g, `Approved · ${rs(g.amount)} released to ${firstName(rookie(g.rookie))}`); toast('Approved and released', 'celebration'); go('p-rate'); };
ACT.simAutoApprove = id => { const g = gigById(id); g.status = 'completed'; g.completedAt = Date.now(); logEv(g, `Auto-approved after ${setting('autoApproveRemoteH')} h · ${rs(g.amount)} released`); go('p-gig'); toast('Auto-approved', 'schedule'); };
sheetDef('sheet-changes', {
  render() {
    const g = gigById(STATE.ui.gigView); const t = STATE.ui.changeNote || ''; const left = setting('maxRevisions') - g.revisions;
    return {
      title: 'Request changes',
      body: `<p class="body" style="margin-top:0">This uses 1 of your ${left} remaining ${left === 1 ? 'round' : 'rounds'}. Be specific so it's done right the first time.</p>
        <div class="field"><label for="chg">What should change?</label><textarea class="input" id="chg" rows="4" maxlength="1000" data-model="ui.changeNote" placeholder="Make the logo on the home page bigger, and use maroon instead of red for the buttons.">${esc(t)}</textarea>
          <span class="row" style="justify-content:space-between">${t.length && t.trim().length < 15 ? `<span class="err">${icon('error')}${15 - t.trim().length} more characters</span>` : '<span class="hint">Shared with the Rookie in chat too</span>'}<span class="hint">${t.length}/1000</span></span></div>`,
      bar: `<button class="btn" data-act="sendChanges" ${t.trim().length < 15 ? 'aria-disabled="true"' : ''} data-why="Describe the changes in at least 15 characters">Send · ${left - 1} ${left - 1 === 1 ? 'round' : 'rounds'} left after this</button>`
    };
  }
});
ACT.sendChanges = () => { const g = gigById(STATE.ui.gigView); g.revisions += 1; g.status = 'in_progress'; logEv(g, `You asked for changes (round ${g.revisions})`); STATE.ui.changeNote = ''; go('p-gig'); toast('Changes requested', 'edit_note'); };

/* ---------- P16 Cash confirmation ---------- */
screen('p-cash', {
  title: 'Cash payment', group: 'Partner · After booking', phase: 3, ref: 'P16',
  render() {
    const g = gigFor(['cash_pending'], 'cash', 'cash_pending'); const r = rookie(g.rookie); const u = STATE.ui.cashP || (STATE.ui.cashP = { other: false, amt: '' });
    const amt = Number(u.amt); const bad = u.other && (!u.amt || amt <= 0 || amt > 100000);
    return {
      body: `<div class="col" style="align-items:center;text-align:center;gap:8px;padding-top:10px">${icon('payments', '', 'font-size:56px;color:var(--accent-text)')}<b class="h-d" style="font-size:22px">Pay ${esc(firstName(r))} in cash</b><span class="money" style="font-size:40px">${rs(g.amount)}</span><span class="body">Hand over the cash, then confirm. ${esc(firstName(r))} confirms on their side too.</span></div>
        <label class="check card" style="margin-top:16px"><input type="checkbox" data-model="ui.cashP.other" ${u.other ? 'checked' : ''}><span>I paid a different amount</span></label>
        ${u.other ? `<div class="field" style="margin-top:8px"><label for="cash-amt">Amount you paid</label><span class="money-in"><span>₹</span><input class="input" id="cash-amt" inputmode="numeric" style="padding-left:26px" value="${esc(u.amt)}" data-model="ui.cashP.amt" placeholder="${g.amount}" aria-invalid="${bad}"></span>${bad ? `<span class="err">${icon('error')}Enter the amount in rupees</span>` : '<span class="hint">If the amounts don\'t match, support reviews it</span>'}</div>` : ''}
        <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:10px">${icon('info')}<span>Cash isn't held by Fetchd. Only the ₹${setting('bookingFee')} booking fee was paid online.</span></div>`,
      bar: `<button class="btn" data-act="cashPaid" ${bad ? 'aria-disabled="true"' : ''} data-why="Enter the amount you paid">${u.other && u.amt ? `I paid ${rs(amt)} in cash` : `I paid ${rs(g.amount)} in cash`}</button>`
    };
  },
  spec: {
    lead: 'P16: both sides confirm the cash amount. A mismatch opens a dispute (gig-rules §6).',
    data: ['Partner and Rookie confirmations: <code>cash_confirmations</code>', 'Amount due: gig amount (plus approved extras)'],
    behaviour: ['I paid ₹X: [matches the Rookie\'s amount] → completed, commission debited from the Rookie\'s wallet, Rate; [different amount] → disputed, Dispute status'],
    fixture: ['The Rookie\'s side is assumed to have confirmed the full amount'],
    validation: ['A different amount must be a positive number of rupees'],
    edge: ['Rookie hasn\'t confirmed yet → gig waits in "Waiting for payment"', 'No confirmation from either side in 24 h → reminder, then support follows up']
  }
});
ACT.cashPaid = () => {
  const g = gigById(STATE.ui.gigView); const u = STATE.ui.cashP; const amt = u.other && u.amt ? Number(u.amt) : g.amount;
  STATE.ui.cashP = null;
  if (amt !== g.amount) { g.status = 'disputed'; g.dispute = { reason: 'Cash amount mismatch', desc: `You said you paid ${rs(amt)}; ${firstName(rookie(g.rookie))} confirmed ${rs(g.amount)}.`, at: stamp(), stage: 1 }; logEv(g, 'Cash amounts don\'t match · sent to support'); go('p-dispute'); toast('Sent to support to check', 'gavel'); return; }   // guard: mismatch
  g.status = 'completed'; g.completedAt = Date.now(); logEv(g, `Completed · ${rs(amt)} paid in cash`); toast('Cash confirmed', 'celebration'); go('p-rate');
};

/* ---------- S8 Rate ---------- */
const RATE_TAGS = { good: ['On time', 'Neat work', 'Polite', 'Brought the right tools', 'Explained clearly', 'Cleaned up after'], bad: ['Late', 'Left a mess', 'Work incomplete', 'Rude', 'Overcharged', 'Didn\'t follow the brief'] };
screen('p-rate', {
  title: 'Rate', group: 'Partner · After booking', phase: 2, ref: 'S8',
  render() {
    const g = gigFor(['completed'], 'any', 'completed'); const r = rookie(g.rookie); const u = STATE.ui.rate || (STATE.ui.rate = { stars: 0, tags: [], text: '' });
    const tags = u.stars >= 4 ? RATE_TAGS.good : u.stars ? RATE_TAGS.bad : [];
    return {
      top: topBar('', `<button class="link" data-act="skipRate">Skip</button>`),
      body: `<div class="col" style="align-items:center;text-align:center;gap:8px">${avatar(r, 80)}<b class="h-d" style="font-size:22px">How was ${esc(firstName(r))}?</b><span class="body">${esc(g.title)}</span></div>
        <div class="stars" role="radiogroup" aria-label="Stars">${[1, 2, 3, 4, 5].map(i => `<button role="radio" aria-checked="${u.stars === i}" aria-label="${i} star${i > 1 ? 's' : ''}" data-act="star" data-arg="${i}" class="${i <= u.stars ? 'on' : ''}">${icon('star', i <= u.stars ? 'fill' : '')}</button>`).join('')}</div>
        <p class="small muted" style="text-align:center;margin:0 0 10px">${['Tap a star', 'Poor', 'Not great', 'Okay', 'Good', 'Excellent'][u.stars]}</p>
        ${tags.length ? `<div class="chips" style="flex-wrap:wrap;justify-content:center;margin:0;padding:0">${tags.map(t => `<button class="chip" aria-pressed="${u.tags.includes(t)}" data-act="rateTag" data-arg="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
        <div class="field" style="margin-top:14px"><label for="rate-c">Comment <span class="muted" style="font-weight:600">(optional)</span></label><textarea class="input" id="rate-c" rows="3" maxlength="500" data-model="ui.rate.text" placeholder="What stood out?">${esc(u.text)}</textarea><span class="hint" style="text-align:right">${u.text.length}/500</span></div>
        <p class="hint" style="text-align:center">Ratings show once you both rate, or 7 days after the gig.</p>`,
      bar: `<button class="btn" data-act="sendRate" ${u.stars ? '' : 'aria-disabled="true"'} data-why="Tap a star to rate">Submit rating</button>`
    };
  },
  spec: {
    lead: 'S8: two-way ratings with stars, tags and an optional comment. Hidden until both rate or 7 days pass.',
    data: ['<code>ratings</code>: stars 1–5, tags, comment (max 500), <code>visible_at</code>', 'Tags switch between positive (4–5 stars) and negative (1–3)'],
    behaviour: ['Star → sets the rating and shows matching tags', 'Tag toggles', 'Submit → Receipt', 'Skip → Receipt (can rate later from the gig, for 7 days)'],
    fixture: ['Tag lists are fixtures'],
    validation: ['Stars required; comment ≤ 500 characters; contact details removed from comments'],
    edge: ['1–2 stars → a soft prompt to raise a dispute instead if money is at stake', 'Rookie rates the Partner the same way']
  }
});
ACT.star = n => { const u = STATE.ui.rate; const was = u.stars >= 4; u.stars = +n; if (was !== (u.stars >= 4)) u.tags = []; render(false); };
ACT.rateTag = t => { const u = STATE.ui.rate; u.tags = u.tags.includes(t) ? u.tags.filter(x => x !== t) : [...u.tags, t]; render(false); };
ACT.sendRate = () => { const g = gigById(STATE.ui.gigView); g.rated = STATE.ui.rate.stars; logEv(g, `You rated ${g.rated} ★`); STATE.ui.rate = null; toast('Thanks for rating', 'star'); go('p-receipt'); };
ACT.skipRate = () => { STATE.ui.rate = null; go('p-receipt'); };

/* ---------- P18 Receipt (with a real PDF download) ---------- */
function receiptData(g) {
  const lines = g.quote && g.quote.status === 'approved' ? [['Quote accepted on site (visit fee included)', g.quote.amount]]
    : g.items.map(x => { const t = task(x.taskId); return t ? [t.name + (x.qty > 1 ? ' x ' + x.qty : ''), t.price * x.qty] : null; }).filter(Boolean);
  const mats = (g.materials || []).filter(m => m.status === 'approved').map(m => ['Material: ' + m.item, m.amount]);
  const extra = g.extra && g.extra.status === 'approved' ? [['Extra time ' + g.extra.mins + ' min', g.extra.amount]] : [];
  const fee = g.paid != null ? Math.max(0, g.paid - (g.payment === 'cash' ? 0 : g.amount)) : setting('bookingFee');
  const sub = g.amount + mats.reduce((s, m) => s + m[1], 0);
  const taxable = Math.round(fee / 1.18 * 100) / 100;
  return { no: 'FD/26-27/' + (10400 + (g.id.length * 37) % 900), lines, mats, extra, fee, sub, total: sub + fee, taxable, gst: Math.round((fee - taxable) * 100) / 100 };
}
function pdfBlob(rows) {
  const e = t => String(t).replace(/[^\x20-\x7E]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const content = 'BT\n' + rows.map(([x, y, sz, t, b]) => `/${b ? 'F2' : 'F1'} ${sz} Tf 1 0 0 1 ${x} ${y} Tm (${e(t)}) Tj`).join('\n') + '\nET';
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', `<< /Length ${content.length} >>\nstream\n${content}\nendstream`];
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
const inr = n => 'Rs. ' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
screen('p-receipt', {
  title: 'Receipt', group: 'Partner · After booking', phase: 3, ref: 'P18',
  render() {
    const g = gigFor(['completed'], 'any', 'completed'); const r = rookie(g.rookie); const R = receiptData(g); const k = STATE.user;
    return {
      top: topBar('Receipt', `<button class="ib" data-act="shareRc" aria-label="Share receipt">${icon('share')}</button>`, { close: 'p-home' }),
      body: `<div class="receipt">
          <div class="row" style="justify-content:space-between;align-items:flex-start">${logoMark(36)}<span class="col" style="align-items:flex-end"><b>${esc(R.no)}</b><span class="small body">${esc((g.events[g.events.length - 1] || [stamp()])[0])}</span></span></div>
          <div class="divider"></div>
          <div class="kv"><span class="body">Billed to</span><b>${esc(k.name || 'Priya Raman')}</b></div>
          ${STATE.booking.gstin || k.gstin ? `<div class="kv"><span class="body">GSTIN</span><b>${esc((STATE.booking.gstin || k.gstin).toUpperCase())}</b></div>` : ''}
          <div class="kv"><span class="body">Gig</span><b style="text-align:right">${esc(g.title)}</b></div>
          <div class="kv"><span class="body">Rookie</span><b>${esc(r.name)}</b></div>
          <div class="divider"></div>
          <span class="small muted" style="font-weight:800">PAID TO THE ROOKIE</span>
          ${[...R.lines, ...R.extra, ...R.mats].map(([n, a]) => `<div class="kv"><span class="body">${esc(n)}</span><span>${rs(a)}</span></div>`).join('')}
          <div class="kv"><b>Gig amount${g.payment === 'cash' ? ' (paid in cash)' : ''}</b><b>${rs(R.sub)}</b></div>
          <div class="divider"></div>
          <span class="small muted" style="font-weight:800">FETCHD FEES</span>
          <div class="kv"><span class="body">Booking fee</span><span>${R.fee ? rs(R.fee) : 'Waived'}</span></div>
          ${R.fee ? `<div class="kv small"><span class="muted">Taxable value · GST 18% included</span><span class="muted">₹${R.taxable.toFixed(2)} + ₹${R.gst.toFixed(2)}</span></div>` : ''}
          <div class="divider"></div>
          <div class="kv" style="font-size:16px"><b>Total</b><b class="money" style="font-size:22px">${rs(R.total)}</b></div>
          <span class="hint">${g.payment === 'cash' ? `₹${R.fee} paid online by UPI · ${rs(R.sub)} paid in cash` : `Paid online by UPI · ref pay_P${(R.no.slice(-3))}x8Kd2`}. Fetchd Technologies Pvt Ltd, GSTIN 33AAJCF4821K1Z7, Chennai.</span></div>`,
      bar: `<button class="btn" data-act="downloadPdf">${icon('download')}Download PDF</button><button class="btn sec" data-tab="p-home">Back to Home</button>`
    };
  },
  spec: {
    lead: 'P18: itemised receipt with the GST split on Fetchd\'s fees, and a PDF download.',
    data: ['Lines: gig tasks, accepted quote, approved extra time and materials (bill photos attached)', 'Booking fee with GST 18% shown as included (GST on platform fees is still to be confirmed with the CA)', 'Partner GSTIN if given on Review and book', 'Invoice number series per financial year'],
    behaviour: ['Download PDF → a real one-page PDF file downloads', 'Share → system share sheet', 'Back to Home → Home, stack cleared'],
    fixture: ['Fetchd company details and the invoice series are sample values', 'In the app the PDF is rendered on the server and stored for 8 years'],
    validation: ['None'],
    edge: ['Refunds and disputes add credit-note lines', 'Cash gigs: only the booking fee is a Fetchd charge; the cash part is shown for the Partner\'s records']
  }
});
ACT.shareRc = () => toast('Share sheet opened', 'share');
ACT.downloadPdf = () => {
  const g = gigById(STATE.ui.gigView); const r = rookie(g.rookie); const R = receiptData(g); let y = 790; const rows = [];
  const add = (t, b, sz = 11, x = 50) => { rows.push([x, y, sz, t, b]); y -= sz + 9; };
  add('Fetchd', true, 22); add('Receipt ' + R.no, true, 13); add((g.events[g.events.length - 1] || [stamp()])[0]); y -= 8;
  add('Billed to: ' + (STATE.user.name || 'Priya Raman')); add('Gig: ' + g.title); add('Rookie: ' + r.name); y -= 8;
  add('Paid to the Rookie', true);
  [...R.lines, ...R.extra, ...R.mats].forEach(([n, a]) => { rows.push([380, y, 11, inr(a)]); add(n); });
  rows.push([380, y, 11, inr(R.sub), true]); add('Gig amount' + (g.payment === 'cash' ? ' (paid in cash)' : ''), true); y -= 8;
  add('Fetchd fees', true); rows.push([380, y, 11, R.fee ? inr(R.fee) : 'Waived']); add('Booking fee');
  if (R.fee) { rows.push([380, y, 9, inr(R.taxable) + ' + ' + inr(R.gst)]); add('Taxable value + GST 18% (included)', false, 9); }
  y -= 8; rows.push([380, y, 13, inr(R.total), true]); add('Total', true, 13); y -= 14;
  add('Fetchd Technologies Pvt Ltd, GSTIN 33AAJCF4821K1Z7, Chennai. Sample document from the prototype.', false, 8);
  saveFile(`Fetchd-receipt-${R.no.replace(/\//g, '-')}.pdf`, pdfBlob(rows), 'Receipt PDF downloaded');
};

/* ---------- S9 / S10 Dispute ---------- */
const DISPUTE_REASONS = ['Work not done', 'Poor quality', 'Something was damaged', 'Rookie didn\'t show up', 'Charged more than agreed', 'Cash amount mismatch'];
screen('p-dispute', {
  title: 'Dispute', group: 'Partner · After booking', phase: 4, ref: 'S9 / S10',
  render() {
    let g = gigById(STATE.ui.gigView); if (!g || !['in_progress', 'submitted', 'completed', 'disputed', 'cash_pending'].includes(g.status)) g = gigFor(['submitted'], 'any', 'submitted');
    fillGig(g); const r = rookie(g.rookie);
    if (g.dispute) {
      const d = g.dispute; const done = d.stage >= 3;
      return {
        top: topBar('Dispute status'),
        body: `<span class="tag ${done ? 't-ok' : 't-warn'}" style="height:28px;font-size:13px">${done ? 'Decided' : 'Under review'}</span><h2 class="h-d" style="font-size:22px;margin:8px 0 2px">${esc(d.reason)}</h2><span class="small body">${esc(g.title)} · with ${esc(r.name)}</span>
          <div class="card" style="margin-top:12px"><p class="body" style="margin:0;line-height:1.5">${esc(d.desc)}</p></div>
          <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:10px">${icon('lock')}<span>${g.payment === 'cash' ? 'Support will call you both.' : `${rs(g.amount)} is frozen until support decides.`} Both sides can add photos and messages.</span></div>
          <div class="sec-h"><h2>Timeline</h2></div>
          <ol class="tl">${[['You raised the dispute', d.at, 1], [`${firstName(r)} replied with photos`, 'Within 24 h', 2], ['Support reviews chat, photos and location history', 'Within 48 h', 2], [done ? `Decided: ${d.decision}` : 'Decision and money', done ? d.decidedAt : 'Within 3 working days', 3]].map(([t, w, s]) => `<li class="${d.stage > s || (done && s === 3) ? 'done' : d.stage === s ? 'now' : ''}"><span class="col"><span>${esc(t)}</span><span class="small muted" style="font-weight:600">${esc(w)}</span></span></li>`).join('')}</ol>
          ${done ? `<div class="card"><div class="kv"><span class="body">Refund to you</span><b style="color:var(--success)">${rs(d.refund)}</b></div><div class="kv"><span class="body">Paid to ${esc(firstName(r))}</span><b>${rs(g.amount - d.refund)}</b></div><span class="hint">Refunds reach your payment method in 5–7 working days.</span></div>` : demoBox('support', demoBtn('simDecide', g.id, 'Support decides (split)'))}`,
        bar: `<button class="btn sec" data-go="help">${icon('support_agent')}Contact support</button>`
      };
    }
    const u = STATE.ui.disp || (STATE.ui.disp = { reason: null, desc: '', photos: [] });
    const dl = u.desc.trim().length; const ok = u.reason && dl >= 20;
    return {
      top: topBar('Raise a dispute'),
      body: `<p class="body" style="margin-top:0;line-height:1.5">Tell us what went wrong with <b>${esc(g.title)}</b>. ${g.payment === 'cash' ? '' : 'The money stays frozen until support decides.'} Disputes can be raised up to ${setting('disputeWindowH')} h after completion.</p>
        <div class="field"><span class="lbl">What happened?</span><div class="col" style="gap:6px">${DISPUTE_REASONS.map(x => `<button class="radio-card ${u.reason === x ? 'on' : ''}" style="padding:12px 14px;align-items:center" aria-pressed="${u.reason === x}" data-act="dispReason" data-arg="${esc(x)}"><span style="flex:1;font-weight:700">${esc(x)}</span><span class="radio" aria-hidden="true"></span></button>`).join('')}</div></div>
        <div class="field"><label for="dsc">Describe it</label><textarea class="input" id="dsc" rows="4" maxlength="2000" data-model="ui.disp.desc" placeholder="The bedroom fan wobbles and makes a noise at speed 3." aria-invalid="${dl > 0 && dl < 20}">${esc(u.desc)}</textarea>
          <span class="row" style="justify-content:space-between">${dl > 0 && dl < 20 ? `<span class="err">${icon('error')}${20 - dl} more characters</span>` : '<span class="hint">At least 20 characters</span>'}<span class="hint">${u.desc.length}/2000</span></span></div>
        <div class="field"><span class="lbl">Photos <span class="muted" style="font-weight:600">(optional, up to 3)</span></span><div class="ph-grid">${u.photos.map((p, i) => `<button class="ph-thumb" data-act="dispRemove" data-arg="${i}" aria-label="Remove photo ${i + 1}">${photoImg(p, 96)}<span class="cover">${icon('close', '', 'font-size:12px')} Remove</span></button>`).join('')}
          ${u.photos.length < 3 ? `<label class="ph-add" tabindex="0" role="button" data-keyclick>${icon('add_a_photo')}<span>Add photo</span><input type="file" accept="image/*" data-dispfile class="sr"></label>` : ''}</div></div>`,
      bar: `<button class="btn danger" data-act="raiseDispute" ${ok ? '' : 'aria-disabled="true"'} data-why="${!u.reason ? 'Pick what happened' : 'Describe it in at least 20 characters'}">Raise dispute</button>`
    };
  },
  spec: {
    lead: 'S9 raise a dispute (reason, description, photos) and S10 its status: timeline, the admin decision and the amounts.',
    data: ['<code>disputes</code>: reason, description, photo paths, raised_by', 'Freezes unreleased money; adds to the admin queue (A9)', `Window: <code>dispute_window_hours</code> after completion (sample ${setting('disputeWindowH')} h)`],
    behaviour: ['Reason → selects one', 'Add photo → file picker with preview; tap a photo to remove it', 'Raise dispute → gig becomes disputed, status view', 'Contact support → Help'],
    fixture: ['Prototype control: support decides with a 50/50 split'],
    validation: ['Reason required; description 20–2000 characters; up to 3 images of 10 MB'],
    edge: ['Window passed → only "Contact support"', 'Money already released → refund is paid by the platform and recovered from the Rookie\'s future payouts', 'Cash gigs: nothing is frozen; support calls both sides']
  }
});
ACT.dispReason = x => { STATE.ui.disp.reason = x; render(false); };
ACT.dispRemove = i => { STATE.ui.disp.photos.splice(+i, 1); render(false); };
document.addEventListener('change', e => {
  const el = e.target.closest('input[type=file][data-dispfile]'); if (!el || !el.files[0]) return; const f = el.files[0]; el.value = '';
  if (!/^image\//.test(f.type) || f.size > 10 * 1048576) { toast('Choose an image under 10 MB', 'error'); return; }
  const rd = new FileReader(); rd.onload = () => { STATE.ui.disp.photos.push({ src: rd.result, name: f.name }); render(false); }; rd.readAsDataURL(f);
});
ACT.raiseDispute = () => { const g = gigById(STATE.ui.gigView); const u = STATE.ui.disp; g.status = 'disputed'; g.dispute = { reason: u.reason, desc: u.desc.trim(), at: stamp(), stage: 1, photos: u.photos.length }; logEv(g, `Dispute raised · ${u.reason}`); STATE.ui.disp = null; toast('Dispute raised. Support will reply within 48 h.', 'gavel'); render(true); };
ACT.simDecide = id => { const g = gigById(id); const d = g.dispute; d.stage = 3; d.refund = Math.round(g.amount / 2); d.decision = `${rs(d.refund)} back to you, the rest to the Rookie`; d.decidedAt = stamp(); g.status = 'completed'; g.disputeClosed = true; logEv(g, 'Dispute decided by support'); render(false); toast('Support has decided', 'gavel'); };

/* ---------- P17 My gigs ---------- */
screen('p-mygigs', {
  title: 'My gigs', group: 'Partner · After booking', phase: 2, ref: 'P17', tabs: 'partner',
  enter() { STATE.mode = 'partner'; STATE.ui.mgTab = STATE.ui.mgTab || 'active'; STATE.ui.mgFilter = 'all'; },
  render() {
    const tab = STATE.ui.mgTab || 'active'; const f = STATE.ui.mgFilter || 'all';
    const all = DATA.partnerGigs.filter(g => !g.demo && (tab === 'active' ? ACTIVE.includes(g.status) : !ACTIVE.includes(g.status)));
    const statuses = [...new Set(all.map(g => g.status))];
    const list = all.filter(g => f === 'all' || g.status === f);
    return {
      top: `<header class="top"><h1>My gigs</h1><button class="ib" data-go="notifications" aria-label="Notifications">${icon('notifications')}</button></header>`,
      body: `<div class="seg" role="tablist" aria-label="Gigs">${[['active', 'Active'], ['past', 'Past']].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" aria-pressed="${tab === k}" data-act="mgTab" data-arg="${k}">${l} · ${DATA.partnerGigs.filter(g => !g.demo && (k === 'active' ? ACTIVE.includes(g.status) : !ACTIVE.includes(g.status))).length}</button>`).join('')}</div>
        ${statuses.length > 1 ? `<div class="chips" style="margin:10px -16px 0">${[['all', 'All'], ...statuses.map(s => [s, STATUS_LABEL[s][0]])].map(([k, l]) => `<button class="chip" aria-pressed="${f === k}" data-act="mgFilter" data-arg="${k}">${esc(l)}</button>`).join('')}</div>` : ''}
        <div class="col" style="gap:10px;margin-top:12px">${list.length ? list.map(g => { const r = rookie(g.rookie); const st = STATUS_LABEL[g.status]; return `<button class="card gigrow" data-go="p-gig" data-gig="${g.id}">
            <span class="row" style="gap:12px;align-items:flex-start">${art(g.cat, 52, 'width:52px;flex:none')}<span class="col" style="flex:1;min-width:0;text-align:left;gap:3px"><span class="tag ${st[1]}" style="align-self:flex-start">${esc(st[0])}</span><b style="font-size:15px">${esc(g.title)}</b><span class="small body">${esc(g.when)} · ${r ? esc(r.name) : g.match === 'choose' ? applicantsFor(g).length + ' applicants' : 'Finding a Rookie'}</span></span><b class="money">${rs(g.amount)}</b></span></button>`; }).join('')
          : `<div class="empty">${icon(tab === 'active' ? 'work_outline' : 'history', '', 'font-size:48px;color:var(--muted)')}<b>${tab === 'active' ? 'No active gigs' : 'No past gigs yet'}</b><span class="body">${tab === 'active' ? 'Post a gig and it shows here while it is on.' : 'Finished and cancelled gigs show here with their receipts.'}</span><button class="btn sm" data-tab="p-home">Browse tasks</button></div>`}</div>`
    };
  },
  spec: {
    lead: 'P17: the Partner\'s gigs in Active and Past tabs, filterable by status.',
    data: ['Partner\'s gigs ordered by slot (active) or completion (past)', 'Status labels from the design guide', 'Applicant counts for Choose gigs'],
    behaviour: ['Active / Past tabs', 'Status chip filters the list (only statuses present are offered)', 'Row → Gig detail (completed gigs show Rate and Receipt there)', 'Bell → Notifications'],
    fixture: ['Gigs come from <code>DATA.partnerGigs</code>, including anything booked in this session'],
    validation: ['None'],
    edge: ['Empty tab → empty state with Browse tasks', 'Many gigs → paged 20 at a time', 'Offline → last synced list with a banner']
  }
});
ACT.mgTab = t => { STATE.ui.mgTab = t; STATE.ui.mgFilter = 'all'; render(false); };
ACT.mgFilter = f => { STATE.ui.mgFilter = f; render(false); };
