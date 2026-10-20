/* =========================================================
   ONBOARDING — S1 I am a, S2 Phone login, S3 OTP, S3b interest questions, S4 Basic profile, S5 Recruiter verification
   First-time order: I am a → phone → OTP → questions → profile → verification → Home. Returning users go from OTP to Home.
   ========================================================= */
const COPY = {
  en: { title: 'I am a', sub: 'Select one that applies to you', hire: 'Recruiter', hireHead: 'Got a task? Find your talent.', hireSub: 'Post gigs and find the right people for the job.', earn: 'Rookie', earnHead: 'Got skills? Make them pay.', earnSub: 'Pick gigs, show your skills, and earn money.', note: 'You can switch any time from Account.' },
  ta: { title: 'நான் ஒரு', sub: 'உங்களுக்குப் பொருந்துவதைத் தேர்ந்தெடுக்கவும்', hire: 'Recruiter', hireHead: 'வேலை இருக்கா? திறமையானவரைக் கண்டுபிடியுங்கள்.', hireSub: 'வேலைகளைப் பதிவிட்டு சரியான ஆட்களைப் பெறுங்கள்.', earn: 'Rookie', earnHead: 'திறமை இருக்கா? அதைப் பணமாக்குங்கள்.', earnSub: 'வேலைகளைத் தேர்ந்தெடுத்து, திறமையைக் காட்டி, சம்பாதியுங்கள்.', note: 'Account-இல் எப்போது வேண்டுமானாலும் மாற்றலாம்.' }
};
/* S1 I am a: the first screen, so the questions and checks after OTP fit the role */
screen('welcome', {
  title: 'I am a', group: 'Onboarding', phase: 1, ref: 'S1',
  render() {
    const c = COPY[STATE.lang]; const ta = STATE.lang === 'ta' ? 'lang="ta"' : '';
    const card = id => `<button class="who who-${id}" data-act="pickRole" data-arg="${id}">
      <span class="who-label">${c[id]}</span>
      <span class="who-head h-d" ${ta}>${c[id + 'Head']}</span>
      <span class="who-sub" ${ta}>${c[id + 'Sub']}</span></button>`;
    return {
      top: `<header class="top" style="justify-content:space-between">${logoMark(30)}<div class="seg seg-sm" role="group" aria-label="Language">
        <button aria-pressed="${STATE.lang === 'en'}" data-act="lang" data-arg="en">English</button><button aria-pressed="${STATE.lang === 'ta'}" data-act="lang" data-arg="ta" lang="ta">தமிழ்</button></div></header>`,
      body: `<div class="who-page"><h2 class="h-d" style="font-size:32px;line-height:1.1;margin:8px 0 6px;text-align:center" ${ta}>${c.title}</h2>
        <p class="body" style="margin:0 0 18px;font-size:15px;text-align:center" ${ta}>${c.sub}</p>
        <div class="col who-col">${card('hire')}${card('earn')}</div>
        <p class="small muted" style="margin:14px 0 0;text-align:center" ${ta}>${c.note}</p></div>`
    };
  },
  spec: {
    lead: 'First screen after install. One account, two modes: the choice sets the starting mode and which interest questions and verification steps follow the OTP.',
    data: ['Title and role copy: i18n strings (<code>t()</code> keys) in English; Tamil shown here as the requested second language', 'Role choice: <code>STATE.user.chose</code>, saved to the profile as the starting mode'],
    behaviour: ['English / தமிழ் swaps the copy on this screen instantly', 'Tapping the Recruiter card sets Partner mode and opens Phone login; the Recruiter questions follow the OTP', 'Tapping the Rookie card sets Rookie mode and opens Phone login; the Rookie questions follow the OTP'],
    fixture: ['Tamil copy is a draft translation; only this screen is translated in the prototype'],
    validation: ['No validation: each card is a single tap that chooses a mode and continues'],
    edge: ['Returning users pick a card, log in, and go from OTP straight to Home; logging out brings them back here', 'If the app opens from a gig link while signed out, this screen shows first and the link resumes after login']
  }
});
ACT.lang = l => { STATE.lang = l; render(false); };
ACT.pickRole = r => { STATE.user.chose = r; STATE.mode = r === 'earn' ? 'rookie' : 'partner'; go('login'); };
function logoMark(s = 32) { return `<svg width="${s}" height="${s}" viewBox="0 0 56 56" role="img" aria-label="Fetchd"><rect width="56" height="56" rx="16" fill="#123E3C"/><path d="M24 44V24a8 8 0 0 1 8-8h5" fill="none" stroke="#F1FAF8" stroke-width="6" stroke-linecap="round"/><path d="M17 29h15" stroke="#F1FAF8" stroke-width="6" stroke-linecap="round"/><circle cx="41" cy="41" r="5" fill="#D6FA72"/></svg>`; }

