/* =========================================================
   PHASE 2 — Search, Category, Rookie profile (provider page), Gig draft (cart), Cannot fulfil
   ========================================================= */
const covers = (area, c) => { const cc = cat(c); if (cc.where.length === 1 && cc.where[0] === 'remote') return true; return (DATA.coverage[area] || []).includes(c); };
const rookiesFor = (area, c) => DATA.rookies.filter(r => r.cats.includes(c) && (cat(c).where.includes('remote') && !cat(c).where.includes('onsite') ? true : r.area === area || (r.km != null && r.km <= setting('maxRadiusKm'))));
function taskRow(t) {
  return `<div class="trow"><button class="tr-hit" data-sheet="sheet-task" data-arg="${t.id}" aria-label="${esc(t.name)} details">${art(t.cat, 72, 'width:72px;flex:none')}
      <span class="col" style="flex:1;min-width:0;gap:2px;text-align:left"><b style="font-size:15px;line-height:1.25">${esc(t.name)}</b><span class="small muted">${esc(t.duration)}${t.type === 'inspect' ? ' · visit fee, quote after' : t.type === 'hourly' ? ' · per hour' : ''}</span>
      <span class="row" style="gap:6px"><b class="money" style="font-size:16px">${rs(t.price)}</b>${t.mrp ? `<span class="strike">${rs(t.mrp)}</span><span class="tag t-ok" style="height:20px;font-size:11px">${Math.round((1 - t.price / t.mrp) * 100)}% off</span>` : ''}</span></span></button>
    <span style="flex:none;align-self:center">${addCtl(t.id)}</span></div>`;
}

