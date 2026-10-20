/* =========================================================
   PHASE 3 — Post and book: Details (photos), Where and when (slot sheet, milestones), Price, Review and book,
   Razorpay checkout sheet, payment failed, Finding a Rookie
   ========================================================= */
const NOW = new Date(2026, 9, 16, 9, 41);           // the status bar says 9:41 on Fri 16 Oct 2026
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayAt = i => { const d = new Date(NOW); d.setDate(d.getDate() + i); return d; };
const dayLabel = i => { const d = dayAt(i); return `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const dayShort = i => i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : WD[dayAt(i).getDay()];
const slotHour = s => { const [h, rest] = s.split(':'); const pm = /pm/.test(rest); return (+h % 12) + (pm ? 12 : 0); };
const mobileOk = v => /^[6-9]\d{9}$/.test(String(v || '').replace(/\D/g, ''));
const FULL_SLOTS = { '1|10:00 am': 1, '1|12:00 pm': 1, '2|8:00 am': 1, '3|6:00 pm': 1 };
const LEAD_HOURS = 2;                               // earliest bookable slot is 2 h from now (decision)
function slotState(d, s) {
  if (d === 0 && slotHour(s) < NOW.getHours() + NOW.getMinutes() / 60 + LEAD_HOURS) return 'soon';
  if (FULL_SLOTS[d + '|' + s]) return 'full';
  return 'open';
}


/* booking state is created from the draft the first time the posting flow opens */
function ensureBooking() {
  if (!STATE.draft.items.length) {                   // opened straight from the menu: load a sample draft
    STATE.draft = { items: [{ taskId: 't-deep2', qty: 1, addons: [] }], cat: 'cleaning', rookieFirst: null };
  }
  const B = STATE.booking; const p = PRICE.draft(); const c = p.cat;
  if (B.cat === c.id) return B;
  const first = p.lines[0].t;
  Object.assign(STATE.booking, {
    cat: c.id, title: (first.name + (p.lines.length > 1 ? ` + ${p.lines.length - 1} more` : '')).slice(0, 80), desc: '',
    where: c.where.includes('onsite') ? 'onsite' : 'remote', dateIdx: null, slot: null, deadline: null, days: 1, milestones: [],
    match: c.mode, payment: 'online', notes: '', consent: false, wantGst: false, gstin: '',
    contact: { name: STATE.user.name || 'Priya Raman', phone: STATE.user.phone || DATA.returningPhone, other: false, otherName: '', otherPhone: '' }
  });
  STATE.docs.gigPhotos = [];
  return STATE.booking;
}
const STEPS = ['Category', 'Describe the job', 'Where and when', 'Price and payment', 'Review and publish'];
/* posting top bar: back, "Step n of 5" with a segmented progress bar, close */
function postTop(n) {
  return `<header class="top post-top"><button class="ib" data-act="${NAV.trail.length ? 'back' : 'postExit'}" aria-label="Back">${icon('arrow_back')}</button>
    <div class="post-prog" aria-label="Step ${n} of ${STEPS.length}: ${STEPS[n - 1]}"><span>Step ${n} of ${STEPS.length}</span><div class="steps">${STEPS.map((s, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div></div>
    <button class="ib" data-act="postExit" aria-label="Close and keep the draft">${icon('close')}</button></header>`;
}
const postHead = (h, sub) => `<h2 class="post-h">${h}</h2>${sub ? `<p class="post-sub">${sub}</p>` : ''}`;
ACT.postExit = () => { if (PRICE.draft().count) toast('Draft saved. Pick up where you left off from Home', 'edit_note'); go('p-home', { jump: true }); };
function whenText(B) {
  if (B.where === 'remote') return B.deadline ? `Due by ${dayLabel(B.deadline)}` : 'No deadline yet';
  return B.dateIdx != null && B.slot ? `${dayLabel(B.dateIdx)} · ${B.slot}` : 'No date yet';
}

/* ---------- Step 1: category, tasks and job title ---------- */
function vPost(sel) {
  const p = PRICE.draft(); const m = [];
  if (!sel) m.push('Pick a category to get started');
  else if (!p.count || STATE.draft.cat !== sel) m.push('Add at least one task');
  else if (STATE.booking.title.trim().length < 5) m.push('Give your gig a title of at least 5 characters');
  return m;
}
screen('p-post', {
  title: 'Post a gig', group: 'Partner · Post & book', phase: 2, ref: 'P2–P3',
  enter() { STATE.ui.postCat = STATE.draft.cat || STATE.ui.postCat || null; },
  render() {
    const sel = STATE.ui.postCat; const c = sel && cat(sel); const p = PRICE.draft();
    const has = c && p.count && STATE.draft.cat === sel;
    const B = has ? ensureBooking() : null; const miss = vPost(sel);
    const tl = B ? B.title.trim().length : 0;
    return {
      top: postTop(1),
      body: `${postHead('What do you need help with?', 'Select a category to get started.')}
        <div class="catgrid" role="group" aria-label="Category">${DATA.categories.filter(x => x.active !== false).map(x => { const g = grp(x.group); return `<button class="catcard" aria-pressed="${sel === x.id}" data-act="postPickCat" data-arg="${x.id}">
          <span class="cc-ic" style="background:${g.color};color:${g.ink}">${icon(x.icon)}</span><b>${esc(x.name)}</b><span class="small muted">${rs(x.range[0])}–${rs(x.range[1])}</span>${sel === x.id ? `<span class="cc-tick">${icon('check', '', 'font-size:16px')}</span>` : ''}</button>`; }).join('')}</div>
        ${c ? `<div class="sec-h" id="post-tasks"><h2>Add ${esc(c.name.toLowerCase())} tasks</h2><span class="small muted">GST included</span></div>
          <div class="col" style="gap:10px">${DATA.tasks.filter(t => t.cat === sel).map(taskRow).join('')}</div>
          ${has && p.short > 0 ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:12px">${icon('info')}<span>Add ${rs(p.short)} more to reach the ${rs(p.min)} minimum for ${esc(c.name.toLowerCase())} gigs.</span></div>` : ''}
          <div class="card" style="margin-top:16px"><div class="field" style="margin:0"><label for="g-title">Job title</label>
            ${B ? `<input class="input" id="g-title" maxlength="80" value="${esc(B.title)}" data-model="booking.title" placeholder="e.g. Deep clean before Diwali" aria-invalid="${tl < 5}" aria-describedby="g-title-h">
              <span class="row" style="justify-content:space-between" id="g-title-h">${tl < 5 ? `<span class="err">${icon('error')}At least 5 characters</span>` : '<span class="hint">Give your gig a short, clear title</span>'}<span class="hint">${B.title.length}/80</span></span>`
              : `<input class="input" id="g-title" disabled placeholder="Add a task first"><span class="hint">We suggest a title from your tasks; you can change it</span>`}</div></div>` : ''}`,
      bar: `${has ? `<div class="row" style="justify-content:space-between"><span class="small body">${p.count} ${p.count === 1 ? 'task' : 'tasks'} · ${esc(c.name)}</span><b class="money">${rs(p.sub)}</b></div>` : ''}
        <button class="btn" data-act="postContinue" ${miss.length ? 'aria-disabled="true"' : ''} data-why="${esc(miss[0] || '')}">Continue${icon('arrow_forward')}</button>`
    };
  },
  spec: {
    lead: 'Posting step 1 of 5. Reached from the Post a gig banner (new Partners) or the + button (regular Partners) on Home. Pick a category, add its tasks and name the gig.',
    data: ['Categories: active <code>categories</code> with their typical range', 'Tasks: task templates for the picked category (the draft, <code>STATE.draft</code>)', 'Job title: <code>gigs.title</code>, suggested from the first task'],
    behaviour: ['Category card → selects it and lists its tasks', 'Task row → task sheet; Add → draft, then a − n + stepper', 'A task from a different category than the draft asks to replace the draft', 'Continue routes by guard: [under the minimum] → minimum sheet; [no Rookie covers this area] → Cannot fulfil; [valid] → Describe the job', 'Close → Home, the draft is kept'],
    fixture: ['Categories, tasks and prices are fixtures from <code>DATA</code>'],
    validation: ['A category, at least one task and a title of 5–80 characters', 'Subtotal must reach the category minimum'],
    edge: ['Existing draft → its category is preselected with the tasks already added', 'Category switched off in Admin → hidden here']
  }
});
ACT.postPickCat = id => {
  STATE.ui.postCat = id; render(false);
  setTimeout(() => { const s = $('#post-tasks'), sc = $('#phone .scroll'); if (s && sc) sc.scrollTo({ top: s.offsetTop - sc.offsetTop - 8, behavior: 'smooth' }); }, 30);
};
ACT.postContinue = () => {
  const p = PRICE.draft();
  if (p.short > 0) { openSheet('sheet-min'); return; }                                    // guard: minimum order
  if (!covers(STATE.location.area, p.cat.id)) { go('cannot-fulfil'); return; }             // guard: no Rookie covers the draft
  go('p-details');
};

