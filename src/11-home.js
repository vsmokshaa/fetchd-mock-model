/* =========================================================
   HOME SCREENS — P1 Partner home, location, S12 Account, R10 Find gigs
   ========================================================= */
const STATUS_LABEL = {   // Partner-facing labels from the design guide
  posted: ['Finding a Rookie', 't-info'], accepted: ['Rookie assigned', 't-dark'], en_route: ['Rookie on the way', 't-acc'],
  in_progress: ['In progress', 't-info'], submitted: ['Ready to review', 't-warn'], completed: ['Done', 't-ok'],
  disputed: ['Under review', 't-bad'], cancelled: ['Cancelled', 't-sand'], expired: ['No Rookie found', 't-sand'], cash_pending: ['Waiting for payment', 't-warn']
};
function locChip() {
  const l = STATE.location;
  return `<button class="locchip" data-go="location" aria-label="Location: ${esc(l.label)}, ${esc(l.area)}. Change">
    ${icon('location_on', 'fill', 'color:var(--accent-text)')}<span class="col" style="text-align:left;min-width:0"><span class="small muted" style="font-weight:700;line-height:1.1">${esc(l.label)}</span><b style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.area)}, ${esc(DATA.areas.find(a => a.name === l.area)?.outside ? 'Coimbatore' : DATA.city)}</b></span>${icon('expand_more')}</button>`;
}
function taskCard(t, w = 168) {
  const c = cat(t.cat);
  return `<article class="tcard" style="width:${w}px">
    <button class="tc-hit" data-sheet="sheet-task" data-arg="${t.id}" aria-label="${esc(t.name)}, ${rs(t.price)}. Details">${art(t.cat, 96)}</button>
    ${t.mrp ? `<span class="tag t-acc" style="position:absolute;top:8px;left:8px">${Math.round((1 - t.price / t.mrp) * 100)}% off</span>` : ''}
    <div class="col" style="gap:2px;padding:8px 2px 0"><b style="font-size:14px;line-height:1.25;min-height:35px">${esc(t.name)}</b>
      <span class="small muted">${esc(c.name)} · ${esc(t.duration)}</span>
      <div class="row" style="justify-content:space-between;margin-top:6px;gap:6px"><span class="col"><b class="money" style="font-size:16px">${rs(t.price)}${t.type === 'hourly' ? '<span class="small muted"> /h</span>' : ''}</b>${t.mrp ? `<span class="strike">${rs(t.mrp)}</span>` : t.type === 'inspect' ? '<span class="small muted">visit fee</span>' : ''}</span>${addCtl(t.id)}</div></div></article>`;
}
screen('p-home', {
  title: 'Home', group: 'Partner · Home & browse', phase: 2, ref: 'P1', tabs: 'partner',
  enter() { STATE.mode = 'partner'; if (!this.seen) { this.seen = true; loadFor('p-home', 800); } },
  render() {
    const first = (STATE.user.name || 'Priya Raman').split(' ')[0];
    const loading = isLoading('p-home');
    const promo = DATA.promos;
    const gigs = DATA.partnerGigs.filter(g => !['completed', 'cancelled', 'expired'].includes(g.status));
    const fav = (STATE.user.iq.hire.cats || []).map(cat).filter(c => c && c.active !== false);   // from the interest questions
    const popular = DATA.tasks.filter(t => t.popular).sort((a, b) => fav.some(c => c.id === b.cat) - fav.some(c => c.id === a.cat));
    const regular = STATE.user.returning || STATE.user.firstGigDone;   // new Partners get the banner, regulars the + button
    const body = loading ? `${skel([['100%', 52, 4], ['100%', 150, 16]])}<div class="row" style="gap:10px;margin-top:20px">${skel([['80px', 84, 0]]).repeat(4)}</div><div class="row" style="gap:10px;margin-top:20px">${skel([['168px', 200, 0]]).repeat(2)}</div>` : `
      <button class="searchbar" data-go="p-search">${icon('search')}<span>Try "deep clean", "fan", "logo"</span></button>
      ${regular ? '<div style="height:12px"></div>' : `<button class="card row" data-go="p-post" style="width:100%;gap:12px;margin:12px 0 4px;background:var(--ink);color:#fff;border:0;text-align:left;cursor:pointer" aria-label="Post a gig">
        <span class="role-ic" style="background:var(--accent);color:var(--ink);flex:none">${icon('add')}</span>
        <span class="col" style="flex:1;gap:2px"><b class="h-d" style="font-size:18px">Post a gig</b><span class="small" style="color:var(--on-dark-muted)">${PRICE.draft().count ? `Continue your ${esc(PRICE.draft().cat.name)} draft or start a new one` : 'Pick what you need, set when and where, pay'}</span></span>${icon('chevron_right')}</button>`}
      <div class="carousel" id="promo" role="region" aria-roledescription="carousel" aria-label="Offers">
        ${promo.map((p, i) => `<button class="promo" style="background:${p.bg};color:${p.ink}" ${p.cat ? `data-go="p-category" data-catset="${p.cat}"` : 'data-sheet="sheet-promo"'} aria-label="${esc(p.title)}">
          <span class="col" style="gap:6px;flex:1;text-align:left"><span class="small" style="font-weight:800;opacity:.8;letter-spacing:.04em;text-transform:uppercase">${esc(p.kick)}</span><b class="h-d" style="font-size:22px;line-height:1.15">${esc(p.title)}</b><span class="small" style="opacity:.85">${esc(p.sub)}</span></span>
          ${icon(p.icon, '', 'font-size:64px;opacity:.9')}</button>`).join('')}
      </div>
      <div class="dots" aria-hidden="true">${promo.map((_, i) => `<span class="${i === STATE.ui.promo ? 'on' : ''}"></span>`).join('')}</div>
      ${gigs.length ? `<div class="sec-h"><h2>Active gigs</h2><button class="link" data-tab="p-mygigs">See all</button></div>
        <div class="hscroll">${gigs.map(g => { const r = rookie(g.rookie); const st = STATUS_LABEL[g.status]; return `<button class="actcard" data-go="p-gig" data-gig="${g.id}">
          <span class="tag ${st[1] === 't-dark' ? 't-acc' : st[1]}">${st[0]}</span><b style="font-size:15px;text-align:left">${esc(g.title)}</b><span class="small" style="color:var(--on-dark-muted);text-align:left">${esc(r ? r.name : g.match === 'choose' ? 'Applications open' : 'Offered to Rookies')} · ${esc(g.when)}</span></button>`; }).join('')}</div>` : ''}
      ${fav.length ? `<div class="sec-h"><h2>Picked for you</h2><span class="small muted">From your answers</span></div><div class="tiles">${fav.map(c => { const gr = grp(c.group);
        return `<button class="tile" data-go="p-category" data-catset="${c.id}" style="background:${gr.color}">${icon(c.icon, '', `font-size:28px;color:${gr.ink}`)}<span>${esc(c.name)}</span></button>`; }).join('')}</div>` : ''}
      ${DATA.groups.map(gr => `<div class="sec-h"><h2>${esc(gr.name)}</h2></div><div class="tiles">${DATA.categories.filter(c => c.active !== false).filter(c => c.group === gr.id).map(c =>
        `<button class="tile" data-go="p-category" data-catset="${c.id}" style="background:${gr.color}">${icon(c.icon, '', `font-size:28px;color:${gr.ink}`)}<span>${esc(c.name)}</span></button>`).join('')}</div>`).join('')}
      <div class="sec-h"><h2>Popular near you</h2><span class="small muted">GST included</span></div>
      <div class="hscroll">${popular.map(t => taskCard(t)).join('')}</div>
      <div class="sec-h"><h2>Book again</h2></div>
      <div class="col" style="gap:8px">${DATA.pastRookies.map(id => { const r = rookie(id); return `<button class="list-btn" data-go="p-rookie" data-rk="${r.id}">${avatar(r)}<span class="col" style="flex:1;gap:2px"><b>${esc(r.name)}</b><span class="small body">${esc(cat(r.cats[0]).name)} · ★ ${r.rating} · ${r.gigs} gigs</span></span><span class="tag t-sand">Book again</span></button>`; }).join('')}</div>
      <div style="height:${(PRICE.draft().count ? 84 : 8) + (regular ? 68 : 0)}px"></div>`;
    return {
      top: `<header class="top">${locChip()}<span style="flex:1"></span><button class="ib" data-go="notifications" aria-label="Notifications, 2 unread">${icon('notifications')}<span class="badge"></span></button></header>`,
      body: body + (PRICE.draft().count && !loading ? `<div class="floatbar">${draftBar()}</div>` : '')
        + (regular && !loading ? `<button class="fab ${PRICE.draft().count ? 'up' : ''}" data-go="p-post" aria-label="Post a gig">${icon('add')}</button>` : ''),
      scrollStyle: ''
    };
  },
  after() { const c = $('#promo'); if (c) c.addEventListener('scroll', () => { const i = Math.round(c.scrollLeft / (c.clientWidth * .88)); if (i !== STATE.ui.promo) { STATE.ui.promo = i; document.querySelectorAll('.dots span').forEach((d, k) => d.classList.toggle('on', k === i)); } }, { passive: true }); },
  spec: {
    lead: 'The Partner\'s landing screen (P1). Everything here leads into building a gig draft, the prototype\'s "cart".',
    data: ['Location chip: selected address from shared state (<code>STATE.location</code>), saved addresses from <code>addresses</code>', 'Promo carousel: <code>DATA.promos</code> (marketing content table in the real app)', 'Active gigs: the Partner\'s gigs not in a terminal status, with design-guide status labels', 'Category tiles: <code>categories</code> grouped Everyday, Skilled trades, Tech, Creative', 'Popular near you: task templates flagged popular, with price, struck-through original and discount', 'Book again: Rookies from the Partner\'s completed gigs'],
    behaviour: ['Location chip → Location selection (returns here with the new area)', 'Search bar → Search', 'Post a gig: [new Partner] → banner under search; [returning, or has posted a gig] → floating + button at the bottom right instead. Both open Post a gig step 1','Promo → its category, or the first-gig offer sheet', 'Tile → Category page', 'Task card image → task detail sheet; Add → adds to the draft and shows a toast; then a − n + stepper', 'Active gig → its gig detail', 'Book again → Rookie profile', 'Sticky draft bar (once something is added) → Gig draft', 'Bell → Notifications'],
    fixture: ['All tiles, tasks, prices, promos and Rookies are fixtures from <code>DATA</code>', 'Skeleton shows for 0.8 s on first visit to mimic loading'],
    validation: ['A draft holds one category. Adding a task from another category asks to start a new draft (sheet)'],
    edge: ['New Partner: Active gigs and Book again are hidden', 'Area with no Rookies for a category: tile still shows; the draft hits "cannot fulfil" on Continue', 'Offline: cached home shows with the offline banner (see States)']
  }
});
ACT.noop = () => { };
/* data-catset / data-rk / data-gig on a [data-go] element set shared state before navigating */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-go]'); if (!el || !e.target.closest('#frame')) return;
  if (el.dataset.catset) STATE.ui.catView = el.dataset.catset;
  if (el.dataset.rk) STATE.ui.rookieView = el.dataset.rk;
  if (el.dataset.gig) STATE.ui.gigView = el.dataset.gig;
}, true);

