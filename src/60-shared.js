/* =========================================================
   PHASE 4c — Shared: masked chat, call and video sheet, SOS sheet, notifications, help
   ========================================================= */
/* data-chat="<thread key>" on a link opens that conversation; the Messages tab opens the list */
document.addEventListener('click', e => {
  if (!e.target.closest('#frame')) return;
  const el = e.target.closest('[data-chat],[data-tab="chat"],[data-go="chat"]'); if (!el) return;
  STATE.ui.chatWith = el.dataset.chat || null;
}, true);
const CONTACT_RX = /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|[\w.+-]+@[\w-]+\.[a-z]{2,}|wa\.me|whatsapp\.com|https?:\/\//i;
function threadMeta(key) {
  if (key === 'support') return { name: 'Fetchd support', av: `<span class="av" style="background:var(--ink);color:var(--on-dark)">${icon('support_agent', '', 'font-size:22px')}</span>`, sub: 'Replies in about 10 min', call: false };
  if (key.startsWith('partner:')) { const n = key.slice(8); return { name: n, av: partnerAv(n), sub: 'Partner · ★ ' + (DATA.rookieGigs.find(g => g.partner === n) || { prating: 4.8 }).prating, call: true }; }
  const r = rookie(key); return r ? { name: r.name, av: avatar(r), sub: '★ ' + r.rating + ' · ' + r.badges[0], call: true, r } : { name: key, av: '', sub: '', call: false };
}
function threadKeys() { return Object.keys(DATA.chats).filter(k => k === 'support' || (STATE.mode === 'rookie' ? k.startsWith('partner:') : !k.startsWith('partner:'))); }
screen('chat', {
  title: 'Messages', group: 'Shared', phase: 4, ref: 'S6', tabs: 'mode',
  enter() {
    // opened from a profile or gig without a thread named: pick the person on that screen
    if (!STATE.ui.chatWith && NAV.trail.length) {
      const prev = NAV.trail[NAV.trail.length - 1];
      if (prev === 'p-rookie') STATE.ui.chatWith = STATE.ui.rookieView;
      else if (/^p-/.test(prev)) { const g = DATA.partnerGigs.find(x => x.id === STATE.ui.gigView); if (g && g.rookie) STATE.ui.chatWith = g.rookie; }
      else if (/^r-/.test(prev)) { const g = DATA.rookieGigs.find(x => x.id === STATE.ui.rgView); if (g) STATE.ui.chatWith = 'partner:' + g.partner; }
    }
    const k = STATE.ui.chatWith; if (k && !DATA.chats[k]) DATA.chats[k] = { msgs: [] };
  },
  after() { const sc = $('#frame .scroll'); if (sc && STATE.ui.chatWith) sc.scrollTop = sc.scrollHeight; },
  render() {
    const k = STATE.ui.chatWith;
    if (!k) {
      const keys = threadKeys();
      return {
        top: `<header class="top"><h1>Messages</h1></header>`,
        body: `<div class="col" style="gap:8px">${keys.map(key => { const m = threadMeta(key); const t = DATA.chats[key]; const last = t.msgs[t.msgs.length - 1]; return `<button class="list-btn" data-go="chat" data-chat="${esc(key)}" style="min-height:72px">${m.av}<span class="col" style="flex:1;min-width:0"><span class="row" style="justify-content:space-between"><b>${esc(m.name)}</b><span class="small muted">${last ? esc(last[2]) : ''}</span></span><span class="small body" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last ? (last[0] === 'me' ? 'You: ' : '') + esc(last[3] === 'img' ? 'Photo' : last[1]) : 'Say hello'}</span></span></button>`; }).join('')}</div>
          <p class="hint" style="text-align:center;margin-top:14px">${icon('lock', '', 'font-size:14px;vertical-align:-2px')} Chats are private between you, the other side and Fetchd support.</p>`
      };
    }
    const m = threadMeta(k); const t = DATA.chats[k]; const draft = STATE.ui.chatDraft || ''; const blocked = STATE.ui.chatBlocked;
    const booked = k === 'support' || !!t.gig || (m.r && DATA.partnerGigs.some(g => g.rookie === m.r.id && ACTIVE.concat(['completed']).includes(g.status)));
    return {
      top: `<header class="top">${NAV.trail.length ? `<button class="ib" data-act="back" aria-label="Back">${icon('arrow_back')}</button>` : `<button class="ib" data-tab="chat" aria-label="All messages">${icon('arrow_back')}</button>`}${m.av}<span class="col" style="flex:1;min-width:0"><b style="font-size:16px">${esc(m.name)}</b><span class="small muted">${esc(m.sub)}</span></span>
        ${m.call ? `<button class="ib" data-sheet="sheet-call" data-arg="call|${esc(k)}" aria-label="Call (masked)">${icon('call')}</button><button class="ib" data-sheet="sheet-call" data-arg="video|${esc(k)}" aria-label="Video call">${icon('videocam')}</button>` : ''}</header>`,
      body: `${!booked ? `<div class="notice" style="background:var(--info-soft);color:var(--tech-ink);margin-bottom:10px">${icon('info')}<span>You haven't booked ${esc(m.name.split(' ')[0])} yet. Agree on the details here; the address is shared after booking.</span></div>` : ''}
        <div class="msgs">${t.msgs.map(([who, text, at, kind, src]) => `<div class="msg ${who === "me" ? "mine" : "theirs"}">${kind === 'img' ? `<img src="${src}" alt="Photo you sent" style="max-width:200px;border-radius:12px;display:block">` : esc(text)}<span>${esc(at)}</span></div>`).join('')}
          ${STATE.ui.chatTyping === k ? `<div class="msg theirs typing" aria-label="${esc(m.name)} is typing"><i></i><i></i><i></i></div>` : ''}</div>`,
      scrollStyle: 'display:flex;flex-direction:column',
      bar: `${blocked ? `<div class="notice" role="alert" style="background:var(--warning-soft);color:#854D0E;padding:10px 12px">${icon('block')}<span>Message not sent: phone numbers, emails and links are hidden to keep you both safe. ${m.call ? 'Use the call button; your number stays private.' : ''}</span></div>` : ''}
        <div class="row" style="gap:8px"><label class="ib" tabindex="0" role="button" data-keyclick aria-label="Send a photo">${icon('add_photo_alternate')}<input type="file" accept="image/*" class="sr" data-chatfile></label>
          <input class="input" id="chat-in" style="height:48px;flex:1;min-width:0" placeholder="Message" value="${esc(draft)}" data-model="ui.chatDraft" data-after="chatTyped" autocomplete="off" aria-label="Message">
          <button class="ib" style="background:var(--accent);border-color:var(--accent-text)" data-act="chatSend" ${draft.trim() ? '' : 'aria-disabled="true"'} data-why="Type a message" aria-label="Send">${icon('send')}</button></div>`
    };
  },
  spec: {
    lead: 'S6 masked chat: text and photos, masked call and video, and a banner when a message is blocked.',
    data: ['<code>messages</code> per gig (Realtime); photos in <code>gig-media</code>', 'Contact filter on the server: Indian mobile numbers, emails, WhatsApp and other links', 'Calls through Exotel virtual numbers; video in a 100ms room'],
    behaviour: ['Messages tab → list of conversations; a row → that conversation', 'From a profile or gig → straight to that person', 'Send (or Enter) → message; [contains a number, email or link] → not sent, warning banner', 'Photo icon → real image picker, photo appears in the thread', 'Call / video → call sheet'],
    fixture: ['Threads are fixtures; replies arrive automatically after 1.5 s'],
    validation: ['Empty messages can\'t be sent; max 2,000 characters; images ≤ 10 MB'],
    edge: ['Before booking: the address is not shared and a notice says so', 'Gig closed 7 days ago → chat becomes read-only', 'Offline → messages queue with a clock icon and send when back']
  }
});
ACT.chatTyped = () => { STATE.ui.chatBlocked = false; };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'chat-in') { e.preventDefault(); ACT.chatSend(); } });
ACT.chatSend = () => {
  const k = STATE.ui.chatWith; const txt = (STATE.ui.chatDraft || '').trim(); if (!txt) return;
  if (CONTACT_RX.test(txt)) { STATE.ui.chatBlocked = true; render(false); return; }               // guard: contact details blocked
  DATA.chats[k].msgs.push(['me', txt, hhmm(clockNow())]); STATE.ui.chatDraft = ''; STATE.ui.chatBlocked = false; render(false); scrollChat();
  replySoon(k);
};
function scrollChat() { const sc = $('#frame .scroll'); if (sc) sc.scrollTop = sc.scrollHeight; }
function replySoon(k) {
  setTimeout(() => { STATE.ui.chatTyping = k; if (NAV.cur === 'chat') { render(false); scrollChat(); } }, 500);
  setTimeout(() => { const r = DATA.chatReplies; DATA.chats[k].msgs.push(['them', k === 'support' ? 'Thanks, an agent is looking at this now.' : r[DATA.chats[k].msgs.length % r.length], hhmm(clockNow())]); STATE.ui.chatTyping = null; if (NAV.cur === 'chat') { render(false); scrollChat(); } }, 1700);
}
document.addEventListener('change', e => {
  const el = e.target.closest('input[type=file][data-chatfile]'); if (!el || !el.files[0]) return; const f = el.files[0]; el.value = '';
  if (!/^image\//.test(f.type) || f.size > 10 * 1048576) { toast('Choose an image under 10 MB', 'error'); return; }
  const rd = new FileReader(); rd.onload = () => { DATA.chats[STATE.ui.chatWith].msgs.push(['me', 'Photo', hhmm(clockNow()), 'img', rd.result]); render(false); scrollChat(); replySoon(STATE.ui.chatWith); }; rd.readAsDataURL(f);
});

/* ---------- S7 Call / video (masked) ---------- */
let callTimers = [];
sheetDef('sheet-call', {
  render(arg) {
    const [kind, key] = String(arg || 'call|rk-arun').split('|');
    const name = key === 'partner' ? (curRg().partner) : threadMeta(key).name;
    const c = STATE.ui.call || (STATE.ui.call = startCall());
    const secs = c.liveAt ? Math.floor((Date.now() - c.liveAt) / 1000) : 0;
    const label = c.phase === 'connecting' ? 'Connecting through Fetchd…' : c.phase === 'ringing' ? 'Ringing…' : `<span id="call-t">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</span>`;
    const ini = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    return {
      title: kind === 'video' ? 'Video call' : 'Call',
      body: kind === 'video'
        ? `<div class="vid"><div class="vid-them">${c.phase === 'live' ? `<span class="av" style="width:96px;height:96px;font-size:34px;background:var(--trades);color:var(--trades-ink)">${esc(ini)}</span>` : icon('videocam', '', 'font-size:48px;color:#fff;opacity:.6')}<span class="vid-l">${esc(name)} · ${label}</span></div><div class="vid-me ${c.camOff ? 'off' : ''}">${c.camOff ? icon('videocam_off', '', 'color:#fff') : '<span>You</span>'}</div></div>`
        : `<div class="col" style="align-items:center;text-align:center;gap:8px;padding:16px 0"><span class="av ${c.phase !== 'live' ? 'ringing' : ''}" style="width:96px;height:96px;font-size:34px;background:var(--trades);color:var(--trades-ink)">${esc(ini)}</span><b class="h-d" style="font-size:22px">${esc(name)}</b><span class="body" aria-live="polite">${label}</span><span class="small muted">${icon('lock', '', 'font-size:14px;vertical-align:-2px')} Masked line +91 80 4718 ···· · neither of you sees the other's number</span></div>`,
      bar: `<div class="row" style="gap:10px;justify-content:center">
        <button class="callbtn ${c.muted ? 'on' : ''}" data-act="callToggle" data-arg="muted" aria-pressed="${!!c.muted}" aria-label="Mute">${icon(c.muted ? 'mic_off' : 'mic')}</button>
        ${kind === 'video' ? `<button class="callbtn ${c.camOff ? 'on' : ''}" data-act="callToggle" data-arg="camOff" aria-pressed="${!!c.camOff}" aria-label="Camera">${icon(c.camOff ? 'videocam_off' : 'videocam')}</button>` : `<button class="callbtn ${c.speaker ? 'on' : ''}" data-act="callToggle" data-arg="speaker" aria-pressed="${!!c.speaker}" aria-label="Speaker">${icon('volume_up')}</button>`}
        <button class="callbtn end" data-act="callEnd" aria-label="End call">${icon('call_end')}</button></div>`
    };
  }
});
function startCall() {
  callTimers.forEach(clearTimeout); clearInterval(callTimers.iv);
  const c = { phase: 'connecting' };
  callTimers = [setTimeout(() => { c.phase = 'ringing'; if (STATE.ui.call === c) render(false); }, 900), setTimeout(() => { c.phase = 'live'; c.liveAt = Date.now(); if (STATE.ui.call === c) render(false); }, 2600)];
  callTimers.iv = setInterval(() => { const el = $('#call-t'); if (!STATE.ui.call) { clearInterval(callTimers.iv); return; } if (el && c.liveAt) { const s = Math.floor((Date.now() - c.liveAt) / 1000); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 1000);
  return c;
}
ACT.callToggle = k => { STATE.ui.call[k] = !STATE.ui.call[k]; render(false); };
ACT.callEnd = () => { const c = STATE.ui.call; const s = c && c.liveAt ? Math.floor((Date.now() - c.liveAt) / 1000) : 0; callTimers.forEach(clearTimeout); clearInterval(callTimers.iv); STATE.ui.call = null; STATE.ui.sheet = null; toast(s ? `Call ended · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Call cancelled', 'call_end'); };
/* closing the sheet any other way also ends the call */
const _closeSheet = closeSheet;
closeSheet = function () { if (STATE.ui.sheet && STATE.ui.sheet.id === 'sheet-call') { ACT.callEnd(); return; } if (STATE.ui.sheet && STATE.ui.sheet.id === 'sheet-sos' && STATE.ui.sos && STATE.ui.sos.stage === 'count') ACT.sosCancel(); _closeSheet(); };

/* ---------- S13 SOS ---------- */
let sosTimer = null;
sheetDef('sheet-sos', {
  render() {
    const u = STATE.ui.sos || (STATE.ui.sos = { stage: 'confirm', n: 5 }); const em = STATE.ui.em || { name: 'Lakshmi', rel: 'Sister' };
    if (u.stage === 'sent') return {
      title: 'Help is on the way',
      body: `<ul class="ticks">${[`Your live location is shared with the Fetchd safety team`, `${esc(em.name)} (${esc(em.rel.toLowerCase())}) got an SMS with your location`, 'An admin is calling you now', 'The gig is paused; nothing is charged while this is open'].map(x => `<li>${icon('check_circle', 'fill', 'color:var(--success);font-size:20px')}${x}</li>`).join('')}</ul>
        <a class="btn danger" href="tel:112" style="margin-top:14px">${icon('call')}Call 112 (police, ambulance)</a>`,
      bar: `<button class="btn sec" data-act="sosSafe">I'm safe now</button>`
    };
    if (u.stage === 'count') return {
      title: 'Sending SOS',
      body: `<div class="col" style="align-items:center;gap:10px;padding:10px 0"><span class="sos-count" aria-live="assertive">${u.n}</span><span class="body">Sending in ${u.n} second${u.n === 1 ? '' : 's'}. Tap Cancel if this was a mistake.</span></div>`,
      bar: `<button class="btn sec" data-act="sosCancel">Cancel</button>`
    };
    return {
      title: 'SOS',
      body: `<p class="body" style="margin-top:0;line-height:1.5">Use this if you feel unsafe during the gig. When you send it:</p>
        <ul class="ticks">${['Your location goes to the Fetchd safety team', `We text ${esc(em.name)}, your emergency contact`, 'An admin calls you within 2 minutes'].map(x => `<li>${icon('shield', '', 'color:var(--danger);font-size:20px')}${x}</li>`).join('')}</ul>
        <button class="sos-big" data-act="sosGo" aria-label="Send SOS">${icon('e911_emergency', 'fill', 'font-size:40px')}<b>Send SOS</b></button>
        <p class="hint" style="text-align:center">Change your emergency contact in Account.</p>`
    };
  }
});
ACT.sosGo = () => {
  const u = STATE.ui.sos; u.stage = 'count'; u.n = 5; render(false); clearInterval(sosTimer);
  sosTimer = setInterval(() => { u.n -= 1; if (u.n <= 0) { clearInterval(sosTimer); u.stage = 'sent'; (DATA.sosLive = DATA.sosLive || []).push({ at: stamp(), mode: STATE.mode }); if (typeof ADMIN !== 'undefined') ADMIN.sos.unshift({ id: 'S-' + (119 + DATA.sosLive.length - 1), gig: 'G-24817', by: STATE.mode === 'rookie' ? 'rookie' : 'partner', raised: clockNow(), status: 'open', place: `${STATE.location.line}, ${STATE.location.area}`, pin: [50, 46], what: 'Pressed SOS in the app during the gig. No message yet.', contactName: 'Lakshmi (sister)', contactPhone: '+91 98400 55120', sms: clockNow(), checks: {} }); toast('SOS sent', 'e911_emergency'); } render(false); }, 1000);
};
ACT.sosCancel = () => { clearInterval(sosTimer); STATE.ui.sos = { stage: 'confirm', n: 5 }; render(false); };
ACT.sosSafe = () => { STATE.ui.sos = null; STATE.ui.sheet = null; toast('Glad you are safe. Support will follow up.', 'favorite'); };

