/* =========================================================
   PHASE 4b — Rookie work: gig preview and booked gig, clash sheet, My gigs, on my way, start code, working
   (timer, extra time, material, quote), submit work, completion code, cash, earnings, wallet
   ========================================================= */
const RK_ID = 'rk-arun';
const rkSkills = () => (STATE.rookie && STATE.rookie.skills && STATE.rookie.skills.length ? STATE.rookie.skills : rookie(RK_ID).cats);
const rgById = id => DATA.rookieGigs.find(g => g.id === id);
const feedById = id => DATA.rookieFeed.find(g => g.id === id);
const commissionOn = amt => rookie(RK_ID).gigs < setting('freeGigs') ? 0 : Math.floor(amt * setting('commissionPct') / 100);
const walletBal = () => DATA.walletLedger.reduce((s, x) => s + x[2], 0);
const RK_ACTIVE = ['en_route', 'in_progress', 'submitted', 'cash_pending'];
/* hours from "now" to the gig's slot; a prototype control can jump a gig to 30 min before its start */
const hoursUntil = g => g.dayIdx == null || !g.slot ? 99 : g.skip ? 0.5 : g.dayIdx * 24 + slotHour(g.slot) - (NOW.getHours() + NOW.getMinutes() / 60);
function clashWith(f) {
  if (f.where === 'remote' || f.dayIdx == null) return null;
  const a = slotHour(f.slot), b = a + (f.durH || 1);
  return DATA.rookieGigs.find(g => ['accepted', 'en_route', 'in_progress'].includes(g.status) && g.where !== 'remote' && g.dayIdx === f.dayIdx && slotHour(g.slot) < b && slotHour(g.slot) + (g.durH || 1) > a) || null;
}
const ADDR_BY_AREA = { 'Velachery': '22 Taramani Link Rd, Velachery 600042', 'Adyar': '5 Gandhi Nagar 1st Main Rd, Adyar 600020', 'Guindy': '41 GST Rd, Guindy 600032', 'T. Nagar': '18 Usman Rd, T. Nagar 600017' };
/* data-feed opens a feed preview; data-rg opens one of the Rookie's own gigs */
document.addEventListener('click', e => {
  if (!e.target.closest('#frame')) return; const el = e.target.closest('[data-feed],[data-rg]'); if (!el) return;
  if (el.dataset.rg) { STATE.ui.rgView = el.dataset.rg; STATE.ui.rgMode = 'booked'; } else STATE.ui.rgMode = 'feed';
}, true);
/* the Rookie gig on screen; only a screen's enter() may move the sample gig into the state it needs (opened from the menu) */
function curRg(statuses, fallback, fix) {
  let g = rgById(STATE.ui.rgView);
  if (!g) { g = rgById('rg-fans'); STATE.ui.rgView = g.id; }
  if (fix && statuses && !statuses.includes(g.status)) { g = rgById('rg-fans'); g.status = fallback; STATE.ui.rgView = g.id; }
  g.events = g.events || []; g.materials = g.materials || []; g.files = g.files || [];
  return g;
}
const rkLog = (g, t) => { (g.events = g.events || []).push([stamp(), t]); };
const partnerAv = (name, size = 44) => avatar({ ini: name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(), tone: 'everyday' }, size);