/* Search */
screen('p-search', {
  title: 'Search', group: 'Partner · Home & browse', phase: 2, ref: 'P1',
  enter() { loadFor('p-search', 450); },
  after() { const i = $('#sq'); i && i.focus(); },
  render() {
    const q = (STATE.ui.search || '').trim().toLowerCase(); const sec = STATE.ui.searchSection;
    const inSec = c => sec === 'all' || cat(c).group === sec;
    const tasks = q ? DATA.tasks.filter(t => inSec(t.cat) && (t.name.toLowerCase().includes(q) || cat(t.cat).name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q))) : [];
    const cats = q ? DATA.categories.filter(c => c.active !== false).filter(c => inSec(c.id) && c.name.toLowerCase().includes(q)) : [];
    const rks = q ? DATA.rookies.filter(r => r.cats.some(inSec) && (r.name.toLowerCase().includes(q) || r.cats.some(c => cat(c).name.toLowerCase().includes(q)))) : [];
    const chips = `<div class="chips" role="group" aria-label="Browse by section" style="margin:10px -16px 4px">${[['all', 'All'], ...DATA.groups.map(g => [g.id, g.name])].map(([id, l]) => `<button class="chip" aria-pressed="${sec === id}" data-act="searchSec" data-arg="${id}">${esc(l)}</button>`).join('')}</div>`;
    let body;
    if (isLoading('p-search')) body = skel([['40%', 18, 16], ['100%', 44], ['100%', 44], ['55%', 18, 22], ['100%', 80], ['100%', 80]]);
    else if (!q) body = `${chips}
      ${DATA.recentSearches.length ? `<div class="sec-h"><h2>Recent</h2><button class="link" data-act="clearRecent">Clear</button></div><div class="col" style="gap:4px">${DATA.recentSearches.map(r => `<button class="list-btn" style="min-height:48px;border:0;background:transparent;padding:6px 4px" data-act="searchFor" data-arg="${esc(r)}">${icon('history', '', 'color:var(--muted)')}<span style="flex:1">${esc(r)}</span>${icon('north_west', '', 'color:var(--muted)')}</button>`).join('')}</div>` : ''}
      <div class="sec-h"><h2>Popular in ${DATA.city}</h2></div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${DATA.popularSearches.map(p => `<button class="chip" data-act="searchFor" data-arg="${esc(p)}">${icon('trending_up', '', 'font-size:18px;color:var(--accent-text)')}${esc(p)}</button>`).join('')}</div>
      <div class="sec-h"><h2>Browse ${sec === 'all' ? 'all categories' : esc(grp(sec).name)}</h2></div>
      <div class="tiles">${DATA.categories.filter(c => c.active !== false).filter(c => inSec(c.id)).map(c => `<button class="tile" data-go="p-category" data-catset="${c.id}" style="background:${grp(c.group).color}">${icon(c.icon, '', `font-size:26px;color:${grp(c.group).ink}`)}<span>${esc(c.name)}</span></button>`).join('')}</div>`;
    else if (!tasks.length && !cats.length && !rks.length) body = `${chips}<div class="empty">${icon('search_off', '', 'font-size:44px;color:var(--muted)')}<b>No results for "${esc(STATE.ui.search)}"${sec !== 'all' ? ` in ${esc(grp(sec).name)}` : ''}</b><span class="small body">Try a simpler word like "clean", "fan" or "logo".</span>
        ${sec !== 'all' ? `<button class="btn sec sm" data-act="searchSec" data-arg="all">Search all sections</button>` : `<button class="btn sec sm" data-act="searchFor" data-arg="">Browse categories</button>`}</div>`;
    else body = `${chips}
      ${cats.length ? `<div class="sec-h"><h2>Categories</h2></div><div class="col" style="gap:8px">${cats.map(c => `<button class="list-btn" data-go="p-category" data-catset="${c.id}"><span class="role-ic" style="background:${grp(c.group).color};color:${grp(c.group).ink}">${icon(c.icon)}</span><span class="col" style="flex:1"><b>${esc(c.name)}</b><span class="small body">${rs(c.range[0])}–${rs(c.range[1])} · ${esc(grp(c.group).name)}</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`).join('')}</div>` : ''}
      ${tasks.length ? `<div class="sec-h"><h2>Tasks</h2><span class="small muted">${tasks.length} found</span></div><div class="col" style="gap:10px">${tasks.map(taskRow).join('')}</div>` : ''}
      ${rks.length ? `<div class="sec-h"><h2>Rookies</h2></div><div class="col" style="gap:8px">${rks.map(r => `<button class="list-btn" data-go="p-rookie" data-rk="${r.id}">${avatar(r)}<span class="col" style="flex:1;gap:2px"><b>${esc(r.name)}</b><span class="small body">★ ${r.rating} · ${r.gigs} gigs · ${r.km != null ? r.km + ' km' : 'Remote'}</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`).join('')}</div>` : ''}`;
    return {
      top: `<header class="top">${NAV.trail.length ? `<button class="ib" data-act="back" aria-label="Back">${icon('arrow_back')}</button>` : ''}<div class="searchbar" style="cursor:text;height:48px">${icon('search')}<input id="sq" class="bare" placeholder="Search tasks, categories, Rookies" value="${esc(STATE.ui.search)}" data-model="ui.search" autocomplete="off" aria-label="Search">${q ? `<button class="ib" style="width:32px;height:32px;border:0" data-act="searchFor" data-arg="" aria-label="Clear search">${icon('close', '', 'font-size:18px')}</button>` : ''}</div></header>`,
      body: body + (PRICE.draft().count ? `<div style="height:80px"></div>` : ''),
      bar: PRICE.draft().count ? draftBar() : ''
    };
  },
  spec: {
    lead: 'Search across task templates, categories and Rookies, with recent and popular searches when empty.',
    data: ['Recent searches: on-device history (last 3)', 'Popular: top searches in the city, from analytics', 'Results: Postgres full-text search over tasks, categories and verified Rookie profiles, grouped by type', 'Section chips: the four category groups'],
    behaviour: ['Typing filters results live, grouped as Categories, Tasks, Rookies', 'Section chip narrows every group to that section', 'Recent or popular term fills the search', 'Task row → task sheet; Add → adds to the draft', 'Category → Category page; Rookie → Rookie profile', 'Sticky draft bar → Gig draft'],
    fixture: ['Search runs over the DATA fixtures in the browser', 'A 0.45 s skeleton shows on entry'],
    validation: ['Search text is trimmed; matching is case-insensitive'],
    edge: ['No results → empty state with a suggestion, or "Search all sections" if a section is selected', 'Clear removes recent searches', 'Offline: recent and popular still show; results say "Connect to search"']
  }
});
ACT.searchSec = s => { STATE.ui.searchSection = s; render(false); };
ACT.searchFor = t => { STATE.ui.search = t; if (t && !DATA.recentSearches.includes(t.toLowerCase())) { DATA.recentSearches.unshift(t.toLowerCase()); DATA.recentSearches.length = Math.min(3, DATA.recentSearches.length); } render(false); const i = $('#sq'); i && i.focus(); };
ACT.clearRecent = () => { DATA.recentSearches.length = 0; render(false); };

