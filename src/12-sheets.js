/* =========================================================
   SHARED SHEETS used from Phase 1 screens: task detail, new draft, promo, feed filters
   ========================================================= */
sheetDef('sheet-task', {
  render(id) {
    const t = task(id); const c = cat(t.cat); const q = qtyOf(id);
    const l = STATE.draft.items.find(x => x.taskId === id);
    const typeLabel = { fixed: 'Fixed price', hourly: 'Hourly, minimum 1 hour', inspect: 'Inspect and quote: visit fee now, quote after' }[t.type];
    return {
      title: t.name,
      body: `${art(t.cat, 150)}
        <div class="row" style="gap:6px;margin:12px 0 8px;flex-wrap:wrap"><span class="tag" style="background:${grp(c.group).color};color:${grp(c.group).ink}">${esc(c.name)}</span><span class="tag t-sand">${icon('schedule', '', 'font-size:15px')}${esc(t.duration)}</span><span class="tag ${c.mode === 'instant' ? 't-dark' : 't-info'}">${c.mode === 'instant' ? 'Instant match' : 'You choose the Rookie'}</span></div>
        <div class="row" style="gap:10px;align-items:baseline"><b class="money" style="font-size:28px">${rs(t.price)}</b>${t.mrp ? `<span class="strike" style="font-size:15px">${rs(t.mrp)}</span><span class="tag t-ok">Save ${rs(t.mrp - t.price)}</span>` : ''}</div>
        <p class="small muted" style="margin:2px 0 12px">${typeLabel} · GST included</p>
        <p class="body" style="line-height:1.55;margin:0 0 14px">${esc(t.desc)}</p>
        <h3 class="h-d" style="font-size:16px;margin:0 0 6px">What's included</h3>
        <ul class="ticks">${t.includes.map(x => `<li>${icon('check_circle', 'fill', 'color:var(--success);font-size:20px')}${esc(x)}</li>`).join('')}</ul>
        ${t.prereq.length ? `<h3 class="h-d" style="font-size:16px;margin:14px 0 6px">Before the Rookie arrives</h3><ul class="ticks">${t.prereq.map(x => `<li>${icon('info', '', 'color:var(--warning);font-size:20px')}${esc(x)}</li>`).join('')}</ul>` : ''}
        ${t.addons.length ? `<h3 class="h-d" style="font-size:16px;margin:14px 0 6px">Add-ons</h3><div class="col" style="gap:8px">${t.addons.map(a => {
          const on = l && l.addons.includes(a.id);
          return `<label class="check card" style="padding:12px 14px;margin:0;align-items:center"><input type="checkbox" ${on ? 'checked' : ''} ${l ? '' : 'disabled'} data-act-change="toggleAddon" data-task="${id}" data-addon="${a.id}"><span style="flex:1">${esc(a.name)}</span><b>+${rs(a.price)}</b></label>`; }).join('')}</div>${!l ? '<p class="hint">Add the task to pick add-ons.</p>' : ''}` : ''}
        ${c.needs.length ? `<p class="small body" style="margin-top:14px">${icon('verified_user', '', 'font-size:16px;vertical-align:-3px;color:var(--success)')} Rookies for this task have: ${c.needs.map(esc).join(', ')}.</p>` : ''}`,
      bar: q ? `<div class="row" style="justify-content:space-between"><span class="col"><span class="small muted">In your gig</span><b class="money" style="font-size:20px">${rs(PRICE.line(l).total)}</b></span>${addCtl(id)}</div><button class="btn" data-act="closeSheet">Done</button>`
        : `<button class="btn" data-act="addFromSheet" data-arg="${id}">${icon('add')}Add to gig · ${rs(t.price)}</button>`
    };
  }
});
ACT.addFromSheet = id => { if (addTask(id)) render(false); };
document.addEventListener('change', e => {
  const el = e.target.closest('[data-act-change]'); if (!el) return;
  if (el.dataset.actChange === 'toggleAddon') {
    const l = STATE.draft.items.find(x => x.taskId === el.dataset.task); if (!l) return;
    const a = el.dataset.addon;
    l.addons = el.checked ? [...l.addons, a] : l.addons.filter(x => x !== a);
    render(false);
  }
});
sheetDef('sheet-newdraft', {
  render(id) {
    const t = task(id); const cur = PRICE.draft();
    return {
      title: 'Start a new gig?',
      body: `<p class="body" style="line-height:1.55;margin-top:0">A gig goes to one kind of Rookie, so it holds one category. Your draft has ${cur.count} ${esc(cur.cat.name)} ${cur.count === 1 ? 'task' : 'tasks'} (${rs(cur.sub)}).</p>
        <div class="card row">${icon(cat(t.cat).icon, '', 'color:var(--accent-text)')}<span class="col"><b>${esc(t.name)}</b><span class="small body">${esc(cat(t.cat).name)} · ${rs(t.price)}</span></span></div>`,
      bar: `<button class="btn" data-act="replaceDraft" data-arg="${id}">Replace draft with this task</button><button class="btn sec" data-act="closeSheet">Keep my ${esc(cur.cat.name)} draft</button>`
    };
  }
});
ACT.replaceDraft = id => { STATE.ui.sheet = null; addTask(id, { force: true }); render(false); };
sheetDef('sheet-promo', {
  render() {
    return {
      title: 'First gig, no booking fee',
      body: `<div class="promo" style="width:100%;background:${DATA.promos[0].bg};color:#F1FAF8;cursor:default">${icon('verified_user', '', 'font-size:56px')}<span class="col" style="gap:4px"><b class="h-d" style="font-size:20px">Save ${rs(setting('bookingFee'))} on your first gig</b><span class="small" style="opacity:.85">Applied automatically at Review and pay.</span></span></div>
        <ul class="ticks" style="margin-top:14px">${['Every Rookie is ID-verified; on-site Rookies are background-checked', 'You pay when you post. Fetchd holds the money until you give the completion code', 'No Rookie found? Full refund, booking fee included'].map(x => `<li>${icon('check_circle', 'fill', 'color:var(--success);font-size:20px')}${x}</li>`).join('')}</ul>
        <p class="small muted">Booking fee ${rs(setting('bookingFee'))} is a sample value; the real fee is still to be decided.</p>`,
      bar: `<button class="btn" data-act="promoGo">Find something to book</button>`
    };
  }
});
ACT.promoGo = () => { closeSheet(); go('p-search'); };
sheetDef('sheet-filters', {
  render() {
    const F = STATE.ui.filters || (STATE.ui.filters = { where: 'any', mode: 'any', pay: 'any', km: setting('maxRadiusKm'), when: 'any' });
    const grpBtns = (k, opts) => `<div class="chips" style="margin:0;padding:0;flex-wrap:wrap">${opts.map(([v, l]) => `<button class="chip" aria-pressed="${F[k] === v}" data-act="filt" data-arg="${k}:${v}">${l}</button>`).join('')}</div>`;
    return {
      title: 'Filters',
      body: `<div class="field"><span class="lbl">Where</span>${grpBtns('where', [['any', 'Any'], ['onsite', 'On-site'], ['remote', 'Remote']])}</div>
        <div class="field"><span class="lbl">When</span>${grpBtns('when', [['any', 'Any time'], ['today', 'Today'], ['week', 'This week']])}</div>
        <div class="field"><span class="lbl">How you get it</span>${grpBtns('mode', [['any', 'Both'], ['instant', 'Instant'], ['choose', 'Choose']])}</div>
        <div class="field"><span class="lbl">Payment</span>${grpBtns('pay', [['any', 'Both'], ['online', 'Online (held)'], ['cash', 'Cash']])}</div>
        <div class="field"><label for="fkm">Distance: within ${F.km} km</label><input id="fkm" type="range" min="1" max="${setting('maxRadiusKm')}" value="${F.km}" data-model="ui.filters.km" data-num style="accent-color:var(--accent-text);height:32px"><span class="hint">Capped at ${setting('maxRadiusKm')} km during the pilot</span></div>`,
      bar: `<button class="btn" data-act="closeSheet">Show gigs</button><button class="btn sec" data-act="filtReset">Clear filters</button>`
    };
  }
});
ACT.filt = a => { const [k, v] = a.split(':'); STATE.ui.filters[k] = v; render(false); };
ACT.filtReset = () => { STATE.ui.filters = null; render(false); };