/* S2 Phone login */
const phoneOk = p => /^[6-9]\d{9}$/.test(p);
screen('login', {
  title: 'Phone login', group: 'Onboarding', phase: 1, ref: 'S2',
  render() {
    const u = STATE.user; const ok = phoneOk(u.phone); const touched = u.phone.length > 0;
    const valid = ok && u.consent;
    return {
      body: `<h2 class="h-d" style="font-size:26px;margin:6px 0 6px">What's your number?</h2>
        <p class="body" style="margin:0 0 20px;line-height:1.5">We'll text a 6-digit code. Your number is never shown to other people on Fetchd.</p>
        <div class="field"><label for="ph">Mobile number</label>
          <div class="row" style="gap:8px"><span class="input" style="width:76px;display:flex;align-items:center;justify-content:center;font-weight:800;background:var(--sand)">+91</span>
          <input class="input" id="ph" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="98400 12345" value="${esc(u.phone)}" data-model="user.phone" data-after="phoneClean" aria-invalid="${touched && !ok}" aria-describedby="ph-msg"></div>
          <span id="ph-msg">${touched && !ok ? `<span class="err">${icon('error')}${u.phone.length < 10 ? `${10 - u.phone.length} more digits` : 'Indian mobile numbers start with 6, 7, 8 or 9'}</span>` : `<span class="hint">New here? Any number works. ${DATA.returningPhone.replace(/(\d{5})(\d{5})/, '$1 $2')} logs in to an existing account and skips setup.</span>`}</span></div>
        <label class="check"><input type="checkbox" id="consent" data-model="user.consent" ${u.consent ? 'checked' : ''}><span>I agree to the <a href="#/ref-decisions" class="link" style="min-height:0;padding:0">Terms of Service</a> and <a href="#/ref-decisions" class="link" style="min-height:0;padding:0">Privacy Policy</a>, and to receive OTP and gig updates by SMS.</span></label>`,
      bar: `<button class="btn" data-act="sendOtp" ${valid ? '' : 'aria-disabled="true"'} data-why="${!ok ? 'Enter a valid 10-digit mobile number' : 'Please accept the terms to continue'}">Send OTP</button>`
    };
  },
  spec: {
    lead: 'Phone OTP is the only sign-in method in v1 (email is optional later).',
    data: ['Phone: typed by the user, sent to Supabase Auth, SMS through MSG91', 'Consent: stored with a timestamp and policy version'],
    behaviour: ['Typing filters out non-digits and checks the number live', 'Terms and Privacy links open the policy pages (Reference here)', 'Send OTP opens the OTP screen and starts a 30 s resend timer'],
    fixture: ['No SMS is sent. The code is always 123456', `Number ${DATA.returningPhone} is a returning Partner; any other valid number is a first-time user`],
    validation: ['10 digits starting 6–9', 'Consent checkbox required', 'Send OTP stays disabled until both are valid; tapping it while disabled explains why'],
    edge: ['Rate limit: 5 OTP requests per number per hour, then "Try again in 60 minutes"', 'Banned numbers get a generic "Can\'t sign in, contact support" message']
  }
});
ACT.phoneClean = v => { STATE.user.phone = String(v).replace(/\D/g, '').slice(0, 10); };
let resendTimer = null;
ACT.sendOtp = () => {
  STATE.user.returning = STATE.user.phone === DATA.returningPhone;
  STATE.ui.otp = ''; STATE.ui.otpError = ''; STATE.ui.otpLeft = setting('otpAttempts');
  STATE.ui.resendAt = Date.now() + 30000;
  go('otp');
  toast('Code sent to +91 ' + STATE.user.phone.replace(/(\d{5})(\d{5})/, '$1 $2'), 'sms');
};