/* ---------- R11 Gig preview / booked gig ---------- */
screen('r-gig', {
  title: 'Gig', group: 'Rookie · Work', phase: 2, ref: 'R11',
  enter() { STATE.mode = 'rookie'; },
  render() {
    if (STATE.ui.rgMode === 'booked' && rgById(STATE.ui.rgView)) return bookedGig(curRg());
    const f = feedById(STATE.ui.feedView_gig) || DATA.rookieFeed[1]; STATE.ui.feedView_gig = f.id;
    const c = cat(f.cat); const skill = rkSkills().includes(f.cat); const clash = clashWith(f);
    const com = commissionOn(f.price); const already = DATA.rookieGigs.find(x => x.feedId === f.id);
    const lowWallet = f.pay === 'cash' && walletBal() <= -setting('walletLimit');
    const why = !skill ? `Add ${c.name} to your skills to take this gig` : lowWallet ? 'Top up your wallet to take cash gigs' : already ? 'You already have this gig' : '';
    return {
      top: topBar('', `<button class="ib" data-act="shareRk" aria-label="Share gig">${icon('share')}</button>`),
      body: `<div style="position:relative">${art(f.cat, 150)}<span class="tag ${f.mode === 'instant' ? 't-dark' : 't-info'}" style="position:absolute;top:10px;left:10px">${f.mode === 'instant' ? 'Instant · first to accept' : `Choose · Partner picks`}</span></div>
        <h2 class="h-d" style="font-size:24px;margin:12px 0 2px;line-height:1.2">${esc(f.title)}</h2><span class="small body">${esc(c.name)} · ${f.where === 'remote' ? 'Remote' : esc(f.area) + ' · ' + f.km + ' km'} · ${esc(f.when)}</span>
        <div class="card" style="margin-top:12px"><div class="kv"><span class="body">${f.inspect ? 'Visit fee' : 'Gig price'}</span><b>${rs(f.price)}</b></div>
          <div class="kv"><span class="body">Fetchd commission (${setting('commissionPct')}%)</span><span>${com ? '−' + rs(com) : 'Free for your first ' + setting('freeGigs') + ' gigs'}</span></div>
          <div class="divider"></div><div class="kv" style="font-size:16px"><b>You get</b><b class="money" style="font-size:20px;color:var(--success)">${rs(f.price - com)}</b></div>
          <span class="hint">${f.pay === 'cash' ? `Partner pays you ${rs(f.price)} in cash. The commission is taken from your wallet (balance ${rs(walletBal())}).` : 'Paid by the Partner already and held safely. Released to your bank the working day after the gig completes.'}${f.inspect ? ' Send a quote on site; if accepted you earn more.' : ''}</span></div>
        ${f.where === 'remote' ? '' : `<div class="maps" style="height:120px;margin-top:10px"><span class="road" style="top:48px"></span><span class="area-ring"></span><span class="small" style="position:absolute;bottom:8px;left:10px;background:var(--surface);padding:4px 8px;border-radius:8px;font-weight:700">${esc(f.area)} · exact address after you accept</span></div>`}
        <div class="sec-h"><h2>What the Partner needs</h2></div><p class="body" style="margin:0;line-height:1.55">${esc(f.desc)}</p>
        <div class="card row" style="margin-top:12px">${partnerAv(f.partner)}<span class="col" style="flex:1"><b>${esc(f.partner)}</b><span class="small body">★ ${f.prating} as a Partner · phone verified</span></span></div>
        ${!skill ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:12px">${icon('lock')}<span>${esc(c.name)} isn't one of your approved skills.</span></div>` : ''}
        ${clash && skill ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:12px">${icon('event_busy')}<span>Overlaps with "${esc(clash.title)}" (${esc(clash.when)}).</span></div>` : ''}`,
      bar: f.mode === 'instant'
        ? `<button class="btn" data-act="rkAccept" data-arg="${f.id}" ${why ? 'aria-disabled="true"' : ''} data-why="${esc(why)}">${already ? 'Already yours' : `Accept · you get ${rs(f.price - com)}`}</button>`
        : `<button class="btn" data-sheet="sheet-apply" data-arg="${f.id}" ${why ? 'aria-disabled="true"' : ''} data-why="${esc(why)}">${already ? 'Applied' : 'Apply with a note'}</button>`
    };
  },
  spec: {
    lead: 'R11: what a Rookie sees before taking a gig. The exact address and the Partner\'s full name stay hidden until the gig is theirs.',
    data: ['Gig: title, category, area and distance only, slot, price, description, photos', `Earnings: price − commission (<code>commission_bps</code>, sample ${setting('commissionPct')}%; 0 for the first ${setting('freeGigs')} gigs)`, 'Partner rating (Partner mode only)', 'Booked gigs: full address, masked call and chat'],
    behaviour: ['Accept (Instant): [skill not approved] or [wallet below the limit on a cash gig] → disabled with the reason; [dates overlap a booked gig] → clash sheet; [someone accepted first] → "Taken" toast; [ok] → My gigs, Upcoming', 'Apply with a note (Choose) → note sheet → My gigs, Applied', 'Share → copies a link'],
    fixture: ['Feed gigs, Partners and the demo Rookie Arun are fixtures; Arun has 32 gigs, so commission applies'],
    validation: ['Note ≤ 300 characters; phone numbers removed', 'Eligibility rules re-checked on the server when accepting (row lock)'],
    edge: ['Gig taken while viewing → "Someone else got this one" and back to the feed', `Choose gig full (${setting('maxApplications')} applications) → Apply disabled`, 'Suspended → actions hidden, link to Strikes']
  }
});
function bookedGig(g) {
  const c = cat(g.cat); const st = { accepted: ['Booked', 't-dark'], applied: ['Applied', 't-info'], en_route: ['On the way', 't-acc'], in_progress: ['Working', 't-info'], submitted: ['Waiting for the Partner', 't-warn'], cash_pending: ['Collect cash', 't-warn'], completed: ['Done', 't-ok'], cancelled: ['Cancelled', 't-sand'] }[g.status];
  const h = hoursUntil(g); const canGo = g.where === 'remote' || h <= 3;
  const com = commissionOn(g.amount);
  let bar;
  if (g.status === 'accepted') bar = g.where === 'remote' ? `<button class="btn" data-act="rkStartRemote">Start work</button>` : `<button class="btn" data-act="rkOnMyWay" ${canGo ? '' : 'aria-disabled="true"'} data-why="You can start the trip from 3 h before the slot">${icon('near_me')}I'm on my way</button><button class="btn sec" data-sheet="sheet-rcancel">Can't make it?</button>`;
  else if (g.status === 'applied') bar = `<button class="btn sec" data-act="rkWithdraw">Withdraw application</button>`;
  else if (g.status === 'en_route') bar = `<button class="btn" data-go="r-enroute">Continue the trip</button>`;
  else if (g.status === 'in_progress') bar = `<button class="btn" data-go="r-working">Open work screen</button>`;
  else if (g.status === 'cash_pending') bar = `<button class="btn" data-go="r-cash">Confirm the cash</button>`;
  else bar = `<button class="btn sec" data-tab="r-earnings">See earnings</button>`;
  return {
    top: topBar(''),
    body: `<span class="tag ${st[1]}" style="height:28px;font-size:13px">${st[0]}</span><h2 class="h-d" style="font-size:24px;margin:8px 0 2px;line-height:1.2">${esc(g.title)}</h2><span class="small body">${esc(c.name)} · ${esc(g.when)}</span>
      ${g.status === 'applied' ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:12px">${icon('hourglass_top')}<span>The Partner is reviewing applications. Your note: "${esc(g.note || 'Interested and available.')}"</span></div>` : `
      <div class="card row" style="margin-top:12px">${partnerAv(g.partner)}<span class="col" style="flex:1"><b>${esc(g.partner)}</b><span class="small body">★ ${g.prating} as a Partner</span></span><button class="ib" data-go="chat" data-chat="partner:${esc(g.partner)}" aria-label="Chat">${icon('chat')}</button>${g.where === 'remote' ? '' : `<button class="ib" data-sheet="sheet-call" data-arg="call|partner" aria-label="Call">${icon('call')}</button>`}</div>`}
      <div class="card" style="margin-top:10px">${g.where === 'remote' ? '' : `<div class="kv"><span class="body">Address</span><b style="text-align:right;max-width:60%">${g.status === 'applied' ? esc(g.area) + ' (after you are picked)' : esc(g.address)}</b></div>`}
        <div class="kv"><span class="body">${g.where === 'remote' ? 'Deadline' : 'Slot'}</span><b>${esc(g.when)}</b></div><div class="kv"><span class="body">You get</span><b style="color:var(--success)">${rs(g.amount - com)}</b></div><div class="kv"><span class="body">Payment</span><b>${g.pay === 'cash' ? 'Cash from the Partner' : 'Online, held'}</b></div></div>
      ${g.desc ? `<p class="body" style="line-height:1.55">${esc(g.desc)}</p>` : ''}
      ${g.status === 'accepted' && g.where !== 'remote' && !canGo ? `<div class="notice" style="background:var(--sand);color:var(--ink)">${icon('schedule')}<span>Starts in ${Math.round(h)} h. "I'm on my way" unlocks 3 h before. We'll remind you 60 min before.</span></div>${demoBox('time passing', demoBtn('rkSkip', '', 'Skip to 30 min before the start'))}` : ''}
      ${g.status === 'applied' ? demoBox('the Partner', demoBtn('rkPicked', g.id, `${esc(g.partner)} picks you`)) : ''}`,
    bar
  };
}
ACT.rkSkip = () => { const g = curRg(); g.skip = true; toast(`It is now 30 min before ${g.slot}`, 'schedule'); render(false); };
ACT.rkAccept = id => {
  const f = feedById(id); const cl = clashWith(f);
  if (cl) { openSheet('sheet-clash', id); return; }                                        // guard: dates overlap
  const g = { id: 'rg-' + id, feedId: id, title: f.title, cat: f.cat, partner: f.partner, prating: f.prating, area: f.area, address: ADDR_BY_AREA[f.area] || f.area, when: f.when, dayIdx: f.dayIdx, slot: f.slot, durH: f.durH, amount: f.price, pay: f.pay, where: f.where, type: f.type, status: 'accepted', startCode: code4(), doneCode: code4(), desc: f.desc };
  DATA.rookieGigs.unshift(g); rkLog(g, 'You accepted'); STATE.ui.rmTab = 'upcoming';
  go('r-mygigs'); toast(`Gig is yours · ${f.when}`, 'celebration');
};
sheetDef('sheet-clash', {
  render(id) {
    const f = feedById(id); const cl = clashWith(f);
    return {
      title: 'You\'re already booked then',
      body: `<p class="body" style="margin-top:0;line-height:1.5">"${esc(f.title)}" (${esc(f.when)}, about ${f.durH} h) overlaps with a gig you already have:</p>
        <div class="card row">${art(cl.cat, 48, 'width:48px;flex:none')}<span class="col" style="flex:1"><b>${esc(cl.title)}</b><span class="small body">${esc(cl.when)} · about ${cl.durH} h · ${esc(cl.area)}</span></span></div>
        <p class="hint" style="margin-top:10px">You can take several gigs, as long as the times don't overlap. Travel time counts too.</p>`,
      bar: `<button class="btn" data-tab="r-find">Find another gig</button><button class="btn sec" data-go="r-mygigs">See my gigs</button>`
    };
  }
});
sheetDef('sheet-apply', {
  render(id) {
    const f = feedById(id); const n = STATE.ui.applyNote ?? ''; const hasPhone = /\d{10}|\d{5}\s\d{5}/.test(n);
    return {
      title: 'Apply',
      body: `<p class="body" style="margin-top:0">Tell ${esc(f.partner)} why you're a good fit. They see your profile, rating and this note.</p>
        <div class="field"><label for="ap-n">Note <span class="muted" style="font-weight:600">(optional)</span></label><textarea class="input" id="ap-n" rows="4" maxlength="300" data-model="ui.applyNote" placeholder="I've set up 20+ office networks. I can finish in one visit.">${esc(n)}</textarea>
          <span class="row" style="justify-content:space-between">${hasPhone ? `<span class="err">${icon('error')}Phone numbers are hidden. Chat opens if you're picked.</span>` : '<span class="hint">Be specific about similar work</span>'}<span class="hint">${n.length}/300</span></span></div>`,
      bar: `<button class="btn" data-act="rkApply" data-arg="${id}" ${hasPhone ? 'aria-disabled="true"' : ''} data-why="Remove the phone number first">Send application</button>`
    };
  }
});
ACT.rkApply = id => {
  const f = feedById(id); const g = { id: 'rg-' + id, feedId: id, title: f.title, cat: f.cat, partner: f.partner, prating: f.prating, area: f.area, address: ADDR_BY_AREA[f.area] || f.area, when: f.when, dayIdx: f.dayIdx, slot: f.slot, durH: f.durH, amount: f.price, pay: f.pay, where: f.where, type: f.type, status: 'applied', note: (STATE.ui.applyNote || '').trim(), startCode: code4(), doneCode: code4(), desc: f.desc };
  DATA.rookieGigs.unshift(g); STATE.ui.applyNote = ''; STATE.ui.rmTab = 'applied'; STATE.ui.sheet = null; go('r-mygigs'); toast('Application sent', 'send');
};
ACT.rkPicked = id => { const g = rgById(id); g.status = 'accepted'; rkLog(g, 'The Partner picked you'); render(false); toast(`${g.partner} picked you`, 'celebration'); };
ACT.rkWithdraw = () => { const g = curRg(); DATA.rookieGigs = DATA.rookieGigs.filter(x => x !== g); go('r-mygigs'); toast('Application withdrawn', 'undo'); };
ACT.rkStartRemote = () => { const g = curRg(); g.status = 'in_progress'; g.startedAt = Date.now(); rkLog(g, 'Work started'); go('r-working'); };
ACT.rkOnMyWay = () => { const g = curRg(); g.status = 'en_route'; rkLog(g, 'On the way'); go('r-enroute'); toast('Live location is on for this trip', 'my_location'); };
sheetDef('sheet-rcancel', {
  render() {
    const g = curRg(); const late = hoursUntil(g) <= setting('rookieCancelHours');
    return {
      title: 'Cancel this gig?',
      body: `${late ? `<div class="notice" style="background:var(--danger-soft);color:var(--danger)">${icon('gpp_maybe')}<span>The gig starts in under ${setting('rookieCancelHours')} h. Cancelling now gives you a strike (${setting('strikeLimit')} in 30 days pauses your account) and the Partner gets a full refund.</span></div>`
        : `<div class="notice" style="background:var(--success-soft);color:#23603D">${icon('check_circle')}<span>More than ${setting('rookieCancelHours')} h before the start: no strike. The gig goes back to other Rookies.</span></div>`}
        <div class="field" style="margin-top:12px"><span class="lbl">Reason</span><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${['Not well', 'Family emergency', 'Double booked', 'Too far'].map(x => `<button class="chip" aria-pressed="${STATE.ui.rcWhy === x}" data-act="rcWhy" data-arg="${x}">${x}</button>`).join('')}</div></div>`,
      bar: `<button class="btn danger" data-act="rkCancel" ${STATE.ui.rcWhy ? '' : 'aria-disabled="true"'} data-why="Pick a reason">${late ? 'Cancel and take a strike' : 'Cancel gig'}</button><button class="btn sec" data-act="closeSheet">Keep the gig</button>`
    };
  }
});
ACT.rcWhy = x => { STATE.ui.rcWhy = x; render(false); };
ACT.rkCancel = () => { const g = curRg(); const late = hoursUntil(g) <= setting('rookieCancelHours'); g.status = 'cancelled'; rkLog(g, 'You cancelled'); if (late) STATE.rookie.strikeDemo = Math.min(setting('strikeLimit') || 3, (STATE.rookie.strikeDemo || 0) + 1); STATE.ui.rcWhy = null; go('r-mygigs'); toast(late ? 'Cancelled · 1 strike added' : 'Cancelled · no strike', 'undo'); };