/* ---------- S11 Notifications ---------- */
screen('notifications', {
  title: 'Notifications', group: 'Shared', phase: 4, ref: 'S11',
  render() {
    const f = STATE.ui.ntf || 'all';
    const all = DATA.notifications.filter(n => n.mode === STATE.mode); const list = all.filter(n => f === 'all' || n.unread);
    const unread = all.filter(n => n.unread).length;
    return {
      top: topBar('Notifications', unread ? `<button class="link" data-act="ntfAll">Mark all read</button>` : ''),
      body: `<div class="seg" role="group" aria-label="Show"><button aria-pressed="${f === 'all'}" data-act="ntf" data-arg="all">All</button><button aria-pressed="${f === 'unread'}" data-act="ntf" data-arg="unread">Unread · ${unread}</button></div>
        <div class="col" style="gap:8px;margin-top:12px">${list.length ? list.map(n => `<button class="list-btn ntf ${n.unread ? 'unread' : ''}" data-act="ntfOpen" data-arg="${n.id}">${icon(n.icon, '', 'color:var(--accent-text)')}<span class="col" style="flex:1;min-width:0;gap:2px"><b>${esc(n.title)}</b><span class="small body">${esc(n.body)}</span><span class="small muted">${esc(n.at)}</span></span>${n.unread ? '<span class="dot" aria-label="Unread"></span>' : ''}</button>`).join('')
          : `<div class="empty">${icon('notifications_off', '', 'font-size:44px;color:var(--muted)')}<b>You're all caught up</b><span class="body">Gig updates, payments and offers show here.</span></div>`}</div>`
    };
  },
  spec: {
    lead: 'S11: notifications for the current mode; tapping one opens the related gig.',
    data: ['<code>notifications</code>: type, title, body, data (gig id), read_at', 'Also sent as push (FCM / APNs) and, for payments, SMS'],
    behaviour: ['Row → marks read and opens its gig, delivery, category or earnings', 'All / Unread filter', 'Mark all read'],
    fixture: ['Seven notifications across Partner and Rookie mode'],
    validation: ['None'],
    edge: ['Gig no longer exists → "This gig was removed" toast', 'Push permission off → banner to turn it on, with why it matters (start reminders)']
  }
});
ACT.ntf = f => { STATE.ui.ntf = f; render(false); };
ACT.ntfAll = () => { DATA.notifications.forEach(n => { if (n.mode === STATE.mode) n.unread = false; }); render(false); };
ACT.ntfOpen = id => {
  const n = DATA.notifications.find(x => x.id === id); n.unread = false;
  if (n.gig) STATE.ui.gigView = n.gig; if (n.catset) STATE.ui.catView = n.catset;
  if (n.feed) { STATE.ui.feedView_gig = n.feed; STATE.ui.rgMode = 'feed'; } if (n.rg) { STATE.ui.rgView = n.rg; STATE.ui.rgMode = 'booked'; }
  go(n.go);
};