/* S3 OTP */
screen('otp', {
  title: 'Enter code', group: 'Onboarding', phase: 1, ref: 'S3',
  enter() {
    if (!STATE.user.phone) { STATE.user.phone = '9876543210'; STATE.ui.resendAt = Date.now() + 30000; }
    clearInterval(resendTimer);
    resendTimer = setInterval(() => { const el = $('#resend'); if (!el) { clearInterval(resendTimer); return; } el.outerHTML = resendHtml(); }, 1000);
  },
  after() { const i = $('#otp-in'); i && i.focus(); },
  render() {
    const u = STATE.ui; const locked = u.otpLeft <= 0;
    const boxes = Array.from({ length: 6 }, (_, i) => `<span class="otp-box ${i === u.otp.length && !locked ? 'cur' : ''} ${u.otpError ? 'bad' : ''}">${esc(u.otp[i] || '')}</span>`).join('');
    return {
      body: `<h2 class="h-d" style="font-size:26px;margin:6px 0 6px">Enter the 6-digit code</h2>
        <p class="body" style="margin:0 0 20px;line-height:1.5">Sent to +91 ${esc(STATE.user.phone.replace(/(\d{5})(\d{5})/, '$1 $2'))}. <button class="link" data-act="back" style="min-height:0;padding:0">Change number</button></p>
        <label class="otp-wrap" for="otp-in"><span class="sr">One-time code</span>${boxes}
          <input id="otp-in" class="otp-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(u.otp)}" data-model="ui.otp" data-after="otpTyped" ${locked ? 'disabled' : ''} aria-describedby="otp-msg"></label>
        <div id="otp-msg" style="min-height:24px;margin-top:10px">${locked ? `<span class="err">${icon('lock')}Too many wrong codes. Try again in 15 minutes.</span>` : u.otpError ? `<span class="err">${icon('error')}${esc(u.otpError)}</span>` : `<span class="hint">Test code: ${DATA.testOtp}. On Android the code fills in by itself.</span>`}</div>
        ${resendHtml()}`,
      bar: `<button class="btn" data-act="verifyOtp" ${u.otp.length === 6 && !locked ? '' : 'aria-disabled="true"'} data-why="Enter all 6 digits">Verify</button>`
    };
  },
  spec: {
    lead: 'A working OTP entry: six boxes backed by one numeric field so paste and SMS auto-fill work.',
    data: ['Phone from the previous screen (shared state)', 'Attempts left and resend time: session state'],
    behaviour: ['Typing fills the boxes; the 6th digit verifies automatically', 'Correct code routes by guard: [first time] → Interest questions → Basic profile → Verification; [returning Partner] → Home; [returning, Rookie mode] → Find gigs', 'Change number goes back (pops the stack)', 'Resend is available after the 30 s countdown and resets attempts'],
    fixture: ['Correct code is 123456', 'Countdown and attempt limit are real in the prototype'],
    validation: ['Digits only, exactly 6', `Wrong code: "${setting('otpAttempts') - 1} attempts left" counts down; at 0 the field locks for 15 minutes`],
    edge: ['Expired code (after 10 minutes): "This code expired, we sent a new one"', 'No network: Verify shows the offline banner and keeps the digits']
  }
});
function resendHtml() {
  const s = Math.max(0, Math.ceil((STATE.ui.resendAt - Date.now()) / 1000));
  return `<div id="resend" class="row" style="margin-top:8px">${s > 0 ? `<span class="small muted">${icon('schedule', '', 'font-size:18px;vertical-align:-4px')} Resend code in 0:${String(s).padStart(2, '0')}</span>` : `<button class="link" data-act="resend">${icon('refresh')}Resend code</button>`}</div>`;
}
ACT.resend = () => { STATE.ui.resendAt = Date.now() + 30000; STATE.ui.otp = ''; STATE.ui.otpError = ''; STATE.ui.otpLeft = setting('otpAttempts'); render(false); toast('New code sent', 'sms'); };
ACT.otpTyped = v => { STATE.ui.otp = String(v).replace(/\D/g, '').slice(0, 6); STATE.ui.otpError = ''; if (STATE.ui.otp.length === 6) setTimeout(() => ACT.verifyOtp(), 120); };
ACT.verifyOtp = () => {
  const u = STATE.ui; if (u.otp.length !== 6 || u.otpLeft <= 0) return;
  if (u.otp !== DATA.testOtp) {
    u.otpLeft -= 1; u.otp = '';
    u.otpError = u.otpLeft > 0 ? `That code is wrong. ${u.otpLeft} ${u.otpLeft === 1 ? 'attempt' : 'attempts'} left.` : '';
    render(false); return;
  }
  STATE.user.signedIn = true; clearInterval(resendTimer);
  if (STATE.user.returning) {           // guard: returning user skips the profile
    STATE.user.name = 'Priya Raman'; STATE.user.email = 'priya.r@gmail.com';
    go(STATE.mode === 'rookie' ? 'r-find' : 'p-home', { jump: true });
    toast('Welcome back, Priya', 'waving_hand');
  } else { STATE.user.onboarded = false; STATE.ui.iq = 0; go('interests', { jump: true }); }
};