/* Location selection */
screen('location', {
  title: 'Choose location', group: 'Partner · Home & browse', phase: 2, ref: 'P19',
  render() {
    const q = (STATE.ui.locq || '').trim().toLowerCase();
    const res = q ? DATA.areas.filter(a => a.name.toLowerCase().includes(q) || a.pin.startsWith(q)) : [];
    const detecting = STATE.ui.detecting;
    return {
      body: `<div class="field" style="margin-bottom:10px"><label for="locq" class="sr">Search area or pincode</label>
          <div class="searchbar" style="cursor:text">${icon('search')}<input id="locq" class="bare" placeholder="Search area or 6-digit pincode" value="${esc(STATE.ui.locq || '')}" data-model="ui.locq" autocomplete="off"></div></div>
        ${q ? `<div class="col" style="gap:8px">${res.length ? res.map(a => `<button class="list-btn" data-act="pickArea" data-arg="${esc(a.name)}">${icon('location_on')}<span class="col" style="flex:1"><b>${esc(a.name)}</b><span class="small body">${esc(a.outside ? 'Coimbatore' : DATA.city)} ${a.pin}</span></span>${a.outside ? '<span class="tag t-warn">Remote only</span>' : ''}</button>`).join('')
          : `<div class="empty">${icon('wrong_location', '', 'font-size:40px;color:var(--muted)')}<b>No area matches "${esc(STATE.ui.locq)}"</b><span class="small body">Try the area name, like Adyar, or a 6-digit pincode.</span></div>`}</div>` : `
        <button class="list-btn" data-act="useCurrent" ${detecting ? 'aria-busy="true"' : ''}>${icon(detecting ? 'progress_activity' : 'my_location', detecting ? 'spin' : '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${detecting ? 'Finding you…' : 'Use current location'}</b><span class="small body">Needs location permission</span></span></button>
        <div class="sec-h"><h2>Saved addresses</h2><button class="link" data-sheet="sheet-address">${icon('add')}Add new</button></div>
        <div class="col" style="gap:8px">${STATE.savedAddresses.map(a => `<button class="list-btn" data-act="pickAddress" data-arg="${a.id}" aria-pressed="${STATE.location.addressId === a.id}">${icon(a.label === 'Home' ? 'home' : 'apartment')}<span class="col" style="flex:1;min-width:0"><b>${esc(a.label)}</b><span class="small body" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.line)}, ${esc(a.area)} ${a.pin}</span></span>${STATE.location.addressId === a.id ? icon('check_circle', 'fill', 'color:var(--success)') : ''}</button>`).join('')}</div>
        <div class="sec-h"><h2>Popular areas</h2></div>
        <div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${DATA.areas.filter(a => !a.outside).map(a => `<button class="chip" data-act="pickArea" data-arg="${esc(a.name)}">${esc(a.name)}</button>`).join('')}</div>
        <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:18px">${icon('info')}<span>On-site gigs are in ${DATA.city} during the pilot. Remote gigs work anywhere in India.</span></div>`}`
    };
  },
  spec: {
    lead: 'Shared location picker. Opened from Home, Where and when, and Rookie work area; it always returns to the screen that opened it.',
    data: ['Saved addresses: <code>addresses</code> for this Partner', 'Areas and pincodes: launch-city area list (Google or Ola Maps autocomplete in the app)', 'Current location: device GPS reverse-geocoded to an area'],
    behaviour: ['Use current location → detects (simulated 1 s), sets Velachery, goes back', 'Saved address → sets it and goes back', 'Area chip or search result → sets the area and goes back', 'Add new → address sheet (label, flat and street, area, pincode)'],
    fixture: ['GPS is simulated; it always finds Velachery', 'Area list is a fixture of 6 Chennai areas plus Coimbatore to show the outside-city case'],
    validation: ['Search matches area names or pincode prefixes live', 'New address: pincode must be 6 digits and in the area list'],
    edge: ['No match → empty state with a hint', 'Outside the launch city → tagged "Remote only"; on-site drafts there hit "cannot fulfil"', 'Location permission denied → explain why and link to settings (States page)']
  }
});
function setLocation(area, extra = {}) {
  const a = DATA.areas.find(x => x.name === area);
  STATE.location = { area, pin: a ? a.pin : '', addressId: null, label: 'Selected area', line: '', ...extra };
  STATE.ui.locq = '';
  toast(`Location set to ${area}`, 'location_on');
  if (NAV.trail.length) back(); else go('p-home', { jump: true });
}
ACT.pickArea = area => setLocation(area);
ACT.pickAddress = id => { const a = STATE.savedAddresses.find(x => x.id === id); setLocation(a.area, { addressId: a.id, label: a.label, line: a.line, pin: a.pin }); };
ACT.useCurrent = () => { STATE.ui.detecting = true; render(false); setTimeout(() => { STATE.ui.detecting = false; setLocation('Velachery', { label: 'Current location', line: 'Near Phoenix MarketCity, Velachery Main Rd' }); }, 1000); };
sheetDef('sheet-address', {
  render() {
    const f = STATE.ui.newAddr || (STATE.ui.newAddr = { label: 'Home', line: '', area: 'Velachery', pin: '' });
    const pinOk = /^\d{6}$/.test(f.pin); const area = DATA.areas.find(a => a.pin === f.pin);
    const lineOk = f.line.trim().length >= 6;
    const ok = pinOk && lineOk && area;
    return {
      title: 'Add address',
      body: `<div class="field"><span class="lbl">Save as</span><div class="chips" style="margin:0;padding:0">${['Home', 'Work', 'Other'].map(l => `<button class="chip" aria-pressed="${f.label === l}" data-act="addrLabel" data-arg="${l}">${l}</button>`).join('')}</div></div>
        <div class="field"><label for="ad-line">Flat, building, street</label><input class="input" id="ad-line" value="${esc(f.line)}" data-model="ui.newAddr.line" placeholder="Flat 3B, Lotus Apartments, 14 2nd Main Rd" aria-invalid="${f.line.length > 0 && !lineOk}">${f.line.length > 0 && !lineOk ? `<span class="err">${icon('error')}Add the flat and street</span>` : ''}</div>
        <div class="field"><label for="ad-pin">Pincode</label><input class="input" id="ad-pin" inputmode="numeric" maxlength="6" value="${esc(f.pin)}" data-model="ui.newAddr.pin" placeholder="600042" aria-invalid="${f.pin.length === 6 && !area}">
          ${f.pin.length === 6 ? (area ? `<span class="hint" style="color:var(--success);font-weight:700">${icon('check', '', 'font-size:16px;vertical-align:-3px')} ${esc(area.name)}</span>` : `<span class="err">${icon('error')}We don't cover this pincode yet</span>`) : `<span class="hint">6 digits</span>`}</div>
        <div class="maps" role="img" aria-label="Map preview with a pin">${icon('location_on', 'fill', 'font-size:36px;color:var(--danger)')}<span class="small" style="position:absolute;bottom:8px;left:10px;background:var(--surface);padding:4px 8px;border-radius:8px;font-weight:700">Drag the pin to your gate</span></div>`,
      bar: `<button class="btn" data-act="saveAddr" ${ok ? '' : 'aria-disabled="true"'} data-why="Add the street and a covered pincode">Save address</button>`
    };
  }
});
ACT.addrLabel = l => { STATE.ui.newAddr.label = l; render(false); };
ACT.saveAddr = () => {
  const f = STATE.ui.newAddr; const area = DATA.areas.find(a => a.pin === f.pin);
  const id = 'ad-' + Date.now(); STATE.savedAddresses.push({ id, label: f.label, line: f.line.trim(), area: area.name, pin: f.pin });
  STATE.ui.newAddr = null; STATE.ui.sheet = null;
  ACT.pickAddress(id);
};

/* S12 Account */
screen('account', {
  title: 'Account', group: 'Shared', phase: 1, ref: 'S12', tabs: 'mode',
  render() {
    const u = STATE.user; const rk = STATE.mode === 'rookie';
    const row = (ic, t, s, attrs) => `<button class="list-btn" ${attrs}>${icon(ic)}<span class="col" style="flex:1"><b>${t}</b>${s ? `<span class="small body">${s}</span>` : ''}</span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`;
    return {
      top: `<header class="top"><h1>Account</h1></header>`,
      body: `<div class="card row" style="gap:14px">${u.photo || u.name ? `<span class="av" style="width:56px;height:56px;font-size:20px;background:var(--accent-soft);color:var(--accent-text)">${esc(initials(u.name || 'Priya Raman'))}</span>` : ''}
          <div class="col" style="flex:1;gap:2px"><b style="font-size:17px">${esc(u.name || 'Priya Raman')}</b><span class="small body">+91 ${esc((u.phone || DATA.returningPhone).replace(/(\d{5})(\d{5})/, '$1 $2'))}</span><span class="small body">★ 4.9 as Partner${STATE.rookie && STATE.rookie.verified ? ' · ★ 4.8 as Rookie' : ''}</span></div></div>
        <div class="field" style="margin-top:14px"><span class="lbl">Mode</span><div class="seg" role="group" aria-label="Mode"><button aria-pressed="${!rk}" data-act="mode" data-arg="partner">${icon('work', '', 'font-size:18px;vertical-align:-4px')} Partner · hiring</button><button aria-pressed="${rk}" data-act="mode" data-arg="rookie">${icon('payments', '', 'font-size:18px;vertical-align:-4px')} Rookie · earning</button></div>
          ${!rk && !(STATE.rookie && STATE.rookie.verified) ? '<span class="hint">Rookie mode opens after a one-time verification (about 15 minutes).</span>' : ''}</div>
        <div class="col" style="gap:8px">
          ${rk ? row('verified_user', 'Verification', STATE.rookie && STATE.rookie.verified ? 'All steps complete' : 'Finish to start earning', 'data-go="r-status"') + row('account_balance', 'Payout account', STATE.rookie.accountLast4 ? `${esc(STATE.rookie.bankName)} ···· ${esc(STATE.rookie.accountLast4)}, name matched` : 'HDFC Bank ···· 4821, name matched', 'data-go="r-bank"') + row('gpp_maybe', 'Strikes and standing', (n => n ? `${n} strike${n > 1 ? 's' : ''} in the last 30 days` : 'No strikes in the last 30 days')(STATE.rookie.strikeDemo || 0), 'data-go="r-strikes"') + row('badge', 'Public profile', 'What Partners see', 'data-go="p-rookie" data-rk="rk-arun"')
          : row('home_pin', 'Addresses', `${STATE.savedAddresses.length} saved`, 'data-go="location"') + row('receipt_long', 'Business details for GST invoices', u.gstin ? esc(u.business) : 'Optional: business name and GSTIN', 'data-sheet="sheet-gst"')}
          ${row('emergency', 'Emergency contact', 'Used by SOS during on-site gigs', 'data-sheet="sheet-emergency"')}
          ${row('help', 'Help and support', 'FAQ, chat with us, grievance officer', 'data-go="help"')}
          ${row('description', 'Terms, privacy and refunds', 'Policies you agreed to', 'data-go="ref-decisions"')}
        </div>
        <div class="col" style="gap:8px;margin-top:16px">
          <button class="btn sec" data-act="logout">${icon('logout')}Log out</button>
          <button class="link" data-sheet="sheet-delete" style="color:var(--danger);justify-content:center">Delete account</button></div>`
    };
  },
  spec: {
    lead: 'One Account screen for both modes (S12). The rows change with the mode.',
    data: ['Profile and both ratings (kept separately per mode)', 'Partner: addresses, optional business name + GSTIN for invoices', 'Rookie: verification, payout account, strikes, public profile', 'Emergency contact (used by SOS)'],
    behaviour: ['Mode toggle → Partner Home; or by guard: [Rookie, not verified] → Rookie intro; [Rookie, verified] → Find gigs', 'Rows open their screens or sheets', 'Log out → I am a, with an empty stack', 'Delete account → confirmation sheet (DPDP: profile anonymised, money records kept)'],
    fixture: ['Ratings, bank and strikes are fixtures'],
    validation: ['GSTIN: 15 characters in the GST format', 'Emergency contact: name and a valid Indian mobile'],
    edge: ['Suspended account: read-only, with an appeal link (States page)', 'Delete is blocked while a gig is active or money is held']
  }
});
STATE.rookie = { verified: false, skills: [], steps: {} };
ACT.mode = m => {
  if (m === 'partner') { STATE.mode = 'partner'; go('p-home', { jump: true }); return; }
  if (!STATE.rookie.verified) { go('r-intro', { jump: true }); return; }   // guard: Rookie mode locked before KYC
  STATE.mode = 'rookie'; go('r-find', { jump: true });
};
ACT.logout = () => { STATE.user = { ...STATE.user, signedIn: false, phone: '', consent: false }; go('welcome', { jump: true }); toast('Logged out', 'logout'); };
sheetDef('sheet-delete', {
  render() {
    const active = DATA.partnerGigs.filter(g => !g.demo && ['posted', 'accepted', 'en_route', 'in_progress', 'submitted', 'cash_pending', 'disputed'].includes(g.status)).length;
    return {
      title: 'Delete account?',
      body: `<p class="body" style="line-height:1.55;margin-top:0">Your profile, photos and chats are removed. Payment records stay for 8 years, as Indian tax law requires.</p>
        ${active ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E">${icon('warning')}<span>You have ${active} active ${active === 1 ? 'gig' : 'gigs'}. Finish or cancel them first.</span></div>` : ''}`,
      bar: `<button class="btn danger" ${active ? 'aria-disabled="true"' : ''} data-why="Finish or cancel your active gigs first" data-act="noop">Delete my account</button><button class="btn sec" data-act="closeSheet">Keep my account</button>`
    };
  }
});
sheetDef('sheet-emergency', {
  render() {
    const f = STATE.ui.em || (STATE.ui.em = { name: 'Lakshmi', phone: '9840098400', rel: 'Sister' });
    const ok = f.name.trim().length > 1 && phoneOk(f.phone);
    return {
      title: 'Emergency contact',
      body: `<p class="body" style="margin-top:0">If you press SOS during an on-site gig, we text this person your live location.</p>
        <div class="field"><label for="em-n">Name</label><input class="input" id="em-n" value="${esc(f.name)}" data-model="ui.em.name"></div>
        <div class="field"><label for="em-p">Mobile</label><input class="input" id="em-p" inputmode="numeric" maxlength="10" value="${esc(f.phone)}" data-model="ui.em.phone" aria-invalid="${f.phone.length === 10 && !phoneOk(f.phone)}">${f.phone && !phoneOk(f.phone) ? `<span class="err">${icon('error')}10-digit Indian mobile</span>` : ''}</div>
        <div class="field"><label for="em-r">Relationship</label><select class="input" id="em-r" data-model="ui.em.rel">${['Sister', 'Brother', 'Parent', 'Spouse', 'Friend'].map(x => `<option ${x === f.rel ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`,
      bar: `<button class="btn" data-act="saveEm" ${ok ? '' : 'aria-disabled="true"'} data-why="Add a name and a valid mobile">Save</button>`
    };
  }
});
ACT.saveEm = () => { closeSheet(); toast('Emergency contact saved', 'emergency'); };
sheetDef('sheet-gst', {
  render() {
    const u = STATE.user; const g = (u.gstinDraft ?? u.gstin ?? '').toUpperCase();
    const ok = !g || /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g);
    return {
      title: 'Business details',
      body: `<p class="body" style="margin-top:0">Optional. Add these to get GST invoices on your receipts. Full business accounts come after the pilot.</p>
        <div class="field"><label for="gb">Business name</label><input class="input" id="gb" value="${esc(u.business)}" data-model="user.business" placeholder="Lakshmi Textiles"></div>
        <div class="field"><label for="gg">GSTIN</label><input class="input" id="gg" maxlength="15" value="${esc(g)}" data-model="user.gstinDraft" placeholder="33ABCDE1234F1Z5" style="text-transform:uppercase" aria-invalid="${!ok}">${!ok ? `<span class="err">${icon('error')}GSTIN is 15 characters, like 33ABCDE1234F1Z5</span>` : '<span class="hint">Tamil Nadu GSTINs start with 33</span>'}</div>`,
      bar: `<button class="btn" data-act="saveGst" ${ok ? '' : 'aria-disabled="true"'} data-why="Fix the GSTIN format">Save</button>`
    };
  }
});
ACT.saveGst = () => { STATE.user.gstin = (STATE.user.gstinDraft || '').toUpperCase(); closeSheet(); toast('Business details saved', 'receipt_long'); };

/* R10 Find gigs (Rookie home) */
screen('r-find', {
  title: 'Find gigs', group: 'Rookie · Work', phase: 2, ref: 'R10', tabs: 'rookie',
  enter() { STATE.mode = 'rookie'; if (!STATE.rookie.verified) { STATE.rookie.verified = true; STATE.rookie.demo = true; } loadFor('r-find', 700); },
  render() {
    const f = STATE.ui.feedCat || 'all'; const view = STATE.ui.feedView || 'list'; const fav = STATE.user.iq.earn.cats || [];
    const F = STATE.ui.filters || {};
    const items = DATA.rookieFeed.filter(g => (f === 'all' || (f === 'remote' ? g.where === 'remote' : cat(g.cat).group === f))
      && (!F.where || F.where === 'any' || g.where === F.where) && (!F.mode || F.mode === 'any' || g.mode === F.mode) && (!F.pay || F.pay === 'any' || g.pay === F.pay)
      && (g.km == null || !F.km || g.km <= F.km) && (!F.when || F.when === 'any' || (F.when === 'today' ? g.dayIdx === 0 : g.dayIdx <= 6))
      && !(DATA.rookieGigs || []).some(x => x.feedId === g.id)
      && !((STATE.rookie.onsitePaused || STATE.rookie.where === 'remote') && g.where !== 'remote'))   // guard: on-site paused until the background check clears
      .sort((a, b) => fav.includes(b.cat) - fav.includes(a.cat));                                       // interest answers first; stable otherwise
    const loading = isLoading('r-find');
    const R = STATE.rookie; const review = R.demo ? [] : ['selfie', 'bank'].filter(k => (R.steps || {})[k] === 'review').map(k => k === 'selfie' ? 'selfie check' : 'payout details');
    const cards = items.map(g => { const c = cat(g.cat); const t = tone(c.group); return `<button class="fcard" data-go="r-gig" data-feed="${g.id}" aria-label="${esc(g.title)}, ${rs(g.price)}, ${esc(g.when)}">
        <div style="position:relative">${art(g.cat, g.where === 'remote' ? 92 : 128)}<span class="tag ${g.mode === 'instant' ? 't-dark' : 't-info'}" style="position:absolute;top:8px;right:8px">${g.mode === 'instant' ? 'Instant' : 'Choose'}</span>${g.pay === 'cash' ? '<span class="tag t-acc" style="position:absolute;bottom:8px;right:8px">Cash</span>' : ''}</div>
        <span class="col" style="gap:3px;padding:10px 10px 12px;text-align:left"><b style="font-size:14px;line-height:1.25">${esc(g.title)}</b><b class="money" style="font-size:17px">${rs(g.price)}${g.inspect ? '<span class="small muted"> visit</span>' : ''}</b><span class="small muted">${g.km != null ? `${esc(g.area)} · ${g.km} km` : 'Remote'} · ${esc(g.when)}</span></span></button>`; });
    const colA = cards.filter((_, i) => i % 2 === 0).join(''), colB = cards.filter((_, i) => i % 2 === 1).join('');
    return {
      top: `<header class="top"><span class="col" style="flex:1;min-width:0"><span class="small muted" style="font-weight:700">Vanakkam, ${esc((STATE.user.name || 'Arun Kumar').split(' ')[0])}</span><b style="font-size:16px">${icon('location_on', 'fill', 'font-size:18px;color:var(--accent-text);vertical-align:-3px')} ${STATE.rookie.where === 'remote' ? 'Remote gigs only' : `${esc(STATE.rookie.area || 'Velachery')} · within ${STATE.rookie.radius || setting('maxRadiusKm')} km`}</b></span>
        <button class="ib" data-act="feedView" aria-label="${view === 'list' ? 'Map view' : 'List view'}">${icon(view === 'list' ? 'map' : 'view_agenda')}</button><button class="ib" data-sheet="sheet-filters" aria-label="Filters">${icon('tune')}</button></header>`,
      body: `<div class="chips" role="group" aria-label="Quick filters" style="margin-bottom:12px">${[['all', 'All'], ['everyday', 'Everyday'], ['trades', 'Trades'], ['tech', 'Tech'], ['creative', 'Creative'], ['remote', 'Remote']].map(([id, l]) => `<button class="chip" aria-pressed="${f === id}" data-act="feedCat" data-arg="${id}">${l}</button>`).join('')}</div>
        ${STATE.rookie.demo ? `<div class="notice" style="background:var(--success-soft);color:#23603D;margin-bottom:12px">${icon('verified', 'fill')}<span>Demo Rookie Arun: verified, electrician licence approved, background check clear.</span></div>` : ''}
        ${review.length ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-bottom:12px">${icon('hourglass_top')}<span>Your ${review.join(' and ')} ${review.length === 1 ? 'is' : 'are'} in review. You can browse and apply now; we'll notify you when ${review.length === 1 ? 'it\'s' : 'they\'re'} approved.</span></div>` : ''}
        ${STATE.rookie.onsitePaused ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-bottom:12px">${icon('hourglass_top')}<span>On-site gigs unlock when your background check clears. Remote gigs are open now.</span><button class="btn sec sm" data-go="r-bgcheck" style="flex:none">Status</button></div>` : ''}
        ${loading ? `<div class="masonry"><div>${skel([['100%', 200, 0], ['100%', 160]])}</div><div>${skel([['100%', 150, 0], ['100%', 210]])}</div></div>`
          : view === 'map' ? feedMap(items) : items.length ? `<div class="masonry"><div>${colA}</div><div>${colB}</div></div>` : `<div class="empty">${icon('search_off', '', 'font-size:40px;color:var(--muted)')}<b>No gigs here right now</b><span class="small body">New gigs usually come in the morning. Turn on alerts or widen your filters.</span><button class="btn sec sm" data-act="feedCat" data-arg="all">Show all gigs</button></div>`}`
    };
  },
  spec: {
    lead: 'The Rookie\'s landing screen (R10): only gigs this Rookie is eligible for, in a Pinterest-style two-column feed.',
    data: ['Feed: <code>gigs_for_rookie()</code> applying the 7 eligibility rules (verified, approved skill, within radius and background clear for on-site, licence, wallet above limit for cash, no overlapping booking, not own gig)', 'Order: on-site by distance then start time; remote newest first', 'Each card: price, distance, slot, Instant or Choose, Cash tag'],
    behaviour: ['Quick chips filter by group or Remote instantly', 'Map icon toggles a map view with price pins', 'Filters icon → filters sheet', 'Card → Gig preview (area only until accepted)'],
    fixture: ['Six feed gigs and the demo Rookie (Arun, verified) are fixtures', 'Opening this screen directly marks the demo Rookie as verified so the feed shows'],
    validation: ['None on this screen'],
    edge: ['Empty feed → empty state with "Show all gigs"', 'Wallet below the limit → cash gigs hidden and a top-up banner', 'Suspended → feed replaced by the standing screen']
  }
});
function feedMap(items) {
  const pos = [[62, 120], [150, 70], [250, 160], [90, 250], [220, 300], [300, 90]];
  return `<div class="maps" style="height:520px" role="img" aria-label="Map of ${items.length} gigs near Velachery">
    <div class="road" style="top:180px;transform:rotate(-8deg)"></div><div class="road" style="top:360px;transform:rotate(5deg)"></div><div class="road v" style="left:170px;transform:rotate(10deg)"></div>
    <span class="me" style="left:170px;top:230px"></span>
    ${items.filter(g => g.km != null).map((g, i) => `<button class="pin" data-go="r-gig" data-feed="${g.id}" style="left:${pos[i % 6][0]}px;top:${pos[i % 6][1]}px">${rs(g.price)}</button>`).join('')}
    <span class="small" style="position:absolute;left:10px;bottom:10px;background:var(--surface);padding:6px 10px;border-radius:10px;font-weight:700">Remote gigs show in the list</span></div>`;
}
ACT.feedCat = c => { STATE.ui.feedCat = c; render(false); };
ACT.feedView = () => { STATE.ui.feedView = STATE.ui.feedView === 'map' ? 'list' : 'map'; render(false); };
document.addEventListener('click', e => { const el = e.target.closest('[data-feed]'); if (el && e.target.closest('#frame')) STATE.ui.feedView_gig = el.dataset.feed; }, true);