/* ---------- gig photos (the "required documents" for a Partner) ---------- */
const MAX_PHOTOS = 5, MAX_MB = 10;
function photoImg(ph, h = 96) {
  if (ph.src) return `<img src="${ph.src}" alt="${esc(ph.name)}" style="width:100%;height:${h}px;object-fit:cover;border-radius:12px;display:block">`;
  const C = cat(ph.cat) || DATA.categories[0]; const t = tone(C.group);
  return `<div class="camshot" style="height:${h}px;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.5),transparent 55%),linear-gradient(160deg,${t.bg},#8C7B66)">${icon(C.icon, '', `font-size:${Math.round(h * .45)}px;color:${t.ink};opacity:.75`)}<span class="stamp">${esc(ph.name)}</span></div>`;
}
function vDetails(B) {
  const m = [];
  if (B.title.trim().length < 5) m.push('Add a title of at least 5 characters');
  if (B.desc.trim().length < 20) m.push(`Describe the gig in at least 20 characters (${B.desc.trim().length}/20)`);
  if (B.where === 'onsite' && !STATE.docs.gigPhotos.length) m.push('Add at least 1 photo for an on-site gig');
  return m;
}
screen('p-details', {
  title: 'Gig details', group: 'Partner · Post & book', phase: 2, ref: 'P3',
  enter() { ensureBooking(); },
  render() {
    const B = ensureBooking(); const p = PRICE.draft(); const c = p.cat; const ph = STATE.docs.gigPhotos;
    const both = c.where.length > 1; const miss = vDetails(B);
    const tl = B.title.trim().length, dl = B.desc.trim().length;
    return {
      top: postTop(2),
      body: `${postHead('Describe the job', 'Be as detailed as you can. It helps the right Rookie say yes.')}
        <div class="card row" style="padding:12px;gap:10px">${art(c.id, 44, 'width:44px;flex:none')}<span class="col" style="flex:1;min-width:0"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(B.title)}</b><span class="small body" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)} · ${p.lines.map(l => esc(l.t.name) + (l.qty > 1 ? ' × ' + l.qty : '')).join(', ')}</span></span><button class="link" data-go="p-post" style="min-height:32px">Edit</button></div>
        ${tl < 5 ? `<span class="err" style="margin-top:6px">${icon('error')}Add a title of at least 5 characters in step 1</span>` : ''}
        <div class="field" style="margin-top:16px"><label for="g-desc">What needs doing?</label><textarea class="input" id="g-desc" rows="4" maxlength="2000" data-model="booking.desc" placeholder="${esc(c.id === 'design' ? 'Shop name, colours you like, where the logo will be used…' : 'Which rooms, how big, anything the Rookie should bring or know…')}" aria-invalid="${dl > 0 && dl < 20}">${esc(B.desc)}</textarea>
          <span class="row" style="justify-content:space-between">${dl > 0 && dl < 20 ? `<span class="err">${icon('error')}${20 - dl} more characters</span>` : '<span class="hint">Phone numbers and links are hidden until booking</span>'}<span class="hint">${B.desc.length}/2000</span></span></div>
        <div class="field"><span class="lbl">Where is the work done?</span>${both ? `<div class="seg" role="group" aria-label="Where"><button aria-pressed="${B.where === 'onsite'}" data-act="setWhere" data-arg="onsite">${icon('home_pin', '', 'font-size:18px;vertical-align:-4px')} At my place</button><button aria-pressed="${B.where === 'remote'}" data-act="setWhere" data-arg="remote">${icon('laptop_mac', '', 'font-size:18px;vertical-align:-4px')} Remote</button></div>`
          : `<span class="tag ${B.where === 'remote' ? 't-info' : 't-sand'}" style="height:30px;font-size:13px;align-self:flex-start">${icon(B.where === 'remote' ? 'laptop_mac' : 'home_pin', '', 'font-size:16px')}${B.where === 'remote' ? 'Remote only' : 'At your place only'}</span>`}</div>
        <div class="sec-h" style="margin-top:4px"><h2>Photos</h2><span class="small ${B.where === 'onsite' && !ph.length ? '' : 'muted'}" style="${B.where === 'onsite' && !ph.length ? 'color:var(--danger);font-weight:800' : ''}">${B.where === 'onsite' ? 'At least 1 required' : 'Optional'} · ${ph.length}/${MAX_PHOTOS}</span></div>
        <p class="small body" style="margin:-4px 0 10px">${B.where === 'onsite' ? 'Show the space or the problem so the Rookie brings the right tools.' : 'References, a sketch or an old design help.'}</p>
        <div class="ph-grid">${ph.map((x, i) => `<button class="ph-thumb" data-sheet="sheet-photo" data-arg="${x.id}" aria-label="Photo ${i + 1}: ${esc(x.name)}. Preview, replace or remove">${photoImg(x, 96)}${i === 0 ? '<span class="cover">Cover</span>' : ''}</button>`).join('')}
          ${ph.length < MAX_PHOTOS ? `<button class="ph-add" data-sheet="sheet-camera" data-arg="new">${icon('photo_camera')}<span>Take photo</span></button>
          <label class="ph-add" tabindex="0" role="button" data-keyclick>${icon('upload_file')}<span>Choose file</span><input type="file" accept="image/*" data-file="new" class="sr"></label>` : ''}</div>
        <span class="hint" style="display:block;margin-top:8px">JPG, PNG or HEIC up to ${MAX_MB} MB. Stored privately; only you, the Rookie and support can see them.</span>`,
      bar: `<button class="btn" data-go="p-where" ${miss.length ? 'aria-disabled="true"' : ''} data-why="${esc(miss[0] || '')}">Continue</button>`
    };
  },
  spec: {
    lead: 'Posting step 2 of 5 (P3). Description, remote or on-site, and photos. The title is set in step 1. Photos are the Partner side of "document upload": camera or file, preview, replace and remove.',
    data: ['Title (max 80) and description (max 2000): <code>gigs.title</code>, <code>gigs.description</code>', 'Photos: Supabase Storage bucket <code>gig-media</code>, paths in <code>gigs.photo_paths</code>', 'Remote / on-site: only offered when the category allows both'],
    behaviour: ['Take photo → camera sheet (shutter adds a photo)', 'Choose file → the device file picker; the chosen image really previews', 'Thumbnail → preview sheet with Replace (camera or file) and Remove; the first photo is the cover', 'Remote / At my place switches the photo rule', 'Continue → Where and when, disabled until valid (tapping it says what is missing)'],
    fixture: ['Camera is simulated; file upload is real and stays in the browser (nothing is sent)', 'Opened from the menu with an empty draft → a sample Deep clean draft is loaded'],
    validation: ['Title 5–80 characters', 'Description 20–2000 characters, with live counters', 'On-site: at least 1 photo; at most 5', 'Images only, up to 10 MB each'],
    edge: ['Wrong file type or too big → toast, nothing added', 'Camera permission denied → States page', 'Contact details typed in the description are masked before booking (chat rules)']
  }
});
ACT.setWhere = w => { STATE.booking.where = w; if (w === 'remote') STATE.booking.payment = 'online'; render(false); };
sheetDef('sheet-camera', {
  render(arg) {
    const C = cat(STATE.booking.cat || 'cleaning'); const t = tone(C.group);
    return {
      title: arg && arg !== 'new' ? 'Retake photo' : 'Take photo',
      body: `<div class="viewfinder ${STATE.ui.flash ? 'flash' : ''}" style="background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.35),transparent 60%),linear-gradient(160deg,${t.bg},#6F604F)">
          ${icon(C.icon, '', `font-size:120px;color:${t.ink};opacity:.55`)}<span class="vf-grid"></span><span class="vf-hint">${icon('center_focus_weak', '', 'font-size:18px')} Fit the whole ${C.where.includes('onsite') ? 'area' : 'reference'} in the frame</span></div>
        <div class="row" style="justify-content:space-between;margin-top:14px"><button class="ib" data-act="camFlip" aria-label="Switch camera">${icon('flip_camera_android')}</button>
          <button class="shutter" data-act="snap" data-arg="${esc(arg || 'new')}" aria-label="Take the photo"><span></span></button>
          <button class="ib" data-act="camFlash" aria-label="Flash ${STATE.ui.camFlash ? 'on' : 'off'}">${icon(STATE.ui.camFlash ? 'flash_on' : 'flash_off')}</button></div>`
    };
  }
});
ACT.camFlip = () => toast('Switched camera', 'flip_camera_android');
ACT.camFlash = () => { STATE.ui.camFlash = !STATE.ui.camFlash; render(false); };
let photoSeq = 1;
ACT.snap = arg => {
  STATE.ui.flash = true; render(false);
  setTimeout(() => {
    STATE.ui.flash = false;
    const ph = { id: 'ph' + photoSeq, kind: 'camera', cat: STATE.booking.cat, name: `IMG_10${16 + photoSeq++}.jpg` };
    putPhoto(ph, arg);
  }, 220);
};
function putPhoto(ph, arg) {
  const L = STATE.docs.gigPhotos;
  if (arg && arg !== 'new') { const i = L.findIndex(x => x.id === arg); if (i >= 0) L[i] = ph; toast('Photo replaced', 'photo_library'); }
  else if (L.length < MAX_PHOTOS) { L.push(ph); toast('Photo added', 'add_photo_alternate'); }
  STATE.ui.sheet = null; render(false);
}
/* real file input: validate type and size, then preview it */
document.addEventListener('change', e => {
  const el = e.target.closest('input[type=file][data-file]'); if (!el || !el.files || !el.files[0]) return;
  const f = el.files[0]; const target = el.dataset.file; el.value = '';
  if (!/^image\//.test(f.type)) { toast('That file is not an image. Choose a JPG or PNG.', 'error'); return; }
  if (f.size > MAX_MB * 1024 * 1024) { toast(`That image is over ${MAX_MB} MB`, 'error'); return; }
  const r = new FileReader();
  r.onload = () => putPhoto({ id: 'ph' + photoSeq++, kind: 'file', name: f.name.length > 22 ? f.name.slice(0, 19) + '…' : f.name, src: r.result, size: f.size }, target);
  r.readAsDataURL(f);
});
/* keyboard: Enter or Space on a label[role=button] opens its file picker */
document.addEventListener('keydown', e => { const l = e.target.closest && e.target.closest('[data-keyclick]'); if (l && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = l.querySelector('input'); i && i.click(); } });
sheetDef('sheet-photo', {
  render(id) {
    const L = STATE.docs.gigPhotos; const i = L.findIndex(x => x.id === id); const ph = L[i];
    if (!ph) return { title: 'Photo', body: '<p class="body">This photo was removed.</p>' };
    return {
      title: `Photo ${i + 1} of ${L.length}`,
      body: `${photoImg(ph, 300)}<div class="row" style="justify-content:space-between;margin-top:10px"><span class="small body">${esc(ph.name)}${ph.size ? ' · ' + (ph.size < 1048576 ? Math.max(1, Math.round(ph.size / 1024)) + ' KB' : (ph.size / 1048576).toFixed(1) + ' MB') : ' · from camera'}</span>${i === 0 ? '<span class="tag t-sand">Cover photo</span>' : `<button class="link" data-act="makeCover" data-arg="${ph.id}">Make cover</button>`}</div>`,
      bar: `<div class="row" style="gap:8px"><button class="btn sec" data-sheet="sheet-camera" data-arg="${ph.id}">${icon('photo_camera')}Retake</button>
        <label class="btn sec" tabindex="0" role="button" data-keyclick>${icon('upload_file')}Replace<input type="file" accept="image/*" data-file="${ph.id}" class="sr"></label></div>
        <button class="btn danger" data-act="removePhoto" data-arg="${ph.id}">${icon('delete')}Remove photo</button>`
    };
  }
});
ACT.removePhoto = id => { STATE.docs.gigPhotos = STATE.docs.gigPhotos.filter(x => x.id !== id); STATE.ui.sheet = null; toast('Photo removed', 'delete'); };
ACT.makeCover = id => { const L = STATE.docs.gigPhotos; const i = L.findIndex(x => x.id === id); L.unshift(L.splice(i, 1)[0]); render(false); };

/* ---------- Where and when ---------- */
function msSum(B) { return B.milestones.reduce((s, m) => s + (Number(m.amount) || 0), 0); }
function splitMilestones(B, total) {
  const n = B.days; const each = Math.floor(total / n);
  B.milestones = Array.from({ length: n }, (_, i) => ({ title: (B.milestones[i] && B.milestones[i].title) || `Day ${i + 1}`, amount: i === n - 1 ? total - each * (n - 1) : each }));
}
function vWhere(B) {
  const m = []; const p = PRICE.draft();
  if (B.where === 'onsite') {
    if (!STATE.location.line) m.push('Add the full address (flat and street)');
    if (B.dateIdx == null || !B.slot) m.push('Pick a date and time');
  } else {
    if (!B.deadline) m.push('Pick a deadline');
    else if (B.deadline < B.days) m.push(`The deadline must be at least ${B.days} days away for a ${B.days}-day gig`);
  }
  if (B.days > 1) {
    if (B.milestones.some(x => !String(x.title).trim())) m.push('Name every milestone');
    if (msSum(B) !== p.sub) m.push(`Milestones add up to ${rs(msSum(B))}, not ${rs(p.sub)}`);
  }
  return m;
}
screen('p-where', {
  title: 'Where and when', group: 'Partner · Post & book', phase: 2, ref: 'P4',
  render() {
    const B = ensureBooking(); const L = STATE.location; const p = PRICE.draft(); const miss = vWhere(B);
    const sum = msSum(B); const ok = covers(L.area, B.cat);
    const deadlines = [2, 3, 5, 7, 14];
    return {
      top: postTop(3),
      body: `${postHead('Where and when', B.where === 'remote' ? 'Set a deadline for the delivery.' : 'Where the Rookie comes, and when.')}
        ${B.where === 'onsite' ? `<div class="sec-h" style="margin-top:0"><h2>Address</h2></div>
          <div class="card" style="padding:0;overflow:hidden"><div class="maps" style="height:120px;border-radius:0"><span class="road" style="top:48px"></span><span class="road v" style="left:150px"></span>${icon('location_on', 'fill', 'font-size:40px;color:var(--danger);position:relative;top:-8px')}</div>
            <div class="row" style="padding:12px 14px;align-items:flex-start">${icon(L.label === 'Home' ? 'home' : 'location_on', '', 'color:var(--accent-text)')}<span class="col" style="flex:1;min-width:0"><b>${esc(L.label)}</b><span class="small body">${L.line ? esc(L.line) + ', ' : ''}${esc(L.area)} ${esc(L.pin)}</span>
              ${!L.line ? `<span class="err" style="margin-top:4px">${icon('error')}The Rookie needs your flat and street</span>` : ''}</span>
              <button class="btn sec sm" style="width:auto" data-go="location">Change</button></div></div>
          ${!L.line ? `<button class="link" data-sheet="sheet-address" style="margin-top:6px">${icon('add')}Add full address</button>` : ''}
          ${!ok ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:10px">${icon('person_search')}<span>No verified ${esc(cat(B.cat).name.toLowerCase())} Rookies cover ${esc(L.area)} yet.</span></div>` : ''}
          <div class="sec-h"><h2>Date and time</h2></div>
          <button class="list-btn" data-sheet="sheet-slot">${icon('calendar_month', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${B.slot ? esc(whenText(B)) : 'Pick a date and time'}</b><span class="small body">${B.slot ? 'Rookie arrives within 30 min of the start' : `Earliest is ${LEAD_HOURS} h from now`}</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</button>`
        : `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink)">${icon('laptop_mac')}<span>Remote gig: no address needed. Rookies across India can apply.</span></div>
          <div class="sec-h"><h2>Deadline</h2></div>
          <div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${deadlines.map(d => `<button class="chip" aria-pressed="${B.deadline === d}" data-act="setDeadline" data-arg="${d}">${d === 7 ? '1 week' : d === 14 ? '2 weeks' : d + ' days'}<span class="small muted" style="font-weight:600">${dayLabel(d).slice(4)}</span></button>`).join('')}</div>
          ${B.deadline ? `<span class="hint" style="display:block;margin-top:8px">Delivery due by ${dayLabel(B.deadline)}, 11:59 pm. Auto-approved ${setting('autoApproveRemoteH')} h after delivery if you don't respond.</span>` : ''}
          ${B.deadline && B.deadline < B.days ? `<span class="err" style="margin-top:6px">${icon('error')}A ${B.days}-day gig needs a deadline at least ${B.days} days away</span>` : ''}`}
        <div class="sec-h"><h2>How long?</h2><span class="small muted">1 to 7 days</span></div>
        <div class="card row" style="justify-content:space-between"><span class="col"><b>${B.days} ${B.days === 1 ? 'day' : 'days'}</b><span class="small body">${B.days === 1 ? 'Done in one go' : 'Paid in milestones, released as you approve each'}</span></span>
          <span class="stepper" role="group" aria-label="Gig length in days"><button data-act="days" data-arg="-1" aria-label="One day less" ${B.days === 1 ? 'disabled' : ''}>${icon('remove')}</button><b aria-live="polite">${B.days}</b><button data-act="days" data-arg="1" aria-label="One day more" ${B.days === 7 ? 'disabled' : ''}>${icon('add')}</button></span></div>
        ${B.days > 1 ? `<div class="sec-h"><h2>Milestones</h2><button class="link" data-act="splitEven">Split evenly</button></div>
          <div class="col" style="gap:8px">${B.milestones.map((m, i) => `<div class="row" style="gap:8px"><span class="tag t-sand" style="flex:none">${i + 1}</span>
            <input class="input" id="ms-t-${i}" style="height:46px;flex:1;min-width:0" value="${esc(m.title)}" data-model="booking.milestones.${i}.title" aria-label="Milestone ${i + 1} name" aria-invalid="${!String(m.title).trim()}">
            <span class="money-in"><span>₹</span><input class="input" id="ms-a-${i}" style="height:46px;width:104px;padding-left:26px" inputmode="numeric" value="${esc(m.amount)}" data-model="booking.milestones.${i}.amount" data-num aria-label="Milestone ${i + 1} amount"></span></div>`).join('')}</div>
          <div class="kv" style="margin-top:6px"><span class="body">Total of milestones</span><b style="color:${sum === p.sub ? 'var(--success)' : 'var(--danger)'}">${rs(sum)} of ${rs(p.sub)}</b></div>
          ${sum !== p.sub ? `<span class="err">${icon('error')}${sum < p.sub ? 'Add ' + rs(p.sub - sum) : 'Remove ' + rs(sum - p.sub)} so it matches the gig amount</span>` : ''}` : ''}`,
      bar: `<button class="btn" data-act="whereContinue" ${miss.length ? 'aria-disabled="true"' : ''} data-why="${esc(miss[0] || '')}">Continue</button>`
    };
  },
  spec: {
    lead: 'Posting step 3 of 5 (P4). On-site: saved or new address and a time slot. Remote: a deadline. Length 1–7 days; more than one day splits the amount into milestones.',
    data: ['Address: <code>addresses</code> (from Location); stored as a map point so the Rookie can navigate', 'Slot: <code>gigs.slot_start</code> in IST; full slots come from Rookie availability', 'Milestones: <code>gig_milestones</code> (seq, title, amount, due date) — amounts must sum to the gig amount'],
    behaviour: ['Change → Location, which returns here', 'Add full address → address sheet', 'Date and time → slot sheet (overlay, not in the back stack)', 'Deadline chip sets the remote due date', 'Length − / + resplits milestones evenly; amounts are editable; Split evenly fixes a mismatch', 'Continue: [area not covered] → Cannot fulfil; [valid] → Price; otherwise disabled with the reason'],
    fixture: ['Slots and full slots are fixtures; today is Fri 16 Oct 2026, 9:41 am'],
    validation: ['On-site needs a full address and a slot', `Earliest slot is ${LEAD_HOURS} h from now`, 'Remote deadline ≥ the gig length', 'Every milestone named; milestones sum exactly to the gig amount'],
    edge: ['Area only (no street) after picking a popular area → asks for the full address', 'Address outside coverage → warning here, Cannot fulfil on Continue', 'Multi-day on-site gig: the slot is the first day\'s start']
  }
});
ACT.setDeadline = d => { STATE.booking.deadline = +d; render(false); };
ACT.days = d => { const B = STATE.booking; B.days = Math.max(1, Math.min(7, B.days + +d)); if (B.days > 1) splitMilestones(B, PRICE.draft().sub); else B.milestones = []; render(false); };
ACT.splitEven = () => { splitMilestones(STATE.booking, PRICE.draft().sub); render(false); };
ACT.whereContinue = () => {
  const B = STATE.booking;
  if (B.where === 'onsite' && !covers(STATE.location.area, B.cat)) { go('cannot-fulfil'); return; }   // guard: no Rookie for this address
  go('p-price');
};
sheetDef('sheet-slot', {
  render() {
    const B = STATE.booking; const u = STATE.ui.slotTmp || (STATE.ui.slotTmp = { d: B.dateIdx != null ? B.dateIdx : (DATA.slots.some(s => slotState(0, s) === 'open') ? 0 : 1), s: B.slot });
    const st = u.s ? slotState(u.d, u.s) : null;
    return {
      title: 'Pick a date and time',
      body: `<div class="chips" role="group" aria-label="Day" style="margin:0 -20px;padding:2px 20px">${[0, 1, 2, 3, 4, 5, 6].map(i => { const open = DATA.slots.filter(s => slotState(i, s) === 'open').length; return `<button class="daychip" aria-pressed="${u.d === i}" data-act="slotDay" data-arg="${i}" ${open ? '' : 'disabled'}><span class="small">${dayShort(i)}</span><b>${dayAt(i).getDate()}</b><span class="small">${open ? open + ' free' : 'Full'}</span></button>`; }).join('')}</div>
        <div class="sec-h"><h2>${esc(dayLabel(u.d))}</h2><span class="small muted">IST</span></div>
        <div class="slotgrid">${DATA.slots.map(s => { const x = slotState(u.d, s); return `<button class="slot" aria-pressed="${u.s === s && x === 'open'}" data-act="slotPick" data-arg="${s}" ${x === 'open' ? '' : 'disabled'}><b>${s}</b>${x !== 'open' ? `<span class="small">${x === 'soon' ? 'Too soon' : 'Full'}</span>` : ''}</button>`; }).join('')}</div>
        <p class="hint" style="margin-top:12px">Free cancellation until ${setting('cancelWindowHours')} h before the start.</p>`,
      bar: `<button class="btn" data-act="slotOk" ${u.s && st === 'open' ? '' : 'aria-disabled="true"'} data-why="Pick a time">${u.s && st === 'open' ? `Confirm · ${dayLabel(u.d)}, ${u.s}` : 'Pick a time'}</button>`
    };
  }
});
ACT.slotDay = d => { STATE.ui.slotTmp.d = +d; if (STATE.ui.slotTmp.s && slotState(+d, STATE.ui.slotTmp.s) !== 'open') STATE.ui.slotTmp.s = null; render(false); };
ACT.slotPick = s => { STATE.ui.slotTmp.s = s; render(false); };
ACT.slotOk = () => { const u = STATE.ui.slotTmp; STATE.booking.dateIdx = u.d; STATE.booking.slot = u.s; STATE.ui.slotTmp = null; STATE.ui.sheet = null; toast(`${dayLabel(u.d)}, ${u.s}`, 'event_available'); };

/* ---------- Price ---------- */
function cashBlock(B, p) {
  if (B.where === 'remote') return 'remote';
  if (p.sub > setting('cashCap')) return 'cap';
  return null;
}
screen('p-price', {
  title: 'Price and payment', group: 'Partner · Post & book', phase: 2, ref: 'P5',
  render() {
    const B = ensureBooking(); const p = PRICE.draft(); const c = p.cat;
    const type = p.inspect ? 'inspect' : p.hourly ? 'hourly' : 'fixed';
    const hl = p.lines.find(l => l.t.type === 'hourly');
    const T = { fixed: ['sell', 'Fixed price', 'One price for the whole job, paid now and held until done.'], hourly: ['schedule', 'Hourly', 'Rate × expected hours now. Timer rounds up to 15 min; unused time is refunded, extra time needs your OK.'], inspect: ['search', 'Inspect and quote', 'Visit fee now. The Rookie sends a quote on site; the visit fee counts towards it.'] };
    const rf = STATE.draft.rookieFirst && rookie(STATE.draft.rookieFirst);
    return {
      top: postTop(4),
      body: `${postHead('Price and payment', 'Set by your tasks. Choose how to find a Rookie and how to pay.')}
        <div class="sec-h" style="margin-top:0"><h2>Pricing</h2><span class="small muted">Set by your tasks</span></div>
        <div class="col" style="gap:8px">${c.pricing.map(k => `<div class="radio-card ${k === type ? 'on' : 'off'}" aria-current="${k === type}">${icon(T[k][0], '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${T[k][1]}</b><span class="small body">${k === type ? T[k][2] : 'Not used by the tasks in this gig'}</span></span>${k === type ? icon('check_circle', 'fill', 'color:var(--success)') : ''}</div>`).join('')}</div>
        ${hl ? `<div class="card row" style="justify-content:space-between;margin-top:10px"><span class="col"><b>Expected hours</b><span class="small body">${rs(hl.t.price)} per hour</span></span>
          <span class="stepper" role="group" aria-label="Expected hours"><button data-act="hrs" data-arg="-1" ${hl.qty <= 1 ? 'disabled' : ''} aria-label="One hour less">${icon('remove')}</button><b aria-live="polite">${hl.qty} h</b><button data-act="hrs" data-arg="1" ${hl.qty >= 8 ? 'disabled' : ''} aria-label="One hour more">${icon('add')}</button></span></div>` : ''}
        <div class="card" style="margin-top:10px"><div class="kv" style="font-size:16px"><b>${type === 'inspect' ? 'Visit fee' : 'Gig amount'}</b><b class="money" style="font-size:22px">${rs(p.sub)}</b></div>${p.save > 0 ? `<span class="small" style="color:var(--success);font-weight:800">Includes ${rs(p.save)} offer discount</span>` : ''}</div>
        <div class="sec-h"><h2>How should we find a Rookie?</h2></div>
        <div class="col" style="gap:8px">${[['instant', 'bolt', 'Instant', 'The first verified Rookie nearby to accept gets the gig. Fastest.'], ['choose', 'how_to_reg', 'I choose', `Rookies apply with a note (up to ${setting('maxApplications')}). You review profiles, chat, then pick.`]].map(([k, ic, h, d]) => `<button class="radio-card ${B.match === k ? 'on' : ''}" aria-pressed="${B.match === k}" data-act="setMatch" data-arg="${k}">${icon(ic, '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${h}${c.mode === k ? ' <span class="tag t-sand" style="height:20px;font-size:11px;vertical-align:1px">Usual for ' + esc(c.name.toLowerCase()) + '</span>' : ''}</b><span class="small body">${d}</span></span><span class="radio" aria-hidden="true"></span></button>`).join('')}</div>
        ${rf ? `<div class="notice" style="background:var(--accent-soft);color:var(--accent-text);margin-top:8px">${icon('person_check')}<span>${esc(rf.name)} gets the first offer for 30 minutes${B.match === 'choose' ? ', and is invited to apply' : ''}.</span></div>` : ''}
        <div class="sec-h"><h2>Payment</h2></div>
        <div class="col" style="gap:8px">
          <button class="radio-card ${B.payment === 'online' ? 'on' : ''}" aria-pressed="${B.payment === 'online'}" data-act="setPay" data-arg="online">${icon('verified_user', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>Pay online now</b><span class="small body">UPI, card or netbanking. Held safely and released to the Rookie when you confirm the work is done.</span></span><span class="radio" aria-hidden="true"></span></button>
          <button class="radio-card ${B.payment === 'cash' ? 'on' : ''} ${cashBlock(B, p) ? 'off' : ''}" aria-pressed="${B.payment === 'cash'}" data-act="setPay" data-arg="cash">${icon('payments', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>Cash to the Rookie</b><span class="small body">${cashBlock(B, p) === 'remote' ? 'Not available for remote gigs' : cashBlock(B, p) === 'cap' ? `Only for gigs up to ${rs(setting('cashCap'))}` : `Pay the booking fee online now, and ${rs(p.sub)} in cash when the work is done. You both confirm the cash.`}</span></span>${cashBlock(B, p) ? icon('info', '', 'color:var(--muted)') : '<span class="radio" aria-hidden="true"></span>'}</button></div>`,
      bar: `<button class="btn" data-go="p-review">Continue</button>`
    };
  },
  spec: {
    lead: 'Posting step 4 of 5 (P5). Pricing type, hours for hourly work, match mode and Online or Cash.',
    data: ['Pricing type comes from the tasks in the draft (fixed, hourly or inspect and quote)', 'Allowed types and usual match mode: <code>categories</code>', `Cash cap: settings <code>cash_cap_paise</code> (sample ${rs(setting('cashCap'))})`],
    behaviour: ['Hours − / + recomputes rate × hours (1–8 h)', 'Instant / I choose sets the match mode', 'Online selects online payment', 'Cash: [remote gig] or [amount over the cash cap] → explanation sheet, stays Online; [allowed] → selects cash', 'Continue → Review and book'],
    fixture: ['Cash cap, booking fee and the first offer window are sample values'],
    validation: ['Hourly: at least 1 hour', 'Cash only for on-site gigs up to the cap (gig-rules §6)'],
    edge: ['Changing to Remote on step 1 resets payment to Online', 'Inspect and quote with cash: the visit fee is paid in cash; the quote later is paid the same way']
  }
});
ACT.hrs = d => { const l = STATE.draft.items.find(x => task(x.taskId).type === 'hourly'); l.qty = Math.max(1, Math.min(8, l.qty + +d)); if (STATE.booking.days > 1) splitMilestones(STATE.booking, PRICE.draft().sub); render(false); };
ACT.setMatch = m => { STATE.booking.match = m; render(false); };
ACT.setPay = m => {
  if (m === 'cash') { const why = cashBlock(STATE.booking, PRICE.draft()); if (why) { openSheet('sheet-cash', why); return; } }   // guard: cash not allowed
  STATE.booking.payment = m; render(false);
};
sheetDef('sheet-cash', {
  render(why) {
    return {
      title: 'Cash isn\'t available',
      body: `<div class="empty" style="padding:4px 0 10px">${icon(why === 'remote' ? 'laptop_mac' : 'account_balance_wallet', '', 'font-size:48px;color:var(--accent-text)')}</div>
        <p class="body" style="line-height:1.55;margin-top:0">${why === 'remote' ? 'Remote gigs are paid online only, because you and the Rookie never meet to hand over cash.' : `Cash works for gigs up to ${rs(setting('cashCap'))}. This gig is ${rs(PRICE.draft().sub)}, so it is paid online and held safely until you confirm the work is done.`}</p>
        <div class="notice" style="background:var(--success-soft);color:#23603D">${icon('verified_user')}<span>Online payments are refunded in full if no Rookie takes the gig or the Rookie cancels.</span></div>`,
      bar: `<button class="btn" data-act="closeSheet">Pay online</button>`
    };
  }
});

/* ---------- Review and book ---------- */
const gstOk = v => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(v).toUpperCase());
function vReview(B) {
  const m = []; const k = B.contact;
  if (k.name.trim().length < 2) m.push('Add your name');
  if (k.other && k.otherName.trim().length < 2) m.push('Add the name of the person who will be there');
  if (k.other && !mobileOk(k.otherPhone)) m.push('Add a valid 10-digit mobile for them');
  if (B.wantGst && !gstOk(B.gstin)) m.push('Enter a valid GSTIN or untick GST invoice');
  vWhere(B).forEach(x => m.push(x));
  if (!B.consent) m.push('Tick the box to agree to the terms and cancellation policy');
  return m;
}
screen('p-review', {
  title: 'Review and publish', group: 'Partner · Post & book', phase: 3, ref: 'P6',
  render() {
    const B = ensureBooking(); const P = PRICE.total(); const k = B.contact; const L = STATE.location; const ph = STATE.docs.gigPhotos;
    const miss = vReview(B); const remote = B.where === 'remote';
    const noSlot = !remote && (B.dateIdx == null || !B.slot);
    const fee = setting('bookingFee');
    const otherErr = k.other && k.otherPhone.length >= 10 && !mobileOk(k.otherPhone);
    return {
      top: postTop(5),
      body: `${postHead('Review and publish', 'Check everything before your gig goes to Rookies.')}
        <div class="rv-sum">
          <div class="rv-row"><span class="role-ic" style="background:${grp(cat(B.cat).group).color};color:${grp(cat(B.cat).group).ink}">${icon(cat(B.cat).icon)}</span><span class="col" style="flex:1;min-width:0"><span class="rv-k">Category</span><b>${esc(cat(B.cat).name)} · ${B.match === 'instant' ? 'Instant match' : 'You choose'}</b></span><button class="link" data-go="p-post">Edit</button></div>
          <div class="rv-row"><span class="col" style="flex:1;min-width:0"><span class="rv-k">Gig title</span><b>${esc(B.title)}</b></span><button class="link" data-go="p-post">Edit</button></div>
          <div class="rv-row"><span class="col" style="flex:1;min-width:0"><span class="rv-k">Description</span><span class="small body" style="line-height:1.5">${B.desc ? esc(B.desc.length > 140 ? B.desc.slice(0, 140) + '…' : B.desc) : 'No description yet'}</span>
            ${ph.length ? `<div class="row" style="gap:6px;margin-top:8px">${ph.map(x => `<span style="width:44px;flex:none">${photoImg(x, 44)}</span>`).join('')}</div>` : ''}</span><button class="link" data-go="p-details">Edit</button></div>
          <div class="rv-row rv-2"><span class="col" style="flex:1;min-width:0"><span class="rv-k">${P.inspect ? 'Visit fee' : 'Budget'} <button class="link" data-go="p-price">Edit</button></span><b class="money">${rs(P.sub)}</b><span class="small muted">${P.inspect ? 'Quote after the visit' : P.hourly ? 'Hourly' : 'Fixed'}</span></span>
            <span class="col" style="flex:1;min-width:0"><span class="rv-k">${remote ? 'Deadline' : 'Date and time'} ${remote ? '<button class="link" data-go="p-where">Edit</button>' : `<button class="link" data-sheet="sheet-slot">${noSlot ? 'Pick' : 'Edit'}</button>`}</span><b style="${noSlot ? 'color:var(--danger)' : ''}">${esc(whenText(B))}</b><span class="small muted">${B.days} ${B.days === 1 ? 'day' : 'days'}${B.days > 1 ? ` · ${B.milestones.length} milestones` : ''}</span></span></div>
          <div class="rv-row"><span class="col" style="flex:1;min-width:0"><span class="rv-k">Location</span><span class="row" style="gap:4px;align-items:flex-start">${icon(remote ? 'laptop_mac' : 'location_on', 'fill', 'font-size:18px;color:var(--accent-text)')}<b>${remote ? 'Remote · Rookies across India' : (L.line ? esc(L.line) + ', ' : '') + esc(L.area) + ' ' + esc(L.pin)}</b></span></span>${remote ? '' : '<button class="link" data-go="location">Edit</button>'}</div></div>
        <div class="sec-h"><h2>Your details</h2></div>
        <div class="field"><label for="rv-name">Your name</label><input class="input" id="rv-name" autocomplete="name" value="${esc(k.name)}" data-model="booking.contact.name" aria-invalid="${k.name.trim().length < 2}">${k.name.trim().length < 2 ? `<span class="err">${icon('error')}Add your name</span>` : ''}</div>
        <div class="field"><span class="lbl">Mobile</span><div class="input row" style="justify-content:space-between;background:var(--paper)"><span>+91 ${esc(k.phone.replace(/(\d{5})(\d{5})/, '$1 $2'))}</span><span class="tag t-ok">${icon('verified', 'fill', 'font-size:14px')}Verified</span></div><span class="hint">The Rookie never sees your number. Calls go through a masked line.</span></div>
        ${remote ? '' : `<label class="check"><input type="checkbox" data-model="booking.contact.other" ${k.other ? 'checked' : ''}><span>Someone else will be there to meet the Rookie</span></label>
        ${k.other ? `<div class="field" style="margin-top:8px"><label for="rv-on">Their name</label><input class="input" id="rv-on" value="${esc(k.otherName)}" data-model="booking.contact.otherName" placeholder="Lakshmi (mother)"></div>
          <div class="field"><label for="rv-op">Their mobile</label><input class="input" id="rv-op" inputmode="numeric" maxlength="10" value="${esc(k.otherPhone)}" data-model="booking.contact.otherPhone" placeholder="98400 00000" aria-invalid="${otherErr}">${otherErr ? `<span class="err">${icon('error')}Enter a 10-digit mobile starting 6–9</span>` : '<span class="hint">They get the start code by SMS</span>'}</div>` : ''}`}
        <div class="field" style="margin-top:8px"><label for="rv-notes">Note for the Rookie <span class="muted" style="font-weight:600">(optional)</span></label><textarea class="input" id="rv-notes" rows="2" maxlength="300" data-model="booking.notes" placeholder="${remote ? 'Files you will share, how you like updates…' : 'Gate code, parking, which floor…'}">${esc(B.notes)}</textarea><span class="hint" style="text-align:right">${B.notes.length}/300</span></div>
        <label class="check"><input type="checkbox" data-model="booking.wantGst" ${B.wantGst ? 'checked' : ''}><span>I need a GST invoice for my business</span></label>
        ${B.wantGst ? `<div class="field" style="margin-top:8px"><label for="rv-gst">GSTIN</label><input class="input" id="rv-gst" maxlength="15" style="text-transform:uppercase" value="${esc(B.gstin)}" data-model="booking.gstin" placeholder="33ABCDE1234F1Z5" aria-invalid="${B.gstin.length === 15 && !gstOk(B.gstin)}">${B.gstin.length === 15 ? (gstOk(B.gstin) ? `<span class="hint" style="color:var(--success);font-weight:700">${icon('check', '', 'font-size:16px;vertical-align:-3px')} Valid format</span>` : `<span class="err">${icon('error')}That GSTIN doesn't look right</span>`) : '<span class="hint">15 characters</span>'}</div>` : ''}
        <div class="sec-h"><h2>Payment</h2><button class="link" data-go="p-price">Change</button></div>
        <div class="card row">${icon(P.cash ? 'payments' : 'verified_user', '', 'color:var(--accent-text)')}<span class="col" style="flex:1"><b>${P.cash ? 'Cash to the Rookie' : 'Pay online now'}</b><span class="small body">${P.cash ? 'Booking fee online now' : 'Held until you confirm the work is done'}</span></span></div>
        <div class="sec-h"><h2>Price details</h2><span class="small muted">GST included</span></div>
        <div class="card">
          ${P.lines.map(l => `<div class="kv"><span class="body">${esc(l.t.name)}${l.t.type === 'hourly' ? ` · ${l.qty} h × ${rs(l.t.price)}` : l.qty > 1 ? ' × ' + l.qty : ''}${l.add ? ' + add-ons' : ''}</span><span>${l.mrpTotal > l.total ? `<span class="strike">${rs(l.mrpTotal)}</span> ` : ''}<b>${rs(l.total)}</b></span></div>`).join('')}
          ${P.save > 0 ? `<div class="kv" style="color:var(--success)"><span>You save</span><b>${rs(P.save)}</b></div>` : ''}
          <div class="kv"><span class="body">${P.inspect ? 'Visit fee' : 'Gig amount'}</span><b>${rs(P.sub)}</b></div>
          <div class="kv"><span class="body">Booking fee</span>${P.waived ? `<span><span class="strike">${rs(fee)}</span> <b style="color:var(--success)">Free on your first gig</b></span>` : `<b>${rs(fee)}</b>`}</div>
          <div class="divider"></div>
          ${P.cash ? `<div class="kv" style="font-size:16px"><b>Pay now</b><b class="money" style="font-size:20px">${rs(P.payNow)}</b></div><div class="kv"><span class="body">Pay the Rookie in cash when done</span><b>${rs(P.payLater)}</b></div>`
          : `<div class="kv" style="font-size:16px"><b>Total</b><b class="money" style="font-size:20px">${rs(P.payNow)}</b></div>`}
          ${P.inspect ? `<span class="hint">After the visit you'll get a quote. If you accept, you pay the quote minus the ${rs(P.sub)} visit fee.</span>` : ''}
          ${P.hourly ? '<span class="hint">Unused time is refunded. Extra time needs your approval and is a separate payment.</span>' : ''}
          ${B.days > 1 ? `<div class="divider"></div>${B.milestones.map((m, i) => `<div class="kv"><span class="body">${i + 1}. ${esc(m.title)}</span><span>${rs(Number(m.amount) || 0)}</span></div>`).join('')}` : ''}</div>
        <div class="policy"><b>${icon('event_busy', '', 'font-size:18px;vertical-align:-4px')} Cancellation</b><span>Free until ${setting('cancelWindowHours')} h before the start. After that, or once the Rookie is on the way, a ${rs(setting('cancelFee'))} fee goes to the Rookie. Full refund if no Rookie takes the gig.</span><button class="link" data-sheet="sheet-policy" style="min-height:32px;padding:0">Full policy</button></div>
        <label class="check card" style="margin-top:12px;align-items:flex-start"><input type="checkbox" id="rv-consent" data-model="booking.consent" ${B.consent ? 'checked' : ''}><span>I agree to the <button class="link" data-sheet="sheet-policy" style="min-height:0;padding:0;display:inline">Partner terms and cancellation policy</button>, and the photos and description are accurate.</span></label>`,
      bar: `${miss.length ? `<span class="small" style="text-align:center;color:var(--muted);font-weight:700">${esc(miss[0])}</span>` : ''}<button class="btn" data-act="book" ${miss.length ? 'aria-disabled="true"' : ''} data-why="${esc(miss[0] || '')}">${P.payNow ? `Post gig · ${rs(P.payNow)}` : 'Post gig · nothing to pay now'}${icon('send')}</button>`
    };
  },
  spec: {
    lead: 'Posting step 5 of 5 (P6), Review and publish: one screen to check everything, fill in contact details, agree to the policy and pay.',
    data: ['Summary: shared <code>STATE.booking</code> + <code>STATE.draft</code>', 'Price: gig-rules §6 — partner_pays = gig amount + booking fee; cash gigs pay only the booking fee online', 'Policy: gig-rules §5 with sample values', 'GSTIN: <code>profiles.gstin</code> (optional)'],
    behaviour: ['Edit / Change links go back to that step (unwinding the stack)', 'Pick / Change date → slot sheet over this screen', 'Someone else will be there → name and mobile fields', 'GST invoice → GSTIN field with live format check', 'Full policy → policy sheet', 'Book: [cash and nothing to pay now] → gig posted, Finding a Rookie; otherwise → Razorpay checkout sheet'],
    fixture: ['Name and mobile come from sign-up (or the sample Partner, Priya Raman)', 'The first-gig booking fee waiver is a sample promo'],
    validation: ['Name ≥ 2 characters', 'Other person: name and a 10-digit mobile starting 6–9', 'GSTIN format 33ABCDE1234F1Z5', 'On-site: full address and slot; remote: deadline', 'Milestones sum to the gig amount', 'Consent ticked', 'Book stays disabled until all of this is valid; the first missing item shows above it'],
    edge: ['Slot passes while on this screen (over 2 h lead lost) → slot cleared, asks again', 'Price changed since the draft (offer ended) → re-confirm sheet before paying', 'Two taps on Book → one order (button busy while the order is created)']
  }
});
sheetDef('sheet-policy', {
  render() {
    const P = PRICE.total(); const pay = P.sub + (P.waived ? 0 : P.fee); const cf = setting('cancelFee');
    const rows = [['You cancel while finding a Rookie', rs(pay) + ' back'], [`You cancel more than ${setting('cancelWindowHours')} h before`, rs(pay) + ' back'], [`You cancel within ${setting('cancelWindowHours')} h, or the Rookie is on the way`, rs(Math.max(0, pay - cf)) + ' back'], ['You are not there when the Rookie arrives', 'Visit fee kept'], ['The Rookie cancels or does not show', rs(pay) + ' back'], ['No Rookie takes the gig in time', rs(pay) + ' back']];
    return {
      title: 'Cancellation policy',
      body: `<p class="body" style="margin-top:0">For this gig (you pay ${rs(pay)}). The booking fee is refunded whenever you get a full refund.</p>
        <div class="card" style="padding:4px 14px">${rows.map(([a, b]) => `<div class="kv" style="border-bottom:1px solid var(--border);padding:12px 0"><span class="body" style="flex:1">${a}</span><b style="text-align:right">${b}</b></div>`).join('')}</div>
        <p class="hint" style="margin-top:10px">Refunds reach the original payment method in 5–7 working days. Sample values; final numbers are still being decided.</p>`,
      bar: `<button class="btn" data-act="closeSheet">Got it</button>`
    };
  }
});
ACT.book = () => {
  const P = PRICE.total(); STATE.ui.orderId = 'order_P' + Math.random().toString(36).slice(2, 9).toUpperCase();
  if (!P.payNow) { postGig(0); return; }      // cash gig with the booking fee waived: nothing to charge
  STATE.ui.pay = { method: 'upi', app: null, upi: '', card: '', exp: '', cvv: '', bank: null, busy: false, outcome: 'success' };
  openSheet('sheet-pay');
};

/* ---------- Razorpay checkout (fixture) ---------- */
const luhn = n => { const d = n.replace(/\D/g, ''); if (d.length < 12) return false; let s = 0; for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; } return s % 10 === 0; };
const expOk = v => { const m = String(v).match(/^(\d{2})\s?\/\s?(\d{2})$/); if (!m) return false; const mo = +m[1], yr = 2000 + +m[2]; return mo >= 1 && mo <= 12 && (yr > 2026 || (yr === 2026 && mo >= 10)); };
function payValid(u) {
  if (u.method === 'upi') return !!u.app || /^[\w.-]{2,}@[a-z]{2,}$/i.test(u.upi);
  if (u.method === 'card') return luhn(u.card) && expOk(u.exp) && /^\d{3}$/.test(u.cvv);
  return !!u.bank;
}
sheetDef('sheet-pay', {
  render() {
    const u = STATE.ui.pay; const P = PRICE.total(); const B = STATE.booking;
    if (u.busy) return { title: 'Razorpay', body: `<div class="empty" style="padding:50px 10px">${icon('progress_activity', 'spin', 'font-size:52px;color:var(--accent-text)')}<b class="h-d" style="font-size:20px">${u.method === 'upi' ? 'Approve in your UPI app' : u.method === 'card' ? 'Verifying with your bank' : 'Redirecting to your bank'}</b><span class="body">${rs(P.payNow)} to Fetchd. Don't close the app.</span></div>` };
    const cardErr = u.card.replace(/\D/g, '').length >= 16 && !luhn(u.card);
    const expErr = u.exp.length >= 5 && !expOk(u.exp);
    return {
      title: 'Razorpay',
      body: `<div class="rzp"><span class="row" style="gap:10px">${logoMark ? logoMark(32) : ''}<span class="col"><b>Fetchd</b><span class="small" style="opacity:.8">${esc(B.title.slice(0, 32))}${B.title.length > 32 ? '…' : ''}</span></span></span><b class="money" style="font-size:22px">${rs(P.payNow)}</b></div>
        <div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:10px">${icon('science')}<span>Test mode. No real money moves.</span></div>
        <div class="seg" role="group" aria-label="Payment method" style="margin-top:12px">${[['upi', 'UPI'], ['card', 'Card'], ['nb', 'Netbanking']].map(([k, l]) => `<button aria-pressed="${u.method === k}" data-act="payMethod" data-arg="${k}">${l}</button>`).join('')}</div>
        ${u.method === 'upi' ? `<div class="sec-h"><h2>Pay with an app</h2></div><div class="appgrid">${[['gpay', 'Google Pay', '#4285F4'], ['phonepe', 'PhonePe', '#5F259F'], ['paytm', 'Paytm', '#00BAF2'], ['bhim', 'BHIM', '#F47B20']].map(([k, n, c]) => `<button class="payapp" aria-pressed="${u.app === k}" data-act="payApp" data-arg="${k}"><span style="background:${c}">${n[0]}</span>${n}</button>`).join('')}</div>
          <div class="field" style="margin-top:14px"><label for="upi-id">Or enter a UPI ID</label><input class="input" id="upi-id" value="${esc(u.upi)}" data-model="ui.pay.upi" data-after="upiTyped" placeholder="name@okhdfcbank" autocomplete="off">${u.upi && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(u.upi) ? `<span class="err">${icon('error')}A UPI ID looks like name@bank</span>` : '<span class="hint">Test: success@razorpay</span>'}</div>`
        : u.method === 'card' ? `<div class="field" style="margin-top:14px"><label for="cd-n">Card number</label><input class="input" id="cd-n" inputmode="numeric" maxlength="19" value="${esc(u.card)}" data-model="ui.pay.card" placeholder="4111 1111 1111 1111" aria-invalid="${cardErr}">${cardErr ? `<span class="err">${icon('error')}Check the card number</span>` : '<span class="hint">Test card: 4111 1111 1111 1111</span>'}</div>
          <div class="row" style="gap:10px;align-items:flex-start"><div class="field" style="flex:1"><label for="cd-e">Expiry</label><input class="input" id="cd-e" maxlength="5" value="${esc(u.exp)}" data-model="ui.pay.exp" placeholder="MM/YY" aria-invalid="${expErr}">${expErr ? `<span class="err">${icon('error')}Expired or invalid</span>` : ''}</div>
          <div class="field" style="flex:1"><label for="cd-c">CVV</label><input class="input" id="cd-c" inputmode="numeric" maxlength="3" type="password" value="${esc(u.cvv)}" data-model="ui.pay.cvv" placeholder="•••"></div></div>`
        : `<div class="sec-h"><h2>Popular banks</h2></div><div class="appgrid">${['SBI', 'HDFC', 'ICICI', 'Axis', 'Indian Bank', 'IOB'].map(b => `<button class="payapp" aria-pressed="${u.bank === b}" data-act="payBank" data-arg="${b}"><span style="background:var(--ink)">${b[0]}</span>${b}</button>`).join('')}</div>`}
        <div class="field" style="margin-top:16px"><span class="lbl">Test outcome</span><div class="seg" role="group" aria-label="Test outcome">${[['success', 'Succeeds'], ['failed', 'Fails'], ['pending', 'Stays pending']].map(([k, l]) => `<button aria-pressed="${u.outcome === k}" data-act="payOutcome" data-arg="${k}">${l}</button>`).join('')}</div></div>`,
      bar: `<button class="btn" data-act="payNow" ${payValid(u) ? '' : 'aria-disabled="true"'} data-why="${u.method === 'upi' ? 'Pick a UPI app or enter a UPI ID' : u.method === 'card' ? 'Enter a valid card, expiry and CVV' : 'Pick your bank'}">${icon('lock')}Pay ${rs(P.payNow)}</button>`
    };
  }
});
ACT.payMethod = m => { STATE.ui.pay.method = m; render(false); };
ACT.payApp = a => { STATE.ui.pay.app = STATE.ui.pay.app === a ? null : a; STATE.ui.pay.upi = ''; render(false); };
ACT.upiTyped = () => { STATE.ui.pay.app = null; };
ACT.payBank = b => { STATE.ui.pay.bank = b; render(false); };
ACT.payOutcome = o => { STATE.ui.pay.outcome = o; render(false); };
ACT.payNow = () => {
  const u = STATE.ui.pay; if (u.busy) return;            // one order even on a double tap
  u.busy = true; render(false);
  setTimeout(() => {
    u.busy = false;
    if (u.outcome === 'success') postGig(PRICE.total().payNow);
    else { STATE.ui.payFail = u.outcome; STATE.ui.sheet = null; go('pay-failed'); }
  }, 1400);
};
function postGig(paid) {
  const B = STATE.booking; const P = PRICE.total();
  const g = { id: 'g-' + (Date.now() % 100000), title: B.title, rookie: null, status: 'posted', match: B.match, when: whenText(B), amount: P.sub, cat: B.cat, where: B.where, payment: B.payment, postedAt: Date.now(), paid, rookieFirst: STATE.draft.rookieFirst, area: STATE.location.area, slotIdx: B.where === 'remote' ? null : B.dateIdx, slot: B.slot, desc: B.desc, events: [[stamp(), paid ? `Paid ${rs(paid)}, held safely` : 'Gig posted']], items: STATE.draft.items.map(x => ({ ...x, addons: [...x.addons] })), photos: STATE.docs.gigPhotos.slice(), days: B.days, milestones: B.milestones.slice(), inspect: P.inspect, hourly: P.hourly };
  DATA.partnerGigs.unshift(g);
  STATE.user.firstGigDone = true;
  STATE.draft = { items: [], cat: null, rookieFirst: null }; STATE.booking = { gigId: g.id }; STATE.docs.gigPhotos = []; STATE.ui.pay = null; STATE.ui.payFail = null;
  STATE.ui.gigView = g.id;
  go('p-waiting', { jump: true });
  toast(paid ? `Paid ${rs(paid)} · gig posted` : 'Gig posted', 'check_circle');
}
screen('pay-failed', {
  title: 'Payment', group: 'Partner · Post & book', phase: 3, ref: 'P6',
  enter() { if (!STATE.booking.cat) ensureBooking(); if (!STATE.ui.payFail) STATE.ui.payFail = 'failed'; },
  render() {
    const pend = STATE.ui.payFail === 'pending'; const P = PRICE.total(); const chk = STATE.ui.payChecking;
    return {
      body: `<div class="empty" style="padding-top:30px">${icon(pend ? 'hourglass_top' : 'credit_card_off', '', `font-size:60px;color:${pend ? 'var(--warning)' : 'var(--danger)'}`)}
          <b class="h-d" style="font-size:22px">${pend ? 'Payment is taking longer than usual' : 'Payment didn\'t go through'}</b>
          <span class="body" style="line-height:1.5">${pend ? `Your bank hasn't confirmed the ${rs(P.payNow)} yet. We'll post the gig as soon as it does.` : `Your bank declined ${rs(P.payNow)}. Nothing was charged. Your gig is saved as a draft.`}</span></div>
        <div class="card"><div class="kv"><span class="body">Order</span><b>${esc(STATE.ui.orderId || 'order_P7Kq2Lm')}</b></div><div class="kv"><span class="body">Amount</span><b>${rs(P.payNow)}</b></div><div class="kv"><span class="body">Status</span><span class="tag ${pend ? 't-warn' : 't-bad'}">${pend ? 'Pending' : 'Failed'}</span></div></div>
        <div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-top:12px">${icon('info')}<span>Money left your account? It comes back automatically in 5–7 working days, or the gig posts once the payment confirms. You will never be charged twice.</span></div>`,
      bar: `<button class="btn" data-act="retryPay" ${chk ? 'aria-busy="true"' : ''}>${chk ? icon('progress_activity', 'spin') + 'Checking your order…' : pend ? 'Check again' : 'Try again'}</button><button class="btn sec" data-go="p-review">Back to review</button>`
    };
  },
  spec: {
    lead: 'Payment failed or pending. Retry always checks the existing order first, so the Partner is never charged twice.',
    data: ['Order and payment status: <code>payments</code>, updated by the Razorpay webhook (payment.captured / payment.failed)', 'Amount is recomputed on the server'],
    behaviour: ['Try again / Check again → asks the server about the existing order: [captured] → gig posted, Finding a Rookie; [still failed] → checkout sheet again', 'Back to review → Review and book with the draft intact'],
    fixture: ['A pending payment always turns out captured on the check; a failed one reopens checkout'],
    validation: ['None'],
    edge: ['Pending for over 30 min → the order is abandoned and refunded (gig-rules §2)', 'App closed during payment → the webhook still posts the gig']
  }
});
ACT.retryPay = () => {
  STATE.ui.payChecking = true; render(false);
  setTimeout(() => {
    STATE.ui.payChecking = false;
    if (STATE.ui.payFail === 'pending') { toast('Payment confirmed', 'verified'); postGig(PRICE.total().payNow); }
    else { render(false); STATE.ui.pay = { method: 'upi', app: null, upi: '', card: '', exp: '', cvv: '', bank: null, busy: false, outcome: 'success' }; openSheet('sheet-pay'); }
  }, 1100);
};

/* ---------- Finding a Rookie (P7) ---------- */
const APPLY_AT = [1500, 3500, 6000];                // ms after posting when applications arrive (fixture)
const ACCEPT_AT = 4500;                              // ms after posting when an Instant gig is accepted (fixture)
function applicantsFor(g) {
  const pool = DATA.rookies.filter(r => r.cats.includes(g.cat));
  const list = (pool.length ? pool : DATA.rookies).slice(0, 3);
  const el = Date.now() - (g.postedAt || 0);
  return list.filter((_, i) => el >= APPLY_AT[i]);
}
function waitingGig() {
  let g = DATA.partnerGigs.find(x => x.id === STATE.ui.gigView && x.status === 'posted');
  if (!g) g = DATA.partnerGigs.find(x => x.status === 'posted');
  if (g) STATE.ui.gigView = g.id;
  return g;
}
let waitTimers = [];
screen('p-waiting', {
  title: 'Finding a Rookie', group: 'Partner · Post & book', phase: 2, ref: 'P7',
  enter() {
    waitTimers.forEach(clearTimeout); waitTimers = [];
    const g = waitingGig(); if (!g) return;
    const el = Date.now() - (g.postedAt || 0);
    const at = g.match === 'instant' ? [ACCEPT_AT] : APPLY_AT;
    at.forEach(t => { if (t > el) waitTimers.push(setTimeout(() => {
      if (g.match === 'instant' && g.status === 'posted') { const r = g.rookieFirst ? rookie(g.rookieFirst) : (rookiesFor(g.area || STATE.location.area, g.cat)[0] || DATA.rookies[0]); g.status = 'accepted'; g.rookie = r.id; (g.events = g.events || []).push([stamp(), `${r.name} accepted`]); toast(`${r.name.split(' ')[0]} accepted your gig`, 'celebration'); }
      if (NAV.cur === 'p-waiting') render(false);
    }, t - el + 30)); });
  },
  render() {
    const g = DATA.partnerGigs.find(x => x.id === STATE.ui.gigView) || waitingGig();
    if (!g) return { top: topBar('Finding a Rookie', '', { close: 'p-home' }), body: `<div class="empty">${icon('task_alt', '', 'font-size:48px;color:var(--muted)')}<b>No gig is waiting for a Rookie</b><span class="body">Post a gig and it shows here.</span><button class="btn sm" data-tab="p-home">Browse tasks</button></div>` };
    const c = cat(g.cat); const top = topBar('', `<button class="ib" data-sheet="sheet-cancelgig" aria-label="Cancel gig">${icon('more_horiz')}</button>`, { close: 'p-home' });
    const head = `<div class="card row" style="padding:12px;gap:10px">${art(c.id, 44, 'width:44px;flex:none')}<span class="col" style="flex:1;min-width:0"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g.title)}</b><span class="small body">${esc(g.when)} · ${rs(g.amount)}${g.payment === 'cash' ? ' in cash' : ' held'}</span></span></div>`;
    if (g.status === 'accepted' && g.rookie) {
      const r = rookie(g.rookie);
      return {
        top, body: `<div class="empty" style="padding-top:18px">${avatar(r, 96)}<b class="h-d" style="font-size:24px">${esc(r.name.split(' ')[0])} took your gig</b><span class="body">★ ${r.rating} · ${r.gigs} gigs · ${r.badges.map(esc).join(' · ')}</span></div>${head}
          <div class="notice" style="background:var(--success-soft);color:#23603D;margin-top:12px">${icon('lock')}<span>${g.where === 'remote' ? 'Chat is open. Share files and details there.' : `Chat is open. You'll get a start code to share when ${esc(r.name.split(' ')[0])} arrives.`}</span></div>`,
        bar: `<button class="btn" data-go="p-gig" data-gig="${g.id}">View gig</button><button class="btn sec" data-go="chat">${icon('chat')}Message ${esc(r.name.split(' ')[0])}</button>`
      };
    }
    if (g.match === 'instant') {
      const rf = g.rookieFirst && rookie(g.rookieFirst);
      const n = Math.max(rookiesFor(g.area || STATE.location.area, g.cat).length, 1) * 7;
      return {
        top, body: `<div class="radar" aria-hidden="true"><span></span><span></span><span></span>${icon(c.icon, '', 'font-size:44px;color:var(--ink);position:relative')}</div>
          <div class="col" style="align-items:center;text-align:center;gap:6px"><b class="h-d" style="font-size:22px">Finding a Rookie</b><span class="body">${rf ? `Offered to ${esc(rf.name)} first` : `Sent to ${n} verified Rookies within ${setting('maxRadiusKm')} km`}</span></div>
          ${head}
          <ol class="tl" style="margin-top:14px"><li class="done">${g.paid ? `Paid ${rs(g.paid)}, held safely` : 'Gig posted'}</li><li class="done">${rf ? `${esc(rf.name.split(' ')[0])} has 30 min to accept` : 'Offered to Rookies near you'}</li><li class="now">Waiting for the first to accept</li><li>Chat opens and you get their details</li></ol>
          <p class="hint" style="text-align:center">If nobody accepts before the slot, the gig expires and you get a full refund.</p>`,
        bar: `<button class="btn sec" data-sheet="sheet-cancelgig">Cancel gig</button>`
      };
    }
    const apps = applicantsFor(g);
    return {
      top, body: `<div class="row" style="justify-content:space-between;align-items:flex-end"><span class="col"><b class="h-d" style="font-size:22px">Applicants</b><span class="small body">${apps.length} of ${setting('maxApplications')} · pick one to assign the gig</span></span>${apps.length < 3 ? `<span class="tag t-info">${icon('progress_activity', 'spin', 'font-size:14px')}Live</span>` : ''}</div>
        <div style="margin-top:12px">${head}</div>
        <div class="col" style="gap:10px;margin-top:12px">${apps.length ? apps.map(r => `<button class="card applicant" data-go="p-rookie" data-rk="${r.id}" data-apps="${g.id}">
            <span class="row" style="gap:10px">${avatar(r, 48)}<span class="col" style="flex:1;min-width:0;text-align:left"><b>${esc(r.name)}</b><span class="small body">★ ${r.rating} · ${r.gigs} gigs · ${r.km != null ? r.km + ' km' : esc(r.area.replace('Remote · ', ''))}</span></span>${icon('chevron_right', '', 'color:var(--muted)')}</span>
            <span class="small body" style="text-align:left;line-height:1.5;display:block;margin-top:8px">"${esc(DATA.applyNotes[r.id] || 'Interested and available.')}"</span>
            <span class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${r.badges.slice(0, 2).map(b => `<span class="tag t-ok">${icon('verified', 'fill', 'font-size:14px')}${esc(b)}</span>`).join('')}</span></button>`).join('')
          : `<div class="empty">${icon('hourglass_empty', '', 'font-size:44px;color:var(--muted)')}<b>Waiting for applications</b><span class="body">Rookies who match get a notification now. Most gigs get their first application within an hour.</span></div>`}</div>`,
      bar: `<button class="btn sec" data-sheet="sheet-cancelgig">Cancel gig</button>`
    };
  },
  spec: {
    lead: 'P7 after paying. Instant: live "Finding a Rookie" until the first eligible Rookie accepts. I choose: applications arrive with a note and the Partner picks.',
    data: ['Gig row and status <code>posted</code> (realtime subscription)', 'Instant: <code>accept_gig()</code> locks the row; first accept wins', 'Choose: <code>gig_applications</code> (max 10), each with a note', 'Eligible Rookies: matching rules (verified, category, within the radius, no clash, wallet OK)'],
    behaviour: ['Instant: accepted → Rookie card, View gig → Gig detail, Message → Chat', 'Choose: applicant → their profile with a Pick button → confirm sheet', 'Cancel gig (or ⋯) → cancel sheet with a full refund while finding a Rookie', '× → Home; the gig stays in Active gigs'],
    fixture: ['Instant: a Rookie accepts 4.5 s after posting (the "first offer" Rookie if set)', 'Choose: applications arrive at 1.5 s, 3.5 s and 6 s', 'Opened from the menu → the sample Choose gig "Logo for Amma\'s Tiffin Centre"'],
    validation: ['None'],
    edge: ['No accept before the slot → expired, full refund, Cannot fulfil options', '10 applications → gig stops taking more', 'First-offer Rookie ignores for 30 min → offered to everyone']
  }
});
/* a Rookie link carries data-apps when it comes from the applicant list, so the profile shows Pick instead of Book again */
document.addEventListener('click', e => { const el = e.target.closest('[data-rk]'); if (!el || !e.target.closest('#frame')) return; STATE.ui.fromApplicants = !!el.dataset.apps; if (el.dataset.apps) STATE.booking.gigId = el.dataset.apps; }, true);
sheetDef('sheet-pick', {
  render(id) {
    const r = rookie(id); const g = DATA.partnerGigs.find(x => x.id === STATE.booking.gigId); const others = g ? applicantsFor(g).length - 1 : 0;
    return {
      title: `Pick ${r.name.split(' ')[0]}?`,
      body: `<div class="row" style="gap:12px">${avatar(r, 56)}<span class="col"><b style="font-size:17px">${esc(r.name)}</b><span class="small body">★ ${r.rating} · ${r.gigs} gigs · ${r.badges.map(esc).join(' · ')}</span></span></div>
        <ul class="ticks" style="margin-top:14px">${[`${esc(r.name.split(' ')[0])} is assigned and chat opens`, g ? `Your ${rs(g.paid != null ? g.paid : g.amount)} stays held until you approve the work` : 'Your payment stays held until you approve the work', others > 0 ? `The other ${others} ${others === 1 ? 'applicant is' : 'applicants are'} told the gig is taken` : 'Applications close'].map(x => `<li>${icon('check_circle', 'fill', 'color:var(--success);font-size:20px')}${x}</li>`).join('')}</ul>`,
      bar: `<button class="btn" data-act="pickRookie" data-arg="${r.id}">Pick ${esc(r.name.split(' ')[0])}</button><button class="btn sec" data-act="closeSheet">Keep looking</button>`
    };
  }
});
ACT.pickRookie = id => {
  const g = DATA.partnerGigs.find(x => x.id === STATE.booking.gigId); if (!g) { closeSheet(); return; }
  g.status = 'accepted'; g.rookie = id; STATE.chosenRookie = id; (g.events = g.events || []).push([stamp(), `You picked ${rookie(id).name}`]); STATE.ui.fromApplicants = false; STATE.ui.gigView = g.id;
  go('p-waiting'); toast(`${rookie(id).name.split(' ')[0]} is assigned`, 'how_to_reg');
};
/* Cancellation money (gig-rules §5): full refund while finding a Rookie or more than [2] h before the slot;
   after that, or once the Rookie is on the way, the cancel fee goes to the Rookie */
function cancelTerms(g) {
  const paid = g.paid != null ? g.paid : g.amount; const fee = setting('cancelFee');
  if (g.status === 'posted') return { refund: paid, fee: 0, why: 'No Rookie has taken it yet' };
  const hoursAway = g.slotIdx != null ? (g.slotIdx * 24 + slotHour(g.slot || '10:00 am') - (NOW.getHours() + NOW.getMinutes() / 60)) : 99;
  if (g.status === 'en_route') return { refund: Math.max(0, paid - fee), fee, why: `${rookie(g.rookie).name.split(' ')[0]} is already on the way` };
  if (hoursAway <= setting('cancelWindowHours')) return { refund: Math.max(0, paid - fee), fee, why: `The gig starts in under ${setting('cancelWindowHours')} h` };
  return { refund: paid, fee: 0, why: `More than ${setting('cancelWindowHours')} h before the start` };
}
sheetDef('sheet-cancelgig', {
  render() {
    const g = DATA.partnerGigs.find(x => x.id === STATE.ui.gigView) || waitingGig(); if (!g) return { title: 'Cancel gig', body: '' };
    const T = cancelTerms(g); const paid = g.paid != null ? g.paid : g.amount;
    return {
      title: 'Cancel this gig?',
      body: `<div class="card"><div class="kv"><span class="body">You paid</span><b>${rs(paid)}</b></div>${T.fee ? `<div class="kv"><span class="body">Cancel fee to the Rookie</span><b>−${rs(Math.min(T.fee, paid))}</b></div>` : ''}<div class="divider"></div><div class="kv" style="font-size:16px"><b>Refund</b><b class="money" style="font-size:20px;color:var(--success)">${rs(T.refund)}</b></div><span class="hint">${esc(T.why)}. Refunds reach your payment method in 5–7 working days.</span></div>
        <div class="field" style="margin-top:14px"><span class="lbl">Why are you cancelling? <span class="muted" style="font-weight:600">(optional)</span></span><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${['Plans changed', 'Found someone else', 'Taking too long', 'Wrong details'].map(x => `<button class="chip" aria-pressed="${STATE.ui.cancelWhy === x}" data-act="cancelWhy" data-arg="${x}">${x}</button>`).join('')}</div></div>`,
      bar: `<button class="btn danger" data-act="cancelGig" data-arg="${g.id}">Cancel gig · refund ${rs(T.refund)}</button><button class="btn sec" data-act="closeSheet">Keep the gig</button>`
    };
  }
});
ACT.cancelWhy = x => { STATE.ui.cancelWhy = STATE.ui.cancelWhy === x ? null : x; render(false); };
ACT.cancelGig = id => { const g = DATA.partnerGigs.find(x => x.id === id); const T = cancelTerms(g); g.refund = T.refund; g.status = 'cancelled'; (g.events = g.events || []).push([stamp(), `You cancelled · ${rs(T.refund)} refund`]); STATE.ui.cancelWhy = null; go('p-home', { jump: true }); toast(`Gig cancelled · ${rs(T.refund)} refund started`, 'undo'); };