/* S3b Interest questions: 7 per role, one per page. Answers seed Rookie skills and work area, and order suggestions */
const IQ_LANGS = [['ta', 'Tamil'], ['en', 'English'], ['hi', 'Hindi'], ['te', 'Telugu'], ['kn', 'Kannada'], ['ml', 'Malayalam'], ['other', 'Other']];
const IQ = {
  earn: [
    { id: 'cats', q: 'What kind of work do you want to do?', sub: 'Pick all that fit. We\'ll show you these gigs first.', multi: true, cats: true },
    { id: 'exp', q: 'How much experience do you have in this work?', opts: [['new', 'New to it'], ['lt1', 'Under 1 year'], ['1to3', '1 to 3 years'], ['3plus', '3+ years']] },
    { id: 'where', q: 'Where do you want to work?', opts: [['onsite', 'On-site near me', 'Go to homes and shops nearby'], ['remote', 'Remote only', 'Work from home, for Partners anywhere in India'], ['both', 'Both', 'On-site gigs, plus remote ones']] },
    { id: 'km', q: 'How far will you travel for a gig?', sub: () => `On-site gigs match within ${setting('maxRadiusKm')} km during the pilot.`, show: a => a.where !== 'remote',
      opts: () => [...new Set([2, 3, setting('maxRadiusKm')])].filter(k => k <= setting('maxRadiusKm')).map(k => [String(k), `Up to ${k} km`]) },
    { id: 'free', q: 'When are you usually free?', sub: 'Pick all that fit.', multi: true, opts: [['wkam', 'Weekday mornings'], ['wkpm', 'Weekday evenings'], ['wkend', 'Weekends'], ['any', 'Flexible, any time']] },
    { id: 'time', q: 'How much time can you give?', opts: [['few', 'A few hours a week'], ['part', 'Part-time'], ['full', 'Full-time']] },
    { id: 'lang', q: 'Which languages do you speak?', sub: 'Pick all that fit.', multi: true, opts: IQ_LANGS }
  ],
  hire: [
    { id: 'cats', q: 'What do you usually need help with?', sub: 'Pick all that fit. We\'ll show these first on your home screen.', multi: true, cats: true },
    { id: 'for', q: 'Who are you hiring for?', opts: [['home', 'My home'], ['shop', 'My business or shop'], ['office', 'An office or company'], ['events', 'Events']] },
    { id: 'often', q: 'How often will you post gigs?', opts: [['once', 'Just once'], ['month', 'A few times a month'], ['week', 'Every week'], ['ongoing', 'Regularly, ongoing']] },
    { id: 'urgency', q: 'When do you usually need help?', opts: [['now', 'Same day, urgent'], ['days', 'Within a few days'], ['plan', 'I plan ahead']] },
    { id: 'budget', q: 'What\'s your usual budget per gig?', optional: true, opts: [['lt500', 'Under ₹500'], ['500', '₹500 to ₹2,000'], ['2000', '₹2,000 to ₹5,000'], ['5000', '₹5,000 or more']] },
    { id: 'matters', q: 'What matters most to you?', sub: 'Pick up to 2.', multi: true, max: 2, opts: [['price', 'Lowest price'], ['rated', 'Top rated'], ['fast', 'Fastest arrival'], ['bg', 'Background-checked Rookies']] },
    { id: 'lang', q: 'Which languages do you want to talk to Rookies in?', sub: 'Pick all that fit.', multi: true, opts: IQ_LANGS }
  ]
};
const iqRole = () => STATE.user.chose === 'earn' ? 'earn' : 'hire';
const iqAns = () => STATE.user.iq[iqRole()];
const iqList = () => IQ[iqRole()].filter(q => !q.show || q.show(iqAns()));
const iqVal = v => typeof v === 'function' ? v() : v;
screen('interests', {
  title: 'Your interests', group: 'Onboarding', phase: 1, ref: 'S3b',
  enter() { STATE.ui.iq = Math.min(STATE.ui.iq || 0, iqList().length - 1); },
  render() {
    const L = iqList(); const i = STATE.ui.iq; const Q = L[i]; const A = iqAns(); const v = A[Q.id];
    const has = Q.multi ? (v || []).length > 0 : v != null;
    const on = k => Q.multi ? (v || []).includes(k) : v === k;
    const opts = Q.cats
      ? DATA.groups.map(g => `<div class="sec-h" style="margin-top:12px"><h2>${esc(g.name)}</h2></div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${DATA.categories.filter(c => c.active !== false && c.group === g.id).map(c =>
        `<button class="chip" aria-pressed="${on(c.id)}" data-act="iqPick" data-arg="${c.id}">${icon(on(c.id) ? 'check' : c.icon, '', 'font-size:18px')}${esc(c.name)}</button>`).join('')}</div>`).join('')
      : `<div class="col" style="gap:8px">${iqVal(Q.opts).map(([k, l, d]) => `<button class="radio-card ${on(k) ? 'on' : ''}" aria-pressed="${on(k)}" data-act="iqPick" data-arg="${k}">
          <span class="col" style="flex:1;gap:2px"><b>${esc(l)}</b>${d ? `<span class="small body">${esc(d)}</span>` : ''}</span>
          ${Q.multi ? icon(on(k) ? 'check_box' : 'check_box_outline_blank', on(k) ? 'fill' : '', `color:${on(k) ? 'var(--accent-text)' : 'var(--muted)'}`) : '<span class="radio" aria-hidden="true"></span>'}</button>`).join('')}</div>`;
    const last = i === L.length - 1;
    return {
      top: `<header class="top">${i > 0 ? `<button class="ib" data-act="iqBack" aria-label="Previous question">${icon('arrow_back')}</button>` : ''}<h1>${iqRole() === 'earn' ? 'Rookie' : 'Recruiter'} · ${i + 1} of ${L.length}</h1></header>`,
      body: `<div class="meter" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${i}"><span style="width:${Math.round(i / L.length * 100)}%"></span></div>
        <h2 class="h-d" style="font-size:24px;line-height:1.2;margin:16px 0 6px">${esc(Q.q)}</h2>
        <p class="body" style="margin:0 0 14px;line-height:1.5">${esc(iqVal(Q.sub) || (Q.optional ? 'Optional. You can skip this one.' : 'Pick one.'))}</p>
        ${opts}`,
      bar: `<button class="btn" data-act="iqNext" ${has || Q.optional ? '' : 'aria-disabled="true"'} data-why="${Q.multi ? 'Pick at least one to continue' : 'Pick one to continue'}">${last ? 'Continue to your profile' : has || !Q.optional ? 'Next' : 'Skip'}</button>`
    };
  },
  spec: {
    lead: 'Shown right after the first successful OTP, before Basic profile. Seven quick tap-to-pick questions for the role chosen on Welcome, one per page.',
    data: ['Answers: <code>STATE.user.iq.earn</code> or <code>STATE.user.iq.hire</code>, saved to a <code>profile_interests</code> row per user (proposed; not in the data model yet)', 'Category options: <code>categories</code> grouped like the home tiles', `Rookie questions: work types, experience, on-site or remote, travel distance (capped at the ${setting('maxRadiusKm')} km pilot radius, hidden for remote only), free times, hours, languages`, 'Recruiter questions: categories, hiring for, how often, urgency, budget (optional), what matters most (up to 2), languages'],
    behaviour: ['Tap an option to pick it; multi-pick questions toggle', 'Next → the next question; Back arrow → the previous one with answers kept', 'Optional question with nothing picked: the button reads Skip', 'Last question → Basic profile', 'Rookie answers pre-fill Pick skills (first 6 work types), Work area (remote or on-site) and travel radius', 'Recruiter work types show as "Picked for you" on Partner Home; Rookie work types are shown first in Find gigs'],
    fixture: ['Answers live in session state only'],
    validation: ['Every question needs an answer except the Recruiter budget', 'What matters most: at most 2; a third tap explains the limit'],
    edge: ['Returning users skip this screen', 'Answers can be changed later from Account (not built in the prototype)']
  }
});
ACT.iqPick = k => {
  const Q = iqList()[STATE.ui.iq]; const A = iqAns();
  if (!Q.multi) A[Q.id] = A[Q.id] === k && Q.optional ? undefined : k;
  else { const s = A[Q.id] || (A[Q.id] = []); const j = s.indexOf(k);
    if (j >= 0) s.splice(j, 1); else if (Q.max && s.length >= Q.max) { toast(`Pick up to ${Q.max}. Remove one to add another.`, 'info'); return; } else s.push(k); }
  render(false);
};
ACT.iqNext = () => { if (STATE.ui.iq >= iqList().length - 1) { go('profile'); return; } STATE.ui.iq++; NAV.dir = 'fwd'; render(true); };
ACT.iqBack = () => { STATE.ui.iq = Math.max(0, STATE.ui.iq - 1); NAV.dir = 'back'; render(true); };

