/* =========================================================
   PRICING — computed from DATA fixtures, updates instantly
   ========================================================= */
const PRICE = {
  line(l) {
    const t = task(l.taskId);
    const base = t.price * l.qty;
    const mrp = (t.mrp || t.price) * l.qty;
    const add = l.addons.reduce((s, a) => s + t.addons.find(x => x.id === a).price, 0);
    return { t, base, mrp, add, total: base + add, mrpTotal: mrp + add };
  },
  draft(d = STATE.draft) {
    const lines = d.items.map(PRICE.line);
    const sub = lines.reduce((s, l) => s + l.total, 0);
    const mrp = lines.reduce((s, l) => s + l.mrpTotal, 0);
    const c = d.cat ? cat(d.cat) : null;
    const min = c ? c.min : 0;
    const count = d.items.reduce((s, l) => s + l.qty, 0);
    const inspect = lines.some(l => l.t.type === 'inspect');
    const hourly = lines.some(l => l.t.type === 'hourly');
    return { lines, sub, mrp, save: mrp - sub, min, short: Math.max(0, min - sub), count, inspect, hourly, cat: c };
  },
  bookingFee() { return STATE.user.firstGigDone || !setting('firstGigFeeWaiver') ? setting('bookingFee') : 0; },
  total(d = STATE.draft) {
    const p = PRICE.draft(d); const fee = setting('bookingFee'); const waived = PRICE.bookingFee() === 0;
    const cash = STATE.booking.payment === 'cash';
    return { ...p, fee, waived, payNow: cash ? (waived ? 0 : fee) : p.sub + (waived ? 0 : fee), cash, payLater: cash ? p.sub : 0 };
  }
};
/* Draft ("cart") actions */
function addTask(taskId, opts = {}) {
  const t = task(taskId); const d = STATE.draft;
  if (d.items.length && d.cat !== t.cat && !opts.force) { openSheet('sheet-newdraft', taskId); return false; }
  if (opts.force) { d.items = []; d.rookieFirst = null; }
  d.cat = t.cat;
  const l = d.items.find(x => x.taskId === taskId);
  if (l) l.qty += 1; else d.items.push({ taskId, qty: 1, addons: [] });
  toast(`${t.name} added to your gig`, 'add_task');
  return true;
}
function qtyOf(taskId) { const l = STATE.draft.items.find(x => x.taskId === taskId); return l ? l.qty : 0; }
function changeQty(taskId, delta) {
  const d = STATE.draft; const l = d.items.find(x => x.taskId === taskId); if (!l) return;
  l.qty += delta;
  if (l.qty <= 0) d.items = d.items.filter(x => x !== l);
  if (!d.items.length) { d.cat = null; d.rookieFirst = null; }
  render(false);
}
ACT.add = id => { if (addTask(id)) render(false); };
ACT.inc = id => changeQty(id, 1);
ACT.dec = id => changeQty(id, -1);
/* Add button, or a − n + stepper once the task is in the draft */
function addCtl(id, label = 'Add') {
  const q = qtyOf(id);
  return q ? `<span class="stepper" role="group" aria-label="Quantity of ${esc(task(id).name)}"><button data-act="dec" data-arg="${id}" aria-label="Remove one">${icon(q === 1 ? 'delete' : 'remove')}</button><b aria-live="polite">${q}</b><button data-act="inc" data-arg="${id}" aria-label="Add one">${icon('add')}</button></span>`
    : `<button class="addbtn" data-act="add" data-arg="${id}" aria-label="Add ${esc(task(id).name)}">${icon('add')}${label}</button>`;
}
/* Sticky draft bar on browse screens */
function draftBar() {
  const p = PRICE.draft(); if (!p.count) return '';
  return `<div class="draftbar" role="region" aria-label="Your gig draft">
    <div class="col" style="flex:1;min-width:0"><span class="small" style="color:var(--on-dark-muted);font-weight:700">${p.count} ${p.count === 1 ? 'task' : 'tasks'} · ${esc(p.cat.name)}</span>
    <span class="row" style="gap:8px"><b class="money" style="font-size:18px">${rs(p.sub)}</b>${p.save > 0 ? `<span class="small" style="color:#9BE3B5;font-weight:800">You save ${rs(p.save)}</span>` : ''}</span></div>
    <button class="btn sm" data-go="p-draft" style="width:auto">Continue${icon('arrow_forward')}</button></div>`;
}
