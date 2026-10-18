/* =========================================================
   ONBOARDING — S1 Welcome, S2 Phone login, S3 OTP, S4 Basic profile
   ========================================================= */
const COPY = {
  en: { title: 'I am a', sub: 'Select one that applies to you', hire: 'Recruiter', hireHead: 'Got a task? Find your talent.', hireSub: 'Post gigs and find the right people for the job.', earn: 'Rookie', earnHead: 'Got skills? Make them pay.', earnSub: 'Pick gigs, show your skills, and earn money.', note: 'You can switch any time from Account.' },
  ta: { title: 'நான் ஒரு', sub: 'உங்களுக்குப் பொருந்துவதைத் தேர்ந்தெடுக்கவும்', hire: 'Recruiter', hireHead: 'வேலை இருக்கா? திறமையானவரைக் கண்டுபிடியுங்கள்.', hireSub: 'வேலைகளைப் பதிவிட்டு சரியான ஆட்களைப் பெறுங்கள்.', earn: 'Rookie', earnHead: 'திறமை இருக்கா? அதைப் பணமாக்குங்கள்.', earnSub: 'வேலைகளைத் தேர்ந்தெடுத்து, திறமையைக் காட்டி, சம்பாதியுங்கள்.', note: 'Account-இல் எப்போது வேண்டுமானாலும் மாற்றலாம்.' }
};
screen('welcome', {
  title: 'Welcome', group: 'Onboarding', phase: 1, ref: 'S1',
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
    lead: 'First screen after install. One account, two modes, so the choice here only sets the starting mode.',
    data: ['Title and role copy: i18n strings (<code>t()</code> keys) in English; Tamil shown here as the requested second language', 'Role choice: <code>STATE.user.chose</code>, saved to the profile as the starting mode'],
    behaviour: ['English / தமிழ் swaps the copy on this screen instantly', 'Tapping the Recruiter card sets Partner mode and opens Phone login', 'Tapping the Rookie card sets Rookie mode and opens Phone login'],
    fixture: ['Tamil copy is a draft translation; only this screen is translated in the prototype'],
    validation: ['No validation: each card is a single tap that chooses a mode and continues'],
    edge: ['Returning users never see this screen again after login; logging out brings them back here', 'If the app opens from a gig link while signed out, this screen shows first and the link resumes after login']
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
          <span id="ph-msg">${touched && !ok ? `<span class="err">${icon('error')}${u.phone.length < 10 ? `${10 - u.phone.length} more digits` : 'Indian mobile numbers start with 6, 7, 8 or 9'}</span>` : `<span class="hint">Try ${DATA.returningPhone.replace(/(\d{5})(\d{5})/, '$1 $2')} to log in as a returning Partner</span>`}</span></div>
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
    behaviour: ['Typing fills the boxes; the 6th digit verifies automatically', 'Correct code routes by guard: [first time] → Basic profile; [returning Partner] → Home; [returning, Rookie mode] → Find gigs', 'Change number goes back (pops the stack)', 'Resend is available after the 30 s countdown and resets attempts'],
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
  } else go('profile', { jump: true });
};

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
      bar: `<button class="btn" data-act="saveProfile" ${nOk && eOk ? '' : 'aria-disabled="true"'} data-why="Add your name to continue">${u.chose === 'earn' ? 'Continue to Rookie setup' : 'Start hiring'}</button>`
    };
  },
  spec: {
    lead: 'Shown once, right after the first successful OTP.',
    data: ['Name, email, photo, city: written to <code>profiles</code>', 'Starting mode from the Welcome choice'],
    behaviour: ['Photo control adds or removes a photo (camera or gallery in the app)', 'Continue routes by guard: [chose Hire] → Partner Home; [chose Earn] → Rookie intro (Rookie mode is locked until KYC)'],
    fixture: ['Photo is simulated with an initials avatar'],
    validation: ['Name required: letters (English or Tamil), 2–50 characters', 'Email optional but must be valid if filled', 'Continue disabled until valid'],
    edge: ['City outside the pilot: warning, sign-up still allowed for remote gigs', 'Partner business name and GSTIN are added later in Account (Phase 2 for business accounts)']
  }
});
const initials = n => n.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
ACT.togglePhoto = () => { STATE.user.photo = !STATE.user.photo; render(false); };
ACT.saveProfile = () => {
  if (STATE.user.chose === 'earn') { STATE.mode = 'rookie'; go('r-intro', { jump: true }); }
  else { STATE.mode = 'partner'; go('p-home', { jump: true }); toast(`Welcome to Fetchd, ${STATE.user.name.split(' ')[0]}`, 'waving_hand'); }
};