/* S4 Basic profile */
const nameOk = n => /^[A-Za-z஀-௿][A-Za-z஀-௿ .'-]{1,49}$/.test(n.trim());
const emailOk = e => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
screen('profile', {
  title: 'About you', group: 'Onboarding', phase: 1, ref: 'S4',
  render() {
    const u = STATE.user; const nOk = nameOk(u.name); const eOk = emailOk(u.email);
    const otherCity = u.city !== DATA.city;
    return {
      body: `<div class="row" style="gap:14px;margin:4px 0 18px">
          <button class="photo-pick" data-act="togglePhoto" aria-label="${u.photo ? 'Remove photo' : 'Add a profile photo'}">${u.photo ? `<span class="av" style="width:72px;height:72px;font-size:24px;background:var(--accent-soft);color:var(--accent-text)">${esc(initials(u.name) || 'You')}</span>` : icon('add_a_photo', '', 'font-size:28px')}</button>
          <div class="col" style="gap:2px"><b>Profile photo</b><span class="small body">Optional. Rookies and Partners trust a face.</span><button class="link" data-act="togglePhoto" style="min-height:32px;padding:0">${u.photo ? 'Remove' : 'Add photo'}</button></div></div>
        <div class="field"><label for="nm">Full name</label><input class="input" id="nm" autocomplete="name" value="${esc(u.name)}" data-model="user.name" placeholder="Priya Raman" aria-invalid="${u.name.length > 0 && !nOk}">
          ${u.name.length > 0 && !nOk ? `<span class="err">${icon('error')}Use letters only, at least 2</span>` : `<span class="hint">Shown to the people you work with</span>`}</div>
        <div class="field"><label for="em">Email <span class="muted" style="font-weight:600">(optional, for receipts)</span></label><input class="input" id="em" type="email" autocomplete="email" value="${esc(u.email)}" data-model="user.email" placeholder="priya@example.com" aria-invalid="${!eOk}">
          ${!eOk ? `<span class="err">${icon('error')}That email doesn't look right</span>` : ''}</div>
        <div class="field"><label for="cy">City</label><select class="input" id="cy" data-model="user.city">${['Chennai', 'Coimbatore', 'Bengaluru', 'Madurai', 'Other'].map(c => `<option ${c === u.city ? 'selected' : ''}>${c}</option>`).join('')}</select>
          ${otherCity ? `<div class="notice" style="background:var(--warning-soft);color:#854D0E;margin-top:6px">${icon('info')}<span>On-site gigs are only in ${DATA.city} during the pilot. Remote gigs (tech, design) work anywhere in India.</span></div>` : ''}</div>`,
      bar: `<button class="btn" data-act="saveProfile" ${nOk && eOk ? '' : 'aria-disabled="true"'} data-why="Add your name to continue">Continue to verification</button>`
    };
  },
  spec: {
    lead: 'Shown once, after the interest questions that follow the first successful OTP.',
    data: ['Name, email, photo, city: written to <code>profiles</code>', 'Starting mode from the Welcome choice'],
    behaviour: ['Photo control adds or removes a photo (camera or gallery in the app)', 'Continue routes by guard: [chose Hire] → Recruiter verification (Aadhaar KYC and selfie); [chose Earn] → Rookie verification checklist, with skills and work area pre-filled from the interest answers. Nobody reaches Home before verification'],
    fixture: ['Photo is simulated with an initials avatar'],
    validation: ['Name required: letters (English or Tamil), 2–50 characters', 'Email optional but must be valid if filled', 'Continue disabled until valid'],
    edge: ['City outside the pilot: warning, sign-up still allowed for remote gigs', 'Partner business name and GSTIN are added later in Account (Phase 2 for business accounts)']
  }
});
const initials = n => n.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
ACT.togglePhoto = () => { STATE.user.photo = !STATE.user.photo; render(false); };
ACT.saveProfile = () => {
  if (STATE.user.chose === 'earn') { iqSeedRookie(); STATE.mode = 'rookie'; go('r-status', { jump: true }); }
  else { STATE.mode = 'partner'; go('p-verify', { jump: true }); }
};
/* Rookie answers pre-fill the skills and work area the verification checklist needs; both stay editable there */
function iqSeedRookie() {
  const A = STATE.user.iq.earn; const R = STATE.rookie;
  if ((A.cats || []).length) R.skills = A.cats.slice(0, RV.maxSkills);
  if (A.where) R.where = A.where === 'remote' ? 'remote' : 'onsite';
  const f = rvForced(); if (f) R.where = f;
  if (A.km) R.radius = Math.min(Number(A.km), setting('maxRadiusKm'));
  if (!R.area) { const a = DATA.areas.find(x => x.name === STATE.location.area); if (a && !a.outside) R.area = a.name; }
}

/* S5 Recruiter verification: Aadhaar KYC and a selfie matched to the Aadhaar photo. Reuses the Rookie KYC and selfie screens */
screen('p-verify', {
  title: 'Verify your identity', group: 'Onboarding', phase: 1, ref: 'S5',
  enter() { STATE.ui.kycFrom = 'p-verify'; STATE.mode = 'partner'; },
  render() {
    const need = ['kyc', 'selfie']; const done = need.filter(k => rvStep(k) === 'done').length;
    const kycOk = rvStep('kyc') === 'done'; const selfieOk = ['done', 'review'].includes(rvStep('selfie'));
    const row = k => { const s = RV_STEP[k]; const st = rvStep(k); return `<button class="list-btn rv-row ${st}" data-go="${s.go}" aria-label="${s.t}: ${RV_TAG[st][0]}. Open">
      <span class="rv-row-ic">${icon(st === 'done' ? 'check' : s.ic)}</span><span class="col" style="flex:1;gap:3px;min-width:0"><b>${s.t}</b><span class="small body">${rvStepSub(k)}</span></span>${rvTag(st)}</button>`; };
    return {
      top: `<header class="top"><h1>Verify your identity</h1></header>`,
      body: `<p class="body" style="margin:0 0 12px;line-height:1.5">Every Recruiter on Fetchd is identity-checked, so Rookies know who they're working for. It takes about 6 minutes and you need the mobile number linked to your Aadhaar.</p>
        <div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:16px">${done} of ${need.length} steps done</b><span class="small muted">${kycOk && selfieOk ? 'Ready' : 'About 6 min'}</span></div>
          <div class="meter" role="progressbar" aria-label="Verification progress" aria-valuemin="0" aria-valuemax="${need.length}" aria-valuenow="${done}"><span style="width:${Math.round(done / need.length * 100)}%"></span></div></div>
        <div class="sec-h"><h2>Steps</h2><span class="small muted">Tap a step to open it</span></div>
        <div class="col" style="gap:8px">${need.map(row).join('')}</div>
        ${rvStep('selfie') === 'review' ? rvNote('info', 'hourglass_top', 'Your selfie is with our team. You can start hiring now; we\'ll notify you when it\'s approved.', 'margin-top:12px') : ''}
        ${rvNote('sand', 'lock', 'Fetchd keeps only the last 4 digits of your Aadhaar and the provider\'s reference. One Aadhaar can be linked to one account.', 'margin-top:12px')}
        ${rvDemo('skip ahead', `<button class="btn sec sm" data-act="pvFill">${icon('fast_forward')}Mark both steps done</button>`)}`,
      bar: `<button class="btn" data-act="pvDone" ${kycOk && selfieOk ? '' : 'aria-disabled="true"'} data-why="${!kycOk ? 'Finish Aadhaar KYC first' : 'Do the selfie check to continue'}">Start hiring</button>`
    };
  },
  spec: {
    lead: 'S5: Recruiters verify identity before reaching Home. Two steps only: Aadhaar KYC and a live selfie matched to the Aadhaar photo. No PAN or bank, since Recruiters pay and are never paid out.',
    data: ['Same <code>kyc_records</code> as Rookies: one person, one KYC, so a Recruiter who later becomes a Rookie keeps these two steps', 'Status per step: Not started, In review, Done or Failed'],
    behaviour: ['Each row → Aadhaar KYC or Selfie check; both come back here', 'Start hiring (KYC done, selfie done or in review) → Partner Home with an empty back stack', 'Prototype control: mark both steps done'],
    fixture: ['KYC and selfie use the same test values as the Rookie flow (Aadhaar 4918 3726 5019, OTP 123456)'],
    validation: ['Start hiring stays disabled until KYC is done and the selfie is done or in review; tapping it says what is left'],
    edge: ['Selfie in review does not block: the Recruiter goes in and is notified when it is approved', 'Aadhaar already linked to another account → KYC fails, contact support; there is no way past this screen', 'No back or close button: the only way out is to finish or close the app']
  }
});
ACT.pvFill = () => { const R = STATE.rookie; rvKycDone('5019'); R.steps.selfie = 'done'; R.selfieScore = 92; R.selfie.stage = 'pass'; render(false); toast('Both steps marked done', 'fast_forward'); };
ACT.pvDone = () => {
  STATE.user.onboarded = true; STATE.mode = 'partner'; go('p-home', { jump: true });
  toast(`Welcome to Fetchd, ${(STATE.user.name || 'there').split(' ')[0]}`, 'waving_hand');
};