/* ---------- S14 Help ---------- */
screen('help', {
  title: 'Help', group: 'Shared', phase: 4, ref: 'S14',
  render() {
    const q = (STATE.ui.helpq || '').trim().toLowerCase();
    const list = DATA.faq.filter(f => !q || (f.q + ' ' + f.a + ' ' + f.tag).toLowerCase().includes(q));
    return {
      body: `<div class="searchbar" style="cursor:text">${icon('search')}<input id="helpq" class="bare" placeholder="Search help" value="${esc(STATE.ui.helpq || '')}" data-model="ui.helpq" autocomplete="off" aria-label="Search help"></div>
        <div class="row" style="gap:8px;margin-top:12px"><button class="tool" style="flex:1;min-height:80px" data-go="chat" data-chat="support">${icon('support_agent')}<b>Chat with us</b><span class="small">8 am–10 pm</span></button><a class="tool" style="flex:1;min-height:80px;text-decoration:none" href="mailto:support@fetchd.in?subject=Help%20with%20Fetchd">${icon('mail')}<b>Email</b><span class="small">support@fetchd.in</span></a></div>
        <div class="sec-h"><h2>Common questions</h2>${q ? `<span class="small muted">${list.length} found</span>` : ''}</div>
        <div class="col" style="gap:8px">${list.length ? list.map(f => `<details class="faq"><summary><span>${esc(f.q)}</span>${icon('expand_more')}</summary><p>${esc(f.a)}</p><span class="tag t-sand">${esc(f.tag)}</span></details>`).join('')
          : `<div class="empty" style="padding:20px">${icon('help', '', 'font-size:40px;color:var(--muted)')}<b>No answers for "${esc(STATE.ui.helpq)}"</b><button class="btn sec sm" data-go="chat" data-chat="support">Ask support</button></div>`}</div>
        <div class="sec-h"><h2>Grievance officer</h2></div>
        <div class="card"><b>Ms. R. Anitha</b><span class="small body" style="display:block;line-height:1.6">Grievance Officer, Fetchd Technologies Pvt Ltd<br>4th Floor, Olympia Tech Park, Guindy, Chennai 600032<br><a href="mailto:grievance@fetchd.in">grievance@fetchd.in</a> · Mon–Fri, 10 am–6 pm</span><span class="hint">We acknowledge complaints within 24 hours and resolve them within 15 days, as the IT Rules 2021 require.</span></div>
        <div class="row" style="gap:16px;margin-top:12px;flex-wrap:wrap"><button class="link" data-sheet="sheet-policy">Cancellation policy</button><button class="link" data-act="openDoc" data-arg="Terms of use">Terms</button><button class="link" data-act="openDoc" data-arg="Privacy policy">Privacy</button></div>`
    };
  },
  spec: {
    lead: 'S14: FAQ search, contact support, and the grievance officer details Indian law requires.',
    data: ['FAQ: CMS content (fixtures here)', 'Support chat: a <code>support</code> thread routed to the admin inbox', 'Grievance officer: name, address, email and timelines (IT Rules 2021)'],
    behaviour: ['Search filters questions live', 'Question → expands the answer', 'Chat with us → support chat; Email → opens the mail app (real mailto link)', 'Cancellation policy → policy sheet; Terms / Privacy → document view'],
    fixture: ['Officer name, address and FAQ text are samples'],
    validation: ['None'],
    edge: ['No match → "Ask support"', 'Outside support hours → chat says when a person will reply']
  }
});
ACT.openDoc = d => toast(`${d} opens in the browser`, 'open_in_new');