/* ---------- R12 My gigs ---------- */
screen('r-mygigs', {
  title: 'My gigs', group: 'Rookie · Work', phase: 2, ref: 'R12', tabs: 'rookie',
  enter() { STATE.mode = 'rookie'; STATE.ui.rmTab = STATE.ui.rmTab || 'upcoming'; },
  render() {
    const tab = STATE.ui.rmTab; const T = { upcoming: g => g.status === 'accepted', active: g => RK_ACTIVE.includes(g.status), past: g => ['completed', 'cancelled'].includes(g.status), applied: g => g.status === 'applied' };
    const list = DATA.rookieGigs.filter(T[tab]);
    const go2 = g => ({ en_route: 'r-enroute', in_progress: 'r-working', cash_pending: 'r-cash' }[g.status] || 'r-gig');
    const lbl = { accepted: ['Booked', 't-dark'], applied: ['Applied', 't-info'], en_route: ['On the way', 't-acc'], in_progress: ['Working', 't-info'], submitted: ['Waiting for Partner', 't-warn'], cash_pending: ['Collect cash', 't-warn'], completed: ['Done', 't-ok'], cancelled: ['Cancelled', 't-sand'] };
    return {
      top: `<header class="top"><h1>My gigs</h1><button class="ib" data-go="notifications" aria-label="Notifications">${icon('notifications')}</button></header>`,
      body: `<div class="chips" role="tablist" style="margin:0 -16px 12px">${[['upcoming', 'Upcoming'], ['active', 'Active'], ['past', 'Past'], ['applied', 'Applied']].map(([k, l]) => `<button class="chip" role="tab" aria-selected="${tab === k}" aria-pressed="${tab === k}" data-act="rmTab" data-arg="${k}">${l} · ${DATA.rookieGigs.filter(T[k]).length}</button>`).join('')}</div>
        <div class="col" style="gap:10px">${list.length ? list.map(g => `<button class="card gigrow" data-go="${go2(g)}" data-rg="${g.id}"><span class="row" style="gap:12px;align-items:flex-start">${art(g.cat, 52, 'width:52px;flex:none')}<span class="col" style="flex:1;min-width:0;gap:3px"><span class="tag ${lbl[g.status][1]}" style="align-self:flex-start">${lbl[g.status][0]}</span><b style="font-size:15px">${esc(g.title)}</b><span class="small body">${esc(g.when)} · ${g.where === 'remote' ? 'Remote' : esc(g.area)}${g.pay === 'cash' ? ' · Cash' : ''}</span></span><b class="money">${rs(g.amount - commissionOn(g.amount))}</b></span></button>`).join('')
          : `<div class="empty">${icon({ upcoming: 'event_available', active: 'construction', past: 'history', applied: 'how_to_reg' }[tab], '', 'font-size:48px;color:var(--muted)')}<b>${{ upcoming: 'No upcoming gigs', active: 'Nothing in progress', past: 'No past gigs yet', applied: 'No applications' }[tab]}</b><span class="body">${tab === 'applied' ? 'Apply to "Choose" gigs in the feed and they show here until the Partner picks.' : 'Accepted gigs show here with their slot and address.'}</span><button class="btn sm" data-tab="r-find">Find gigs</button></div>`}</div>`
    };
  },
  spec: {
    lead: 'R12: the Rookie\'s gigs in four tabs: Upcoming, Active, Past and Applied.',
    data: ['Rookie\'s gigs by status; amounts shown after commission', 'Applied: <code>gig_applications</code> still open'],
    behaviour: ['Tab switches the list', 'Upcoming row → booked gig (On my way, Can\'t make it)', 'Active row → the screen for its step (on the way, working, collect cash)', 'Past row → gig summary', 'Applied row → application, with Withdraw'],
    fixture: ['Arun has one booked gig on Sat 17 Oct and two past gigs'],
    validation: ['None'],
    edge: ['Empty tab → empty state with Find gigs', 'Partner cancels → row moves to Past with the cancel fee you earned, if any']
  }
});
ACT.rmTab = t => { STATE.ui.rmTab = t; render(false); };