/* Category */
screen('p-category', {
  title: 'Category', group: 'Partner · Home & browse', phase: 2, ref: 'P2',
  enter() { loadFor('p-category', 500); },
  render() {
    const c = cat(STATE.ui.catView || 'cleaning'); const g = grp(c.group);
    const ts = DATA.tasks.filter(t => t.cat === c.id);
    const area = STATE.location.area; const ok = covers(area, c.id); const near = rookiesFor(area, c.id);
    const types = { fixed: 'Fixed price', hourly: 'Hourly', inspect: 'Inspect & quote' };
    return {
      top: topBar(c.name, `<button class="ib" data-go="p-search" aria-label="Search">${icon('search')}</button>`),
      body: isLoading('p-category') ? skel([['100%', 140, 4], ['70%', 18, 16], ['100%', 80], ['100%', 80], ['100%', 80]]) : `
        <div class="catbanner" style="background:${g.color};color:${g.ink}">${icon(c.icon, '', 'font-size:64px')}<span class="col" style="gap:4px;flex:1"><span class="small" style="font-weight:800;text-transform:uppercase;letter-spacing:.05em">${esc(g.name)}</span><b class="h-d" style="font-size:22px;color:var(--ink)">${esc(c.name)}</b><span class="small" style="color:var(--body)">Typical ${rs(c.range[0])}–${rs(c.range[1])} · minimum ${rs(c.min)}</span></span></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin:12px 0 4px">${c.pricing.map(p => `<span class="tag t-sand">${types[p]}</span>`).join('')}<span class="tag ${c.mode === 'instant' ? 't-dark' : 't-info'}">${c.mode === 'instant' ? 'Instant match' : 'You choose the Rookie'}</span>${c.where.includes('remote') ? '<span class="tag t-info">Remote OK</span>' : ''}</div>
        ${ok ? `<div class="notice" style="background:var(--success-soft);color:#23603D;margin-top:8px">${icon('groups', 'fill')}<span>${c.where.includes('onsite') ? `${Math.max(near.length, 1) * 7} verified Rookies within ${setting('maxRadiusKm')} km of ${esc(area)}` : 'Remote: Rookies across India can take this'}${c.needs.length ? ` · ${c.needs.map(esc).join(', ')}` : ''}</span></div>`
          : `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:8px">${icon('person_search')}<span>No verified ${esc(c.name.toLowerCase())} Rookies cover ${esc(area)} yet. <button class="link" data-go="location" style="min-height:0;padding:0;color:inherit;text-decoration:underline">Change area</button></span></div>`}
        <div class="sec-h"><h2>Tasks</h2><span class="small muted">GST included</span></div>
        <div class="col" style="gap:10px">${ts.map(taskRow).join('')}</div>
        <p class="small muted" style="margin-top:16px">Need something else in ${esc(c.name.toLowerCase())}? Add any task, then describe the details in the next step.</p>
        ${PRICE.draft().count ? '<div style="height:70px"></div>' : ''}`,
      bar: PRICE.draft().count ? draftBar() : ''
    };
  },
  spec: {
    lead: 'Category page (P2 "Pick category"): allowed pricing types, typical range and the tasks a Partner can add.',
    data: ['Category: <code>categories</code> row (pricing types, range, minimum, default match mode, licence and check requirements)', 'Rookie availability: count of eligible Rookies for the current area (matching rules, gig-rules §4)', 'Tasks: task templates for the category'],
    behaviour: ['Task row → task sheet; Add → draft, then a − n + stepper', 'Change area → Location (returns here)', 'Search icon → Search', 'Draft bar → Gig draft'],
    fixture: ['Rookie counts and coverage come from <code>DATA.coverage</code>'],
    validation: ['Adding a task from a different category than the draft asks to replace the draft'],
    edge: ['Area not covered → warning shown before adding; Continue on the draft goes to "cannot fulfil"', 'Inspect & quote tasks show "visit fee, quote after"', 'Remote-only categories never hit the area check']
  }
});

/* Rookie profile — the provider page */
screen('p-rookie', {
  title: 'Rookie profile', group: 'Partner · Home & browse', phase: 2, ref: 'P8 / R23',
  render() {
    const r = rookie(STATE.ui.rookieView || 'rk-arun');
    const applicant = STATE.ui.fromApplicants && STATE.booking.gigId;
    return {
      top: topBar('', `<button class="ib" data-act="shareRk" aria-label="Share profile">${icon('share')}</button>`),
      body: `<div class="col" style="align-items:center;text-align:center;gap:6px;margin-top:-4px">${avatar(r, 92)}<b class="h-d" style="font-size:24px">${esc(r.name)}</b>
          <span class="small body">${icon('location_on', '', 'font-size:16px;vertical-align:-3px')} ${esc(r.area)}${r.km != null ? ` · ${r.km} km away` : ''} · on Fetchd since ${esc(r.since)}</span>
          <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center;margin-top:4px">${r.badges.map(b => `<span class="tag t-ok">${icon('verified', 'fill', 'font-size:15px')}${esc(b)}</span>`).join('')}</div></div>
        <div class="stats"><span><b class="money">★ ${r.rating}</b><span class="small muted">rating</span></span><span><b class="money">${r.gigs}</b><span class="small muted">gigs done</span></span><span><b class="money">${esc(r.response.match(/\d+\s?\w+/)[0])}</b><span class="small muted">to respond</span></span></div>
        <p class="body" style="line-height:1.55">${esc(r.bio)}</p>
        <div class="field"><span class="lbl">Skills</span><div class="row" style="gap:6px;flex-wrap:wrap">${r.cats.map(c => `<span class="tag" style="background:${grp(cat(c).group).color};color:${grp(cat(c).group).ink};height:30px;font-size:13px">${icon(cat(c).icon, '', 'font-size:16px')}${esc(cat(c).name)}</span>`).join('')}</div></div>
        <div class="field"><span class="lbl">Speaks</span><span class="body">${r.langs.map(esc).join(', ')}</span></div>
        <div class="sec-h"><h2>Past work</h2></div><div class="hscroll">${r.cats.concat(r.cats).slice(0, 4).map((c, i) => `<div style="flex:none;width:130px">${art(c, 100)}<span class="small body">${esc(r.work[i % r.work.length])}</span></div>`).join('')}</div>
        <div class="sec-h"><h2>Reviews</h2><span class="small muted">Shown after both sides rate</span></div>
        <div class="col" style="gap:8px">${r.reviews.map(v => `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(v.by)}</b><span style="color:var(--accent-text);font-weight:800">${'★'.repeat(v.stars)}<span style="color:var(--border)">${'★'.repeat(5 - v.stars)}</span></span></div><p class="body small" style="margin:6px 0 0;line-height:1.5">${esc(v.text)}</p></div>`).join('')}</div>`,
      bar: applicant ? `<div class="row" style="gap:10px"><button class="btn sec" style="width:auto;flex:none" data-go="chat">${icon('chat')}Chat</button><button class="btn" data-sheet="sheet-pick" data-arg="${r.id}">Pick ${esc(r.name.split(' ')[0])}</button></div>`
        : `<div class="row" style="gap:10px"><button class="btn sec" style="width:auto;flex:none" data-go="chat">${icon('chat')}Chat</button><button class="btn" data-act="bookRookie" data-arg="${r.id}">Book ${esc(r.name.split(' ')[0])} again</button></div>`
    };
  },
  spec: {
    lead: 'LinkedIn-style Rookie profile (the provider page). Reached from Book again, Search and, in Choose mode, the applicant list.',
    data: ['Profile, verified badges, area and distance: <code>rookie_profiles</code> + verification records (never the Aadhaar number)', 'Rating and gig count: Rookie-mode averages only', 'Past work and reviews: completed gigs with visible ratings'],
    behaviour: ['Book again → offers this Rookie the next gig first (sets the draft\'s "Rookie first") and opens their main category', 'From applicants: Pick → confirm sheet (money already held) → Rookie assigned', 'Chat → masked chat', 'Share → copies a profile link'],
    fixture: ['Six fixture Rookies with reviews', 'Past work tiles are illustrations'],
    validation: ['Pick is only shown on a Choose gig that is still Finding a Rookie'],
    edge: ['Rookie suspended or no longer verified → "Not available right now", no Book or Pick', 'Rookie is outside the area for an on-site gig → Book again still opens the draft but warns']
  }
});
ACT.shareRk = () => toast('Profile link copied', 'link');
ACT.bookRookie = id => {
  const r = rookie(id); STATE.draft.rookieFirst = id;
  if (!STATE.draft.items.length || !r.cats.includes(STATE.draft.cat)) { STATE.draft.items = []; STATE.draft.cat = null; STATE.ui.catView = r.cats[0]; go('p-category'); }
  else go('p-draft');
  toast(`${r.name.split(' ')[0]} will be offered your gig first`, 'person_check');
};

/* Gig draft (the cart) */
screen('p-draft', {
  title: 'Your gig', group: 'Partner · Home & browse', phase: 2, ref: 'P2–P5',
  render() {
    const p = PRICE.draft(); const d = STATE.draft;
    if (!p.count) return {
      body: `<div class="empty" style="margin-top:40px">${icon('add_task', '', 'font-size:56px;color:var(--accent-text)')}<b class="h-d" style="font-size:20px">Your gig is empty</b><span class="body">Add tasks from Home, Search or a category. Prices update as you go.</span><button class="btn sm" data-tab="p-home">Browse tasks</button></div>`
    };
    const rf = d.rookieFirst && rookie(d.rookieFirst);
    const fee = setting('bookingFee'); const waived = PRICE.bookingFee() === 0;
    return {
      body: `<div class="row" style="gap:8px;margin-bottom:10px"><span class="tag" style="background:${grp(p.cat.group).color};color:${grp(p.cat.group).ink}">${icon(p.cat.icon, '', 'font-size:15px')}${esc(p.cat.name)}</span><span class="small muted">One category per gig</span></div>
        <div class="col" style="gap:10px">${p.lines.map(l => `<div class="card" style="padding:12px">
          <div class="row" style="align-items:flex-start">${art(l.t.cat, 56, 'width:56px;flex:none')}<div class="col" style="flex:1;min-width:0;gap:2px"><b style="font-size:15px">${esc(l.t.name)}</b><span class="small muted">${rs(l.t.price)}${l.t.type === 'hourly' ? ' per hour' : ''} · ${esc(l.t.duration)}</span>
            ${l.add ? `<span class="small body">+ ${l.t.addons.filter(a => STATE.draft.items.find(x => x.taskId === l.t.id).addons.includes(a.id)).map(a => esc(a.name)).join(', ')}</span>` : ''}
            ${l.t.addons.length ? `<button class="link" style="min-height:32px;padding:0;align-self:flex-start" data-sheet="sheet-task" data-arg="${l.t.id}">${l.add ? 'Edit add-ons' : 'Add-ons'}</button>` : ''}</div>
            <div class="col" style="align-items:flex-end;gap:6px">${addCtl(l.t.id)}<span class="col" style="align-items:flex-end"><b class="money">${rs(l.total)}</b>${l.mrpTotal > l.total ? `<span class="strike">${rs(l.mrpTotal)}</span>` : ''}</span></div></div></div>`).join('')}</div>
        <button class="link" data-go="p-category" data-catset="${p.cat.id}" style="margin-top:6px">${icon('add')}Add more ${esc(p.cat.name.toLowerCase())} tasks</button>
        ${rf ? `<div class="card row" style="margin-top:10px;background:var(--accent-soft);border-color:transparent">${avatar(rf, 40)}<span class="col" style="flex:1"><b>${esc(rf.name)} gets first offer</b><span class="small body">If they don't accept in 30 minutes, other Rookies can.</span></span><button class="ib" style="width:36px;height:36px" data-act="clearRf" aria-label="Remove first offer">${icon('close', '', 'font-size:18px')}</button></div>` : ''}
        ${p.short > 0 ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:12px">${icon('info')}<span>Add ${rs(p.short)} more to reach the ${rs(p.min)} minimum for ${esc(p.cat.name.toLowerCase())} gigs.</span></div>` : ''}
        ${p.inspect ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:12px">${icon('search')}<span>Inspect &amp; quote: you pay the visit fee now. The Rookie sends a quote on site; the visit fee counts towards it.</span></div>` : ''}
        <div class="card" style="margin-top:12px">
          <div class="kv"><span class="body">Tasks (${p.count})</span><b>${rs(p.mrp)}</b></div>
          ${p.save > 0 ? `<div class="kv" style="color:var(--success)"><span>Offer discount</span><b>−${rs(p.save)}</b></div>` : ''}
          <div class="kv"><span class="body">Booking fee</span>${waived ? `<span><span class="strike">${rs(fee)}</span> <b style="color:var(--success)">Free</b></span>` : `<b>${rs(fee)}</b>`}</div>
          <div class="divider"></div>
          <div class="kv" style="font-size:16px"><b>Estimated total</b><b class="money" style="font-size:20px">${rs(p.sub + (waived ? 0 : fee))}</b></div>
          <span class="hint">GST included. Final amount on Review and pay.</span></div>`,
      bar: `<button class="btn" data-act="draftContinue">Continue · ${rs(p.sub)}</button>`
    };
  },
  spec: {
    lead: 'The gig draft is the prototype\'s cart: tasks from one category, add-ons and quantities, with the category minimum and offer discounts applied live.',
    data: ['Lines: task templates with quantity and add-ons (shared state <code>STATE.draft</code>)', 'Prices: template price × quantity + add-ons; struck-through original from the offer price', 'Booking fee from settings (sample ₹' + setting('bookingFee') + '), waived on a first gig', 'Rookie first: set by Book again'],
    behaviour: ['− / + change quantity; − on 1 removes the line', 'Add-ons / Edit add-ons → task sheet', 'Add more → the category page', 'Continue routes by guard: [under the minimum] → minimum sheet; [no Rookie covers this area and category] → Cannot fulfil; [valid] → Details (step 1 of posting)'],
    fixture: ['Prices, discounts and the first-gig waiver are fixtures'],
    validation: [`Subtotal must reach the category minimum (e.g. ${rs(cat('cleaning').min)} for cleaning)`, 'At least one task'],
    edge: ['Empty draft → empty state with Browse', 'Inspect & quote line → only the visit fee is charged now', 'Hourly line → quantity means hours, minimum 1']
  }
});
ACT.clearRf = () => { STATE.draft.rookieFirst = null; render(false); };
ACT.draftContinue = () => {
  const p = PRICE.draft();
  if (STATE.ui.sheet && p.short <= 0) closeSheet();
  if (p.short > 0) { openSheet('sheet-min'); return; }                                    // guard: minimum order
  if (!covers(STATE.location.area, p.cat.id)) { go('cannot-fulfil'); return; }             // guard: no Rookie covers the draft
  go('p-details');
};
sheetDef('sheet-min', {
  render() {
    const p = PRICE.draft(); const sugg = [];
    p.lines.forEach(l => l.t.addons.forEach(a => { if (!STATE.draft.items.find(x => x.taskId === l.t.id).addons.includes(a.id)) sugg.push({ t: l.t, a }); }));
    const more = DATA.tasks.filter(t => t.cat === p.cat.id && !STATE.draft.items.find(x => x.taskId === t.id));
    return {
      title: p.short > 0 ? `Add ${rs(p.short)} more` : 'Minimum reached',
      body: `<p class="body" style="margin-top:0;line-height:1.5">${esc(p.cat.name)} gigs start at ${rs(p.min)} so the trip is worth it for the Rookie. Your gig is ${rs(p.sub)}${p.short > 0 ? '' : ', so you can continue'}.</p>
        <div class="meter" aria-hidden="true"><span style="width:${Math.min(100, p.sub / p.min * 100)}%"></span></div>
        ${sugg.length ? `<div class="sec-h"><h2>Quick add-ons</h2></div><div class="col" style="gap:8px">${sugg.map(s => `<button class="list-btn" data-act="quickAddon" data-arg="${s.t.id}|${s.a.id}">${icon('add_circle', '', 'color:var(--accent-text)')}<span style="flex:1">${esc(s.a.name)} <span class="small muted">· ${esc(s.t.name)}</span></span><b>+${rs(s.a.price)}</b></button>`).join('')}</div>` : ''}
        ${more.length ? `<div class="sec-h"><h2>More ${esc(p.cat.name.toLowerCase())} tasks</h2></div><div class="col" style="gap:10px">${more.map(taskRow).join('')}</div>` : ''}`,
      bar: `<button class="btn" data-act="draftContinue" ${p.short > 0 ? 'aria-disabled="true"' : ''} data-why="Add ${rs(p.short)} more to continue">${p.short > 0 ? `${rs(p.short)} to go` : 'Continue'}</button>`
    };
  }
});
ACT.quickAddon = a => { const [t, ad] = a.split('|'); const l = STATE.draft.items.find(x => x.taskId === t); if (l && !l.addons.includes(ad)) l.addons.push(ad); render(false); };

/* Cannot fulfil */
screen('cannot-fulfil', {
  title: 'No Rookie here yet', group: 'Partner · Post & book', phase: 2, ref: 'P7',
  render() {
    const c = STATE.draft.cat ? cat(STATE.draft.cat) : cat('photo'); const area = STATE.location.area;
    const alt = DATA.areas.filter(a => !a.outside && (DATA.coverage[a.name] || []).includes(c.id) && a.name !== area).slice(0, 3);
    const remote = c.where.includes('remote');
    return {
      body: `<div class="empty" style="padding-top:20px">${icon('person_search', '', 'font-size:56px;color:var(--accent-text)')}<b class="h-d" style="font-size:22px">No ${esc(c.name.toLowerCase())} Rookies cover ${esc(area)} yet</b>
          <span class="body" style="line-height:1.5">On-site Rookies take gigs within ${setting('maxRadiusKm')} km of where they live. We're adding Rookies every week during the pilot.</span></div>
        ${alt.length ? `<div class="sec-h"><h2>Areas with ${esc(c.name.toLowerCase())} Rookies</h2></div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${alt.map(a => `<button class="chip" data-act="altArea" data-arg="${esc(a.name)}">${icon('location_on', '', 'font-size:18px')}${esc(a.name)}</button>`).join('')}</div>` : ''}
        ${remote ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:14px">${icon('laptop_mac')}<span>This can also be done remotely by a Rookie anywhere in India. Choose Remote in the next step.</span></div>` : ''}
        <label class="check card" style="margin-top:16px;align-items:center"><input type="checkbox" data-model="ui.notifyMe" ${STATE.ui.notifyMe ? 'checked' : ''}><span style="flex:1"><b>Tell me when one joins</b><br><span class="small body">We'll keep your draft and send a notification.</span></span></label>`,
      bar: `<button class="btn" data-go="location">Change area</button><button class="btn sec" data-tab="p-home">Back to Home</button>`
    };
  },
  spec: {
    lead: 'The "cannot fulfil" state: the draft\'s category has no eligible Rookie for the chosen area.',
    data: ['Coverage: eligible Rookies per area and category (matching rules, gig-rules §4)', 'Nearby areas that are covered'],
    behaviour: ['Area chip → sets that area and returns to the draft', 'Change area → Location', 'Tell me when one joins → saved alert (toast)', 'Back to Home → Home with an empty stack'],
    fixture: ['Coverage is <code>DATA.coverage</code>; try Tambaram with an electrician task to see this screen'],
    validation: ['None'],
    edge: ['Remote-capable categories suggest switching to Remote', 'Reached again from Finding a Rookie when an Instant gig gets no accept before the slot (expired, full refund)']
  }
});
ACT.altArea = a => { const ar = DATA.areas.find(x => x.name === a); STATE.location = { area: a, pin: ar.pin, addressId: null, label: 'Selected area', line: '' }; toast(`Location set to ${a}`, 'location_on'); go('p-draft'); };