/* ---------- R13 On my way ---------- */
screen('r-enroute', {
  title: 'On my way', group: 'Rookie · Work', phase: 4, ref: 'R13',
  enter() { STATE.mode = 'rookie'; curRg(['en_route'], 'en_route', true); },
  render() {
    const g = curRg();
    const q = encodeURIComponent(g.address + ', Chennai');
    return {
      body: `<div class="maps track" role="img" aria-label="Route to ${esc(g.area)}"><span class="road" style="top:70px"></span><span class="road" style="top:200px"></span><span class="road v" style="left:90px"></span><span class="road v" style="left:270px"></span>
          <svg class="route" viewBox="0 0 358 300" aria-hidden="true"><path d="M96 290 L96 206 L276 206 L276 76" fill="none" stroke="var(--info)" stroke-width="6" stroke-linecap="round"/></svg>
          <span class="me" style="left:87px;top:262px"></span>${icon('location_on', 'fill', 'position:absolute;left:258px;top:44px;font-size:36px;color:var(--danger)')}</div>
        <div class="card" style="margin-top:12px"><b>${esc(g.address)}</b><span class="small body" style="display:block">${esc(g.partner)} · ${esc(g.when)}</span></div>
        <div class="row" style="gap:8px;margin-top:8px"><a class="btn sec" href="https://www.google.com/maps/dir/?api=1&destination=${q}" target="_blank" rel="noopener">${icon('map')}Open in Maps</a><button class="btn sec" data-sheet="sheet-call" data-arg="call|partner">${icon('call')}Call</button></div>
        <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:10px">${icon('my_location')}<span>Your live location is shared with ${esc(g.partner)} until you start work. It stops automatically.</span></div>
        <button class="sos" data-sheet="sheet-sos" aria-label="SOS: get help now">${icon('e911_emergency', 'fill')}SOS</button>`,
      bar: `<button class="btn" data-act="rkArrived">${icon('where_to_vote')}I've arrived</button>`
    };
  },
  spec: {
    lead: 'R13: starts live location for the trip, links to navigation, then "I\'ve arrived".',
    data: ['Live location: device GPS every 10 s to a Realtime channel, only while en route', 'Exact address: revealed after booking'],
    behaviour: ['Open in Maps → Google Maps directions in a new tab (real link)', 'Call → masked call', 'SOS → SOS sheet', 'I\'ve arrived → Enter start code'],
    fixture: ['Map and route are drawn'],
    validation: ['I\'ve arrived checks you are within 200 m (skipped in the prototype)'],
    edge: ['Location permission off → can\'t start the trip; explains and links to settings', 'Partner not answering at the gate: wait 15 min and call twice → "Partner not there" (visit fee to you)']
  }
});
ACT.rkArrived = () => { const g = curRg(); rkLog(g, 'Arrived'); STATE.ui.rso = { v: '', left: setting('otpAttempts'), err: '' }; go('r-startotp'); };

/* ---------- R14 / R19 code entry (start and completion) ---------- */
function codeEntry(kind) {
  const g = curRg();
  const u = STATE.ui.rso || (STATE.ui.rso = { v: '', left: setting('otpAttempts'), err: '' }); const locked = u.left <= 0;
  const boxes = [0, 1, 2, 3].map(i => `<span class="otp-box ${i === u.v.length && !locked ? 'cur' : ''} ${u.err ? 'bad' : ''}">${esc(u.v[i] || '')}</span>`).join('');
  return {
    body: `<div class="col" style="align-items:center;text-align:center;gap:6px;padding-top:6px">${partnerAv(g.partner, 64)}<b class="h-d" style="font-size:22px">${kind === 'start' ? 'Ask for the start code' : 'Ask for the completion code'}</b><span class="body">${esc(g.partner)} sees a 4-digit code in their app. ${kind === 'start' ? 'Work and the timer start when it matches.' : 'Your money is released when it matches.'}</span></div>
      <label class="otp-wrap" for="rso-in" style="grid-template-columns:repeat(4,minmax(0,1fr));max-width:280px;margin:22px auto 8px"><span class="sr">${kind === 'start' ? 'Start code' : 'Completion code'}</span>${boxes}
        <input id="rso-in" class="otp-input" inputmode="numeric" autocomplete="off" maxlength="4" value="${esc(u.v)}" data-model="ui.rso.v" data-after="rsoTyped" data-arg="${kind}" ${locked ? 'disabled' : ''} aria-describedby="rso-msg"></label>
      <p id="rso-msg" class="small" style="text-align:center;font-weight:700;${u.err || locked ? 'color:var(--danger)' : 'color:var(--muted)'}">${locked ? 'Locked after ' + setting('otpAttempts') + ' wrong tries. Support can unlock it.' : u.err || `${u.left} ${u.left === 1 ? 'try' : 'tries'} left`}</p>
      ${locked ? `<button class="btn sec" data-go="help">${icon('support_agent')}Ask support to unlock</button>` : ''}
      ${demoBox('the Partner', `<span class="small body">${esc(g.partner)}'s ${kind} code is <b>${kind === 'start' ? g.startCode : g.doneCode}</b>. Any other code counts as a wrong try.</span>`)}`,
    bar: kind === 'done' ? `<button class="btn sec" data-act="rkAskConfirm">Ask the Partner to confirm instead</button>` : ''
  };
}
ACT.rsoTyped = (v, el) => {
  const u = STATE.ui.rso; u.v = String(v).replace(/\D/g, '').slice(0, 4); u.err = '';
  if (u.v.length < 4) return;
  const kind = el.dataset.arg; const g = curRg(); const want = kind === 'start' ? g.startCode : g.doneCode;
  if (u.v === want) {
    STATE.ui.rso = null;
    if (kind === 'start') { g.status = 'in_progress'; g.startedAt = Date.now(); rkLog(g, 'Start code matched · work started'); setTimeout(() => { go('r-working'); toast('Work started', 'play_circle'); }, 250); }
    else rkComplete(g);
  } else { u.left -= 1; u.err = u.left > 0 ? `That code doesn't match. ${u.left} ${u.left === 1 ? 'try' : 'tries'} left` : ''; u.v = ''; }
};
screen('r-startotp', {
  title: 'Start code', group: 'Rookie · Work', phase: 2, ref: 'R14',
  enter() { STATE.mode = 'rookie'; curRg(['en_route'], 'en_route', true); STATE.ui.rso = STATE.ui.rso || { v: '', left: setting('otpAttempts'), err: '' }; },
  after() { const i = $('#rso-in'); i && i.focus(); },
  render() { return codeEntry('start'); },
  spec: {
    lead: 'R14: the Rookie types the Partner\'s 4-digit start code. A match moves the gig to in progress and starts the hourly timer.',
    data: [`Start OTP checked on the server; attempts tracked (max ${setting('otpAttempts')}, then Admin unlock)`],
    behaviour: ['Typing 4 digits checks at once: [match] → Working; [wrong] → boxes turn red, tries left −1; [0 left] → locked with Ask support'],
    fixture: ['The Partner\'s code is shown in the prototype control'],
    validation: ['Digits only, exactly 4'],
    edge: ['Locked → support unlocks after a call with the Partner', 'Partner not home → "Partner not there" flow after 15 min (visit fee)']
  }
});
screen('r-doneotp', {
  title: 'Completion code', group: 'Rookie · Work', phase: 2, ref: 'R19',
  enter() { STATE.mode = 'rookie'; curRg(['in_progress', 'submitted'], 'in_progress', true); STATE.ui.rso = STATE.ui.rso || { v: '', left: setting('otpAttempts'), err: '' }; },
  after() { const i = $('#rso-in'); i && i.focus(); },
  render() { return codeEntry('done'); },
  spec: {
    lead: 'R19: the completion code from the Partner. Or ask the Partner to confirm in their app (auto-completes after 24 h).',
    data: ['Completion OTP; open material requests must be settled first', `Auto-complete: <code>auto_approve_onsite_hours</code> (sample ${setting('autoApproveOnsiteH')} h)`],
    behaviour: ['Correct code: [cash gig] → Cash confirmation; [online] → completed, Earnings', 'Ask the Partner to confirm instead → gig waits for the Partner (submitted)'],
    fixture: ['Code shown in the prototype control'],
    validation: ['4 digits; 5 tries'],
    edge: ['Partner disputes instead → money frozen, support reviews']
  }
});
function rkComplete(g) {
  if (g.pay === 'cash') { g.status = 'cash_pending'; rkLog(g, 'Completion code matched'); setTimeout(() => go('r-cash'), 250); return; }   // guard: cash gig
  g.status = 'completed'; rkLog(g, 'Completed'); const net = g.amount - commissionOn(g.amount) + g.materials.filter(m => m.status === 'approved').reduce((s, m) => s + m.amount, 0);
  DATA.payouts.unshift(['Tomorrow', g.title, net, 'Held · releases next working day']);
  setTimeout(() => { go('r-earnings', { jump: true }); toast(`${rs(net)} on its way to your bank`, 'celebration'); }, 250);
}
ACT.rkAskConfirm = () => { const g = curRg(); g.status = 'submitted'; rkLog(g, 'Asked the Partner to confirm'); STATE.ui.rmTab = 'active'; go('r-mygigs'); toast(`${g.partner} has ${setting('autoApproveOnsiteH')} h to confirm`, 'schedule'); };

/* ---------- R15–R17 Working ---------- */
let rkTick = null;
screen('r-working', {
  title: 'Working', group: 'Rookie · Work', phase: 2, ref: 'R15–R17',
  enter() { STATE.mode = 'rookie'; const g = curRg(['in_progress'], 'in_progress', true); if (!g.startedAt) g.startedAt = Date.now(); clearInterval(rkTick); rkTick = setInterval(() => { if (NAV.cur !== 'r-working') { clearInterval(rkTick); return; } const e = $('#rk-clock'); if (e) e.textContent = rkClock(curRg()); }, 1000); },
  render() {
    const g = curRg(); const hourly = g.type === 'hourly'; const inspect = g.type === 'inspect';
    const pendingM = g.materials.filter(m => m.status === 'pending');
    return {
      body: `<div class="card row" style="gap:12px">${art(g.cat, 52, 'width:52px;flex:none')}<span class="col" style="flex:1;min-width:0"><b>${esc(g.title)}</b><span class="small body">${esc(g.partner)} · ${g.where === 'remote' ? 'Remote' : esc(g.area)}</span></span><span class="col" style="align-items:flex-end"><b class="money" id="rk-clock" style="font-size:20px">${rkClock(g)}</b><span class="small muted">${hourly ? 'billed time' : 'elapsed'}</span></span></div>
        <div class="tools">
          <button class="tool" data-sheet="sheet-rmaterial">${icon('inventory_2')}<b>Add material</b><span class="small">Parts you buy</span></button>
          ${inspect ? `<button class="tool" data-sheet="sheet-rquote" ${g.quote ? 'aria-disabled="true"' : ''} data-why="Quote already sent">${icon('request_quote')}<b>Send quote</b><span class="small">${g.quote ? 'Sent' : 'Price for the fix'}</span></button>` : ''}
          ${hourly ? `<button class="tool" data-sheet="sheet-rextra">${icon('more_time')}<b>Extra time</b><span class="small">Ask before going over</span></button>` : ''}
          <button class="tool" data-go="chat" data-chat="partner:${esc(g.partner)}">${icon('chat')}<b>Message</b><span class="small">${esc(g.partner.split(' ')[0])}</span></button></div>
        ${g.materials.length || g.quote ? `<div class="sec-h"><h2>Requests</h2></div><div class="col" style="gap:8px">${g.materials.map(m => `<div class="list-btn" style="cursor:default">${icon('inventory_2', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${esc(m.item)}</b><span class="small body">${rs(m.amount)}${m.status === 'approved' ? (m.bill ? ' · bill added' : ' · add the bill photo') : ''}</span></span>${m.status === 'approved' && !m.bill ? `<label class="btn sec sm" style="width:auto" tabindex="0" role="button" data-keyclick>Add bill<input type="file" accept="image/*" class="sr" data-billfile="${m.id}"></label>` : `<span class="tag ${m.status === 'pending' ? 't-warn' : m.status === 'approved' ? 't-ok' : 't-sand'}">${m.status === 'pending' ? 'Waiting' : m.status === 'approved' ? 'Paid' : 'Declined'}</span>`}</div>`).join('')}
          ${g.quote ? `<div class="list-btn" style="cursor:default">${icon('request_quote', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>Quote ${rs(g.quote.amount)}</b><span class="small body">${esc(g.quote.desc.slice(0, 50))}…</span></span><span class="tag ${g.quote.status === 'pending' ? 't-warn' : g.quote.status === 'approved' ? 't-ok' : 't-sand'}">${g.quote.status === 'pending' ? 'Waiting' : g.quote.status === 'approved' ? 'Accepted' : 'Declined'}</span></div>` : ''}</div>` : ''}
        ${g.where === 'remote' ? '' : `<button class="sos" data-sheet="sheet-sos" aria-label="SOS: get help now">${icon('e911_emergency', 'fill')}SOS</button>`}
        ${pendingM.length || (g.quote && g.quote.status === 'pending') ? demoBox('the Partner', [pendingM.length ? demoBtn('rkPartnerOk', 'm', 'Approves the material') : '', g.quote && g.quote.status === 'pending' ? demoBtn('rkPartnerOk', 'q', 'Accepts the quote') + demoBtn('rkPartnerNo', 'q', 'Declines the quote') : ''].join('')) : ''}`,
      bar: g.where === 'remote' ? `<button class="btn" data-go="r-submit">${icon('upload')}Submit work</button>`
        : `<button class="btn" data-act="rkFinish" ${pendingM.length ? 'aria-disabled="true"' : ''} data-why="Wait for the Partner to answer your material request">${icon('task_alt')}Finish · enter completion code</button>`
    };
  },
  spec: {
    lead: 'R15–R17: the Rookie\'s working screen with the timer, Add material, Send quote (inspect and quote), Extra time (hourly), and finishing.',
    data: ['Timer from the start code; hourly bills in 15-min steps, minimum 1 h', 'Material requests: item, cost, photo; bill photo after approval', 'Quote: amount (≥ visit fee), description, photos'],
    behaviour: ['Add material / Send quote / Extra time → their sheets; the Partner answers in their app', 'Add bill → file picker after a material is paid', 'Finish → completion code (on-site); Submit work (remote)', 'SOS → SOS sheet'],
    fixture: ['Prototype controls stand in for the Partner\'s answers; the clock runs 30× faster'],
    validation: ['Finish blocked while a material request is waiting', 'Material: item 3+ characters, cost ₹1–₹50,000, photo required', 'Quote: at least the visit fee, description 20+ characters'],
    edge: ['Quote declined → finish with the visit fee only', 'Extra time declined → wrap up within paid time; the timer warns 10 min before']
  }
});
function rkClock(g) { if (!g || !g.startedAt) return '0:00'; let m = Math.floor((Date.now() - g.startedAt) / 60000 * 30); if (g.type === 'hourly') m = Math.max(60, Math.ceil(m / 15) * 15); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
ACT.rkFinish = () => { STATE.ui.rso = { v: '', left: setting('otpAttempts'), err: '' }; go('r-doneotp'); };
ACT.rkPartnerOk = k => { const g = curRg(); if (k === 'm') g.materials.filter(m => m.status === 'pending').forEach(m => m.status = 'approved'); else { g.quote.status = 'approved'; g.amount = g.quote.amount; } render(false); toast(k === 'm' ? 'Partner paid for the material' : 'Quote accepted · balance paid', 'check_circle'); };
ACT.rkPartnerNo = () => { const g = curRg(); g.quote.status = 'declined'; render(false); toast('Quote declined · you keep the visit fee', 'info'); };
document.addEventListener('change', e => { const el = e.target.closest('input[type=file][data-billfile]'); if (!el || !el.files[0]) return; const m = curRg().materials.find(x => x.id === el.dataset.billfile); m.bill = el.files[0].name; toast('Bill added to the receipt', 'receipt'); render(false); });
sheetDef('sheet-rmaterial', {
  render() {
    const u = STATE.ui.rmat || (STATE.ui.rmat = { item: '', cost: '', photo: null }); const c = Number(u.cost);
    const itemOk = u.item.trim().length >= 3, costOk = u.cost !== '' && c >= 1 && c <= 50000; const ok = itemOk && costOk && u.photo;
    return {
      title: 'Add material',
      body: `<p class="body" style="margin-top:0">The Partner approves and pays for it before you buy. 100% of it comes to you.</p>
        <div class="field"><label for="rm-i">Item</label><input class="input" id="rm-i" value="${esc(u.item)}" data-model="ui.rmat.item" placeholder="Copper wire 1.5 sq mm, 20 m">${u.item && !itemOk ? `<span class="err">${icon('error')}Name the item</span>` : ''}</div>
        <div class="field"><label for="rm-c">Cost</label><span class="money-in"><span>₹</span><input class="input" id="rm-c" inputmode="numeric" style="padding-left:26px" value="${esc(u.cost)}" data-model="ui.rmat.cost" placeholder="640"></span>${u.cost && !costOk ? `<span class="err">${icon('error')}Between ₹1 and ₹50,000</span>` : ''}</div>
        <div class="field"><span class="lbl">Photo of the item or price tag</span>${u.photo ? `<div class="row" style="gap:10px"><span style="width:96px">${photoImg(u.photo, 80)}</span><button class="link" data-act="rmatPhoto">Retake</button></div>` : `<button class="ph-add" style="height:80px" data-act="rmatPhoto">${icon('photo_camera')}<span>Take photo</span></button>`}</div>`,
      bar: `<button class="btn" data-act="rmatSend" ${ok ? '' : 'aria-disabled="true"'} data-why="Add the item, cost and a photo">Send to ${esc(curRg().partner.split(' ')[0])}</button>`
    };
  }
});
ACT.rmatPhoto = () => { STATE.ui.rmat.photo = { cat: curRg().cat, name: 'IMG_' + (2100 + Math.floor(Math.random() * 80)) + '.jpg' }; render(false); };
ACT.rmatSend = () => { const g = curRg(); const u = STATE.ui.rmat; g.materials.push({ id: 'rm' + Date.now() % 10000, item: u.item.trim(), amount: Number(u.cost), status: 'pending' }); STATE.ui.rmat = null; STATE.ui.sheet = null; toast('Sent for approval', 'send'); };
sheetDef('sheet-rquote', {
  render() {
    const g = curRg(); const u = STATE.ui.rq || (STATE.ui.rq = { amt: '', desc: '' }); const a = Number(u.amt);
    const aOk = u.amt !== '' && a >= g.amount && a <= 200000; const dOk = u.desc.trim().length >= 20;
    return {
      title: 'Send quote',
      body: `<p class="body" style="margin-top:0">The ${rs(g.amount)} visit fee is already paid and counts towards your quote.</p>
        <div class="field"><label for="rq-a">Total for the fix</label><span class="money-in"><span>₹</span><input class="input" id="rq-a" inputmode="numeric" style="padding-left:26px" value="${esc(u.amt)}" data-model="ui.rq.amt" placeholder="1450"></span>${u.amt && !aOk ? `<span class="err">${icon('error')}At least the ${rs(g.amount)} visit fee</span>` : u.amt ? `<span class="hint">Partner pays ${rs(a - g.amount)} more · you get ${rs(a - commissionOn(a))}</span>` : ''}</div>
        <div class="field"><label for="rq-d">What you'll do</label><textarea class="input" id="rq-d" rows="3" data-model="ui.rq.desc" placeholder="Replace the burnt MCB and rewire the kitchen socket line. Parts included.">${esc(u.desc)}</textarea>${u.desc && !dOk ? `<span class="err">${icon('error')}${20 - u.desc.trim().length} more characters</span>` : ''}</div>`,
      bar: `<button class="btn" data-act="rqSend" ${aOk && dOk ? '' : 'aria-disabled="true"'} data-why="Add an amount and what you'll do">Send quote</button>`
    };
  }
});
ACT.rqSend = () => { const g = curRg(); g.quote = { amount: Number(STATE.ui.rq.amt), desc: STATE.ui.rq.desc.trim(), status: 'pending' }; STATE.ui.rq = null; STATE.ui.sheet = null; toast('Quote sent', 'send'); };
sheetDef('sheet-rextra', {
  render() {
    const g = curRg(); const m = STATE.ui.rxm || 30; const rate = g.amount;
    return {
      title: 'Ask for extra time',
      body: `<p class="body" style="margin-top:0">Ask before you go over. The Partner pays for the extra time first.</p>
        <div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${[15, 30, 45, 60].map(x => `<button class="chip" aria-pressed="${m === x}" data-act="rxm" data-arg="${x}">${x} min · ${rs(Math.round(rate * x / 60))}</button>`).join('')}</div>`,
      bar: `<button class="btn" data-act="rxSend">Ask for ${m} min</button>`
    };
  }
});
ACT.rxm = x => { STATE.ui.rxm = +x; render(false); };
ACT.rxSend = () => { STATE.ui.sheet = null; toast(`Asked for ${STATE.ui.rxm || 30} more minutes`, 'send'); };

/* ---------- R18 Submit work (remote) ---------- */
screen('r-submit', {
  title: 'Submit work', group: 'Rookie · Work', phase: 2, ref: 'R18',
  enter() { STATE.mode = 'rookie'; },
  render() {
    let g = rgById(STATE.ui.rgView);
    if (!g || g.where !== 'remote') { g = rgById('rg-f3') || (() => { const f = feedById('f3'); const x = { id: 'rg-f3', feedId: 'f3', title: f.title, cat: f.cat, partner: f.partner, prating: f.prating, area: 'Remote', when: f.when, amount: f.price, pay: 'online', where: 'remote', type: 'fixed', status: 'in_progress', desc: f.desc, startedAt: Date.now(), events: [], materials: [], files: [] }; DATA.rookieGigs.unshift(x); return x; })(); STATE.ui.rgView = g.id; }
    g.files = g.files || []; const u = STATE.ui.sub || (STATE.ui.sub = { note: '', ms: 0 });
    const ok = g.files.length && u.note.trim().length >= 10;
    const ms = g.milestones || [];
    return {
      body: `<p class="body" style="margin-top:0;line-height:1.5">Upload what you made for <b>${esc(g.partner)}</b>, who has ${setting('autoApproveRemoteH')} h to approve or ask for changes (${setting('maxRevisions')} rounds).</p>
        ${ms.length ? `<div class="field"><span class="lbl">Milestone</span><div class="chips" style="margin:0;padding:0">${ms.map((m, i) => `<button class="chip" aria-pressed="${u.ms === i}" data-act="subMs" data-arg="${i}">${esc(m.title)} · ${rs(m.amount)}</button>`).join('')}</div></div>` : ''}
        <div class="field"><span class="lbl">Files</span><div class="col" style="gap:8px">${g.files.map((f, i) => `<div class="list-btn" style="cursor:default">${icon(/pdf/i.test(f.name) ? 'picture_as_pdf' : /png|jpe?g|webp/i.test(f.name) ? 'image' : 'description', '', 'color:var(--accent-text)')}<span class="col" style="flex:1;min-width:0"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</b><span class="small body">${f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB'}</span></span><button class="ib" style="width:36px;height:36px" data-act="subRemove" data-arg="${i}" aria-label="Remove ${esc(f.name)}">${icon('close', '', 'font-size:18px')}</button></div>`).join('')}
          <label class="ph-add" style="height:72px;flex-direction:row;gap:8px" tabindex="0" role="button" data-keyclick>${icon('upload_file')}<span>Add files (up to 25 MB each)</span><input type="file" multiple class="sr" data-subfile></label></div></div>
        <div class="field"><label for="sub-n">Note for the Partner</label><textarea class="input" id="sub-n" rows="3" maxlength="1000" data-model="ui.sub.note" placeholder="Cleaned startup apps, updated drivers, set up OneDrive backup. Restart once tonight.">${esc(u.note)}</textarea>${u.note && u.note.trim().length < 10 ? `<span class="err">${icon('error')}A few more words</span>` : ''}</div>`,
      bar: `<button class="btn" data-act="subSend" ${ok ? '' : 'aria-disabled="true"'} data-why="${g.files.length ? 'Add a short note' : 'Add at least one file'}">${icon('send')}Submit for review</button>`
    };
  },
  spec: {
    lead: 'R18 for remote gigs: upload deliverables, a note and (multi-day) the milestone it covers.',
    data: ['Files → <code>gig-media</code> storage', 'Sets status submitted and <code>auto_approve_at</code>'],
    behaviour: ['Add files → real multi-file picker; × removes one', 'Milestone chip picks which one this covers', 'Submit for review → My gigs, Active (waiting for the Partner)'],
    fixture: ['Files stay in the browser; nothing uploads'],
    validation: ['At least 1 file, each ≤ 25 MB; note ≥ 10 characters'],
    edge: ['Changes requested → back to Working with the Partner\'s note; rounds left shown', 'Deadline passed → submit still allowed until the Partner cancels']
  }
});
document.addEventListener('change', e => {
  const el = e.target.closest('input[type=file][data-subfile]'); if (!el || !el.files.length) return; const g = rgById(STATE.ui.rgView);
  [...el.files].forEach(f => { if (f.size > 25 * 1048576) toast(`${f.name} is over 25 MB`, 'error'); else g.files.push({ name: f.name, size: f.size }); }); el.value = ''; render(false);
});
ACT.subMs = i => { STATE.ui.sub.ms = +i; render(false); };
ACT.subRemove = i => { rgById(STATE.ui.rgView).files.splice(+i, 1); render(false); };
ACT.subSend = () => { const g = rgById(STATE.ui.rgView); g.status = 'submitted'; rkLog(g, 'Work submitted'); STATE.ui.sub = null; STATE.ui.rmTab = 'active'; go('r-mygigs'); toast(`Sent · ${g.partner} has ${setting('autoApproveRemoteH')} h to review`, 'send'); };

/* ---------- R20 Cash ---------- */
screen('r-cash', {
  title: 'Collect cash', group: 'Rookie · Work', phase: 3, ref: 'R20',
  enter() { STATE.mode = 'rookie'; },
  render() {
    let g = rgById(STATE.ui.rgView); if (!g || g.pay !== 'cash' || g.status !== 'cash_pending') { g = rgById('rg-cashdemo') || (DATA.rookieGigs.unshift({ id: 'rg-cashdemo', title: 'Fan regulator swap × 3', cat: 'electrical', partner: 'Kavitha N.', prating: 4.7, area: 'Velachery', address: '22 Taramani Link Rd, Velachery 600042', when: 'Sat 17 Oct · 8:00 am', amount: 297, pay: 'cash', where: 'onsite', type: 'fixed', status: 'cash_pending', events: [], materials: [] }), rgById('rg-cashdemo')); STATE.ui.rgView = g.id; }
    const u = STATE.ui.rcash || (STATE.ui.rcash = { other: false, amt: '' }); const com = commissionOn(g.amount); const bad = u.other && !(Number(u.amt) > 0);
    return {
      body: `<div class="col" style="align-items:center;text-align:center;gap:8px;padding-top:10px">${icon('payments', '', 'font-size:56px;color:var(--accent-text)')}<b class="h-d" style="font-size:22px">Collect cash from ${esc(g.partner)}</b><span class="money" style="font-size:40px">${rs(g.amount)}</span></div>
        <div class="card" style="margin-top:12px"><div class="kv"><span class="body">Cash you keep</span><b>${rs(g.amount)}</b></div><div class="kv"><span class="body">Commission from your wallet</span><b>−${rs(com)}</b></div><div class="kv"><span class="body">Wallet after this</span><b style="color:${walletBal() - com < 0 ? 'var(--danger)' : 'var(--ink)'}">${rs(walletBal() - com)}</b></div></div>
        <label class="check card" style="margin-top:12px"><input type="checkbox" data-model="ui.rcash.other" ${u.other ? 'checked' : ''}><span>I received a different amount</span></label>
        ${u.other ? `<div class="field" style="margin-top:8px"><label for="rc-a">Amount received</label><span class="money-in"><span>₹</span><input class="input" id="rc-a" inputmode="numeric" style="padding-left:26px" value="${esc(u.amt)}" data-model="ui.rcash.amt"></span>${bad && u.amt !== '' ? `<span class="err">${icon('error')}Enter the amount in rupees</span>` : '<span class="hint">If it doesn\'t match the Partner\'s amount, support reviews it</span>'}</div>` : ''}`,
      bar: `<button class="btn" data-act="rkCashOk" ${bad ? 'aria-disabled="true"' : ''} data-why="Enter the amount you received">I received ${rs(u.other && u.amt ? Number(u.amt) : g.amount)}</button>`
    };
  },
  spec: {
    lead: 'R20: the Rookie confirms the cash received. Both confirmations must match; the commission is then debited from the wallet.',
    data: ['<code>cash_confirmations</code> from both sides', 'Wallet ledger row for the commission (gig-rules §6)'],
    behaviour: ['I received ₹X: [matches] → completed, wallet debited, Earnings; [different] → disputed, support reviews'],
    fixture: ['The Partner is assumed to have confirmed the full amount'],
    validation: ['Different amount must be a positive number'],
    edge: [`Wallet below −${rs(setting('walletLimit'))} → cash gigs are hidden from the feed until topped up`]
  }
});
ACT.rkCashOk = () => {
  const g = rgById(STATE.ui.rgView); const u = STATE.ui.rcash; const amt = u.other && u.amt ? Number(u.amt) : g.amount; STATE.ui.rcash = null;
  if (amt !== g.amount) { g.status = 'cancelled'; rkLog(g, 'Cash mismatch · sent to support'); go('r-mygigs'); toast('Amounts differ · support will call you both', 'gavel'); return; }
  g.status = 'completed'; const com = commissionOn(g.amount); DATA.walletLedger.push([stamp(), `Commission on cash gig · ${g.title}`, -com]); rkLog(g, 'Cash confirmed');
  go('r-earnings', { jump: true }); toast(`Done · ${rs(com)} commission from your wallet`, 'celebration');
};

/* ---------- R21 Earnings ---------- */
screen('r-earnings', {
  title: 'Earnings', group: 'Rookie · Work', phase: 3, ref: 'R21', tabs: 'rookie',
  enter() { STATE.mode = 'rookie'; STATE.ui.erPeriod = STATE.ui.erPeriod || 'week'; },
  render() {
    const P = STATE.ui.erPeriod; const held = DATA.rookieGigs.filter(g => g.pay !== 'cash' && ['accepted', 'en_route', 'in_progress', 'submitted'].includes(g.status)).reduce((s, g) => s + g.amount - commissionOn(g.amount), 0);
    const week = DATA.payouts.filter(p => p[0] === 'Tomorrow').reduce((s, p) => s + p[2], 0) + 648;
    const month = week + 484 + 1056;
    const pending = DATA.payouts.filter(p => /Held/.test(p[3])).reduce((s, p) => s + p[2], 0);
    const bars = P === 'week' ? [['M', 648], ['T', 0], ['W', 0], ['T', 0], ['F', week - 648], ['S', 0], ['S', 0]] : [['W1', 308], ['W2', 1056], ['W3', 0], ['W4', 484], ['W5', 0], ['W6', week]];
    const max = Math.max(...bars.map(b => b[1]), 1);
    return {
      top: `<header class="top"><h1>Earnings</h1><button class="ib" data-go="r-wallet" aria-label="Wallet">${icon('account_balance_wallet')}</button></header>`,
      body: `<div class="seg" role="group" aria-label="Period">${[['week', 'This week'], ['month', 'This month']].map(([k, l]) => `<button aria-pressed="${P === k}" data-act="erPeriod" data-arg="${k}">${l}</button>`).join('')}</div>
        <div class="card" style="margin-top:12px"><span class="small muted" style="font-weight:800">EARNED ${P === 'week' ? 'THIS WEEK' : 'IN OCTOBER'}</span><b class="money" style="font-size:34px;display:block">${rs(P === 'week' ? week : month)}</b>
          <div class="bars" aria-hidden="true">${bars.map(([l, v]) => `<span><i style="height:${Math.round(v / max * 100)}%"></i><em>${l}</em></span>`).join('')}</div></div>
        <div class="row" style="gap:10px;margin-top:10px"><div class="card col" style="flex:1;gap:2px"><span class="small muted" style="font-weight:800">HELD</span><b class="money" style="font-size:20px">${rs(held)}</b><span class="small body">Booked gigs, paid by Partners</span></div>
          <button class="card col" style="flex:1;gap:2px;text-align:left;cursor:pointer;font:inherit;color:var(--ink)" data-go="r-wallet"><span class="small muted" style="font-weight:800">WALLET</span><b class="money" style="font-size:20px;color:${walletBal() < 0 ? 'var(--danger)' : 'var(--ink)'}">${rs(walletBal())}</b><span class="small body">Cash commissions ${icon('chevron_right', '', 'font-size:16px;vertical-align:-3px')}</span></button></div>
        ${pending ? `<div class="card row" style="margin-top:10px;background:var(--accent-soft);border-color:transparent">${icon('bolt', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${rs(pending)} arrives tomorrow</b><span class="small body">Or get it now for ₹${STATE.ui.instantFee || 10}</span></span><button class="btn sm" style="width:auto" data-sheet="sheet-instant">Get now</button></div>` : ''}
        <div class="sec-h"><h2>Payouts</h2><span class="small muted">HDFC ···· 4821</span></div>
        <div class="col" style="gap:8px">${DATA.payouts.map(([d, t, a, s]) => `<div class="list-btn" style="cursor:default">${icon(/Held/.test(s) ? 'schedule' : 'account_balance', '', `color:${/Held/.test(s) ? 'var(--warning)' : 'var(--success)'}`)}<span class="col" style="flex:1;min-width:0"><b>${esc(t)}</b><span class="small body">${esc(d)} · ${esc(s)}</span></span><b class="money">${rs(a)}</b></div>`).join('')}</div>`
    };
  },
  spec: {
    lead: 'R21: what the Rookie earned this week or month, money held for booked gigs, the wallet and payouts.',
    data: ['Earned: completed gigs after commission, plus materials', 'Held: online gigs booked but not completed', 'Payouts: Razorpay Route transfers settled to the bank (next working day)', 'Wallet: cash-commission ledger'],
    behaviour: ['This week / This month switches the totals and the chart', 'Wallet card or icon → Wallet', 'Get now → instant payout sheet'],
    fixture: ['All amounts are fixtures plus gigs completed in this session', 'Instant payout fee ₹10 is a sample; it depends on what Razorpay enables'],
    validation: ['None'],
    edge: ['Payout failed (bank rejected) → red row with "Update bank details"', 'No payout account → banner to add one before earnings can be released']
  }
});
ACT.erPeriod = p => { STATE.ui.erPeriod = p; render(false); };
sheetDef('sheet-instant', {
  render() {
    const pending = DATA.payouts.filter(p => /Held/.test(p[3])).reduce((s, p) => s + p[2], 0);
    return {
      title: 'Instant payout',
      body: `<div class="card"><div class="kv"><span class="body">Ready to release</span><b>${rs(pending)}</b></div><div class="kv"><span class="body">Instant payout fee</span><b>−₹10</b></div><div class="divider"></div><div class="kv" style="font-size:16px"><b>To HDFC ···· 4821 now</b><b class="money" style="font-size:20px">${rs(pending - 10)}</b></div></div><p class="hint">Usually within 30 minutes by IMPS. Free if you wait for the next working day.</p>`,
      bar: `<button class="btn" data-act="instantGo">Send ${rs(pending - 10)} now</button>`
    };
  }
});
ACT.instantGo = () => { DATA.payouts.forEach(p => { if (/Held/.test(p[3])) { p[0] = 'Today'; p[2] -= 10; p[3] = 'Instant payout · IMPS'; } }); STATE.ui.sheet = null; toast('Instant payout sent', 'bolt'); };

/* ---------- R22 Wallet ---------- */
screen('r-wallet', {
  title: 'Wallet', group: 'Rookie · Work', phase: 3, ref: 'R22',
  enter() { STATE.mode = 'rookie'; },
  render() {
    const b = walletBal(); const lim = setting('walletLimit');
    return {
      body: `<div class="card" style="background:var(--ink);color:var(--on-dark);border-color:var(--ink)"><span class="small" style="font-weight:800;color:var(--on-dark-muted)">WALLET BALANCE</span><b class="money" style="font-size:36px;display:block">${rs(b)}</b>
          <span class="small" style="color:var(--on-dark-muted)">Cash gigs pause below −${rs(lim)}</span><div class="meter" style="background:rgba(255,255,255,.15);margin-top:10px"><span style="width:${Math.max(4, Math.min(100, (b + lim) / (lim * 2) * 100))}%;background:${b < 0 ? 'var(--danger)' : 'var(--accent)'}"></span></div></div>
        <p class="small body" style="line-height:1.5">When a Partner pays you in cash, Fetchd's ${setting('commissionPct')}% commission is taken from this wallet. Top up by UPI to keep taking cash gigs.</p>
        <div class="sec-h"><h2>History</h2></div>
        <div class="col" style="gap:8px">${DATA.walletLedger.slice().reverse().map(([d, t, a]) => `<div class="list-btn" style="cursor:default">${icon(a < 0 ? 'remove_circle' : 'add_circle', '', `color:${a < 0 ? 'var(--danger)' : 'var(--success)'}`)}<span class="col" style="flex:1;min-width:0"><b>${esc(t)}</b><span class="small body">${esc(d)}</span></span><b class="money" style="color:${a < 0 ? 'var(--danger)' : 'var(--success)'}">${a < 0 ? '−' : '+'}${rs(Math.abs(a))}</b></div>`).join('')}</div>`,
      bar: `<button class="btn" data-sheet="sheet-topup">${icon('add')}Top up</button>`
    };
  },
  spec: {
    lead: 'R22: the cash-commission wallet with its ledger and UPI top-up.',
    data: ['<code>wallet_ledger</code>: commissions, top-ups, recoveries', `Limit: <code>wallet_negative_limit_paise</code> (sample ${rs(setting('walletLimit'))})`],
    behaviour: ['Top up → amount sheet → UPI (simulated) → ledger row and new balance'],
    fixture: ['Two ledger rows plus anything from this session'],
    validation: ['Top-up ₹100–₹10,000, whole rupees'],
    edge: ['Below the limit → cash gigs hidden from the feed and a banner on Find gigs', 'Recovery: a dispute refund can be recovered from future payouts and shows here']
  }
});
sheetDef('sheet-topup', {
  render() {
    const v = STATE.ui.topup ?? '200'; const n = Number(v); const ok = /^\d+$/.test(String(v)) && n >= 100 && n <= 10000;
    if (STATE.ui.sheetBusy) return { title: 'Top up', body: busyBody('Approve ' + rs(n) + ' in your UPI app…') };
    return {
      title: 'Top up wallet',
      body: `<div class="chips" style="flex-wrap:wrap;margin:0 0 12px;padding:0">${[200, 500, 1000].map(x => `<button class="chip" aria-pressed="${n === x}" data-act="topAmt" data-arg="${x}">${rs(x)}</button>`).join('')}</div>
        <div class="field"><label for="tp-a">Amount</label><span class="money-in"><span>₹</span><input class="input" id="tp-a" inputmode="numeric" style="padding-left:26px" value="${esc(v)}" data-model="ui.topup"></span>${v !== '' && !ok ? `<span class="err">${icon('error')}Between ₹100 and ₹10,000</span>` : '<span class="hint">Paid by UPI through Razorpay</span>'}</div>`,
      bar: `<button class="btn" data-act="topGo" ${ok ? '' : 'aria-disabled="true"'} data-why="Enter ₹100 to ₹10,000">Pay ${ok ? rs(n) : ''} by UPI</button>`
    };
  }
});
ACT.topAmt = x => { STATE.ui.topup = String(x); render(false); };
ACT.topGo = () => { const n = Number(STATE.ui.topup ?? '200'); payInSheet(`Wallet topped up by ${rs(n)}`, () => { DATA.walletLedger.push([stamp(), 'Top-up by UPI', n]); STATE.ui.topup = '200'; }); };
