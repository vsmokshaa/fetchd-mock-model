/* =========================================================
   PHASE 5 — States (error and permission screens, offline mode) and the three Reference pages:
   States, Screen flow (SVG) and Decisions and open questions
   ========================================================= */

/* ---------- decisions and open questions (the spec panel lists the ones for each screen) ---------- */
// kind: 'conflict' = the docs and your brief disagree · 'open' = needs an answer from the team · 'default' = docs are silent, a default was picked · 'decided' = you decided it
const DECISIONS = [
  ['conflict', 'Languages at launch: English and Tamil, or English only', ['welcome', 'account'], 'The docs say English only for v1. You asked for English and Tamil. The prototype is in English and the Welcome screen switches to a draft Tamil translation, so the layout can be checked with longer Tamil strings. All copy goes through i18n keys either way.'],
  ['open', 'Pilot city', ['p-home', 'location', 'r-area', 'cannot-fulfil'], 'Not decided yet. The prototype assumes Chennai: areas, PIN codes, bank branches, the grievance officer\'s address and the travel radius all use Chennai.'],
  ['open', 'Admin sign-in: phone OTP or email, password and authenticator', ['a-login'], 'The docs say Admins sign in with phone OTP. The prototype shows email, password and a 6-digit authenticator (TOTP) code instead, because staff accounts can see KYC and move money. Pick one before the admin panel is built.'],
  ['open', 'Business numbers are samples', ['p-price', 'p-review', 'r-earnings', 'r-wallet', 'r-cash', 'a-settings'], 'The platform fee is still to be agreed with the team. Every number marked "sample" in Admin › Settings is a placeholder value: booking fee ₹49, commission 12%, the first 5 gigs commission-free, cash cap ₹2,000, late cancellation fee ₹99, wallet limit −₹500, 5 km matching radius.'],
  ['decided', 'The Partner picks a Rookie from profiles, or posts an instant gig', ['p-price', 'p-waiting', 'p-rookie'], 'From your brief: Partners review Rookie profiles, chat, then pick one. The docs also define instant gigs, where the first verified Rookie to accept gets it. Both are built; the Partner chooses on the Price step.'],
  ['decided', 'Pay into escrow when posting; cash needs both sides to confirm', ['p-review', 'pay-failed', 'p-cash', 'r-cash'], 'From your brief. Online money is held until the gig is complete. For cash, the Partner and the Rookie each confirm the amount; a mismatch opens a dispute automatically and freezes the gig.'],
  ['default', 'The gig draft works like a cart, one category per draft', ['p-draft', 'p-category', 'p-search'], 'You approved this mapping. Tasks from a second category ask to start a new draft, because one gig goes to one Rookie with one skill.'],
  ['default', 'Minimum gig value per category', ['p-draft', 'p-category'], 'Each category has a minimum (sample values). Below it, Continue opens a sheet that says how much more to add. The docs give no minimums.'],
  ['default', 'Gig photos: at least 1 for on-site gigs, at most 5, 10 MB each', ['p-details'], 'Photos help the Rookie quote and bring the right tools. Remote gigs can skip photos. The docs ask for photos but give no limits.'],
  ['default', 'Earliest slot is 2 hours from now; hourly slots 8 am to 8 pm, in IST', ['p-where'], 'Gives a Rookie time to accept and travel. Full slots are greyed out.'],
  ['default', 'Gig length 1 to 7 days; milestones must add up to the total', ['p-where'], 'Matches the "1 day to 1 week" scope. Longer work becomes separate gigs.'],
  ['default', 'Pricing type comes from the tasks', ['p-price', 'p-draft'], 'Fixed tasks are priced per item, hourly tasks need hours (1 to 8), and inspection tasks charge a visit fee that counts towards the quote.'],
  ['default', 'Instant gig: 30 minutes for the first offer', ['p-waiting'], 'If no Rookie accepts within 30 minutes, the gig is offered to all matching Rookies and the Partner can switch to choosing or cancel for a full refund.'],
  ['default', 'Booking fee waived on the first gig', ['p-price', 'p-review'], 'A launch promotion. Shown as a struck-through fee so the real price stays clear.'],
  ['default', 'GST at 18% only on Fetchd\'s booking fee', ['p-receipt'], 'The Rookie\'s price passes through to them; the receipt splits the fee into base and GST and shows the GSTIN when the Partner added business details.'],
  ['default', 'Contact details are always blocked in chat', ['chat', 'r-gig'], 'The docs block phone numbers before booking. The prototype blocks numbers, emails and links at every stage and points to the masked call button instead, so off-platform deals stay hard.'],
  ['open', 'Video calls in v1', ['chat'], 'Masked voice calls come from the docs. Video is added as an option because it helps remote gigs; confirm it is in scope for v1.'],
  ['default', 'Cancellation refunds', ['p-gig', 'p-mygigs', 'help'], 'Free until 2 hours before the start. Within 2 hours, or once the Rookie is on the way, a ₹99 fee goes to the Rookie. After work starts, cancelling becomes a dispute.'],
  ['default', 'Rookie cancellations and strikes', ['r-gig', 'r-mygigs', 'r-strikes'], 'Cancelling within 12 hours of the start adds a strike. 3 strikes in 30 days suspends the account until an Admin reviews it.'],
  ['default', '"I\'m on my way" opens 3 hours before the start', ['r-gig', 'r-enroute', 'p-track'], 'Stops live tracking from starting too early. The Partner sees the Rookie\'s dot and arrival time.'],
  ['default', 'Start and completion codes: 4 digits, 5 tries', ['p-start', 'p-done', 'r-startotp', 'r-doneotp'], 'After 5 wrong tries the code locks and support unlocks it, which stops guessing.'],
  ['default', 'Remote work: 72 hours to review, 2 rounds of changes', ['p-delivery', 'r-submit'], 'If the Partner does nothing for 72 hours the work is approved. A change request needs at least 15 characters so the Rookie knows what to fix.'],
  ['default', 'Dispute form needs at least 20 characters and allows photos', ['p-dispute', 'a-disputes', 'a-dash'], 'An Admin decides within 48 hours of the dispute being raised; money stays frozen until then and can be paid in full, split or refunded. The docs give the 48 h target but no setting for it, so it is fixed in code for now.'],
  ['default', 'Instant payout fee ₹10', ['r-earnings'], 'Normal payouts reach the bank the next working day for free. Instant payout is optional.'],
  ['default', 'SOS waits 5 seconds before sending', ['p-working', 'r-working'], 'Gives time to cancel a mistaken press. The 112 call link is always shown and needs no countdown.'],
  ['default', 'Account deletion waits for active gigs to finish', ['account'], 'Deleting is blocked while a gig is booked, in progress or in dispute, so money and ratings stay traceable.'],
  ['default', 'Offline: saved screens stay readable, actions wait', ['ref-states'], 'When the phone is offline, a banner shows on every screen and buttons that need the server say so instead of failing silently.'],
  ['default', 'Prototype controls stand in for the other side and for time passing', ['p-gig', 'p-working', 'r-gig', 'r-working', 'r-status'], 'The dashed boxes marked "Prototype control" are not part of the app. They play the other person (a Rookie accepting, a Partner paying) or skip ahead in time.'],
  ['default', 'Remote gigs while the background check is pending', ['r-status', 'r-bgcheck', 'r-find'], 'If KYC, selfie and bank are done and the Rookie has a remote skill, they can start remote gigs now; on-site gigs stay paused until the check clears. This follows eligibility rule 3, which needs a clear check only for on-site work.'],
  ['default', 'At most 6 skills per Rookie', ['r-skills'], 'Keeps profiles focused. The docs set no limit.'],
  ['default', 'Work mode follows the skills', ['r-area', 'r-status'], 'Any on-site-only skill means on-site work; all-remote skills mean remote only. The background check is needed only for on-site work.'],
  ['default', 'Selfie match thresholds', ['r-selfie', 'a-verify', 'a-settings'], 'Sample values: 80% or more passes, 60 to 79% goes to Admin review, and 3 failed liveness tries also go to review. The docs give no value, so it is a new setting, kyc_selfie_min_score.'],
  ['default', 'PAN name mismatch', ['r-bank'], 'The Rookie can use the PAN name as their profile name or ask for a manual check. A pass needs an 80% name match.'],
  ['default', 'Certificates without an expiry date', ['r-licence'], 'ITI and NSDC certificates can tick "no expiry"; licences need a future expiry date.'],
  ['open', 'One document covering several trade skills', ['r-licence'], 'For now the Rookie uploads it once for each skill.'],
  ['open', 'Appeals have no table in the data model', ['r-strikes'], 'Shown as a support ticket linked to the strike, one appeal per strike.'],
  ['open', 'How long KYC data is kept', ['r-kyc'], 'The copy says "while your account is open, then as Indian law requires". The real period needs a legal answer.'],
  ['default', 'Aadhaar Virtual ID is not supported in v1', ['r-kyc'], 'Only the 12-digit number is accepted, and only its last 4 digits are stored or shown.'],
  ['default', 'Who the signed-in admin is', ['a-login', 'a-audit'], 'Meera K., an Ops admin with the super admin role. In the prototype any @fetchd.in email signs in as her.'],
  ['open', 'Wallet adjustments need a second approval and a new table', ['a-wallets'], 'A manual credit or debit waits for a second admin. That needs a wallet_adjustments table (requested by, approved by), which the data model doesn\'t have. Only Finance or super admins can approve.'],
  ['open', 'Moderation needs a content reports table', ['a-moderation'], 'Nothing in the data model stores reports yet. Remove can add a warning or a strike.'],
  ['open', 'Support agent refund limit', ['a-payments', 'a-settings'], 'The requirements leave the amount blank. The prototype uses ₹2,000 (setting support_refund_limit_paise); above it, Finance has to refund.'],
  ['default', 'Settings keys added by the prototype', ['a-settings'], 'otp_max_attempts and first_gig_fee_waiver are not in the docs\' list of keys, so their names are new.'],
  ['default', 'Late cancellation fee must stay below the lowest category minimum', ['a-settings'], 'So cancelling never costs more than a gig. Saving a higher fee is blocked with the reason.'],
  ['default', 'Reports use the rates at the time of each gig', ['a-reports'], 'History stays at the old commission and fee when Settings change. The CSV shows rupees with 2 decimals.'],
  ['default', 'A court-check match is never approved without a human read', ['a-verify'], 'Approve stays locked until the admin opens the report. The Aadhaar photo is never shown, only the provider\'s score.'],
  ['default', 'Rejected Rookies can apply again after 30 days', ['a-verify', 'r-status'], 'The docs don\'t say.'],
  ['default', 'New categories start as hidden drafts', ['a-categories'], 'They stay out of the app until their task templates exist. Switching a category off hides it from browse, search and Rookie skills.'],
  ['default', 'Admin cancel refunds in full; reassigning only before work starts', ['a-gigs'], 'Reassign works while the gig is accepted or the Rookie is on the way, and offers only eligible Rookies.']
].map(([kind, title, screens, detail], i) => ({ n: i + 1, kind, title, screens, detail }));
const DEC_KINDS = { conflict: ['Docs vs your brief', 't-bad'], open: ['Open question', 't-warn'], default: ['Default picked', 't-info'], decided: ['Decided by you', 't-ok'] };
function addDecisions(list) { list.forEach(d => DECISIONS.push({ n: DECISIONS.length + 1, kind: d.kind || 'default', title: d.title, screens: d.screens || [], detail: d.detail || '' })); }

/* ---------- offline mode (a state the States page turns on) ---------- */
STATE.sim = { offline: false };
function offlineBar() {
  if (!STATE.sim.offline) return '';
  return `<div class="offline" role="status">${icon('wifi_off')}<span>You're offline. Showing what was saved.</span><button data-act="stRetry">${STATE.ui.stRetrying ? 'Checking…' : 'Retry'}</button></div>`;
}
ACT.stRetry = () => {
  STATE.ui.stRetrying = true; render(false);
  setTimeout(() => { STATE.ui.stRetrying = false; STATE.sim.offline = false; toast('Back online', 'wifi'); }, 900);
};
// while offline, buttons that need the server explain instead of acting
document.addEventListener('click', e => {
  if (!STATE.sim.offline) return;
  const el = e.target.closest('#phone .bar .btn, #phone .sh-bar .btn, #phone [data-act="chatSend"], #phone .demo .btn');
  if (!el || el.matches('[data-act="back"],[data-act="closeSheet"]')) return;
  e.preventDefault(); e.stopPropagation();
  toast('No connection. Try again when you\'re back online.', 'wifi_off');
}, true);

/* ---------- S-states: the error screen ---------- */
const ERRS = {
  server: { ic: 'cloud_off', h: 'Something went wrong on our side', p: 'Nothing was charged twice and your gig is safe. Try again in a moment.', code: 'FD-503' },
  timeout: { ic: 'hourglass_disabled', h: 'This is taking too long', p: 'The connection is slow. Your details are kept, so trying again picks up where you were.', code: 'FD-408' },
  gone: { ic: 'link_off', h: 'This gig is no longer available', p: 'It was cancelled, filled by another Rookie, or the link is old. Similar gigs are on Find gigs.', code: 'FD-410' }
};
screen('st-error', {
  title: 'Something went wrong', group: 'Shared', phase: 5, ref: 'States',
  render() {
    const k = STATE.ui.errKind || 'server'; const E = ERRS[k]; const busy = STATE.ui.errBusy;
    return {
      top: topBar('', '', { close: STATE.mode === 'rookie' ? 'r-find' : 'p-home' }),
      body: `<div class="empty" style="padding-top:30px">${icon(E.ic, '', 'font-size:64px;color:var(--accent-text)')}
          <b class="h-d" style="font-size:22px">${E.h}</b><span class="body" style="line-height:1.5">${E.p}</span>
          <span class="small muted">Ref ${E.code}-${String(clockNow().getHours()).padStart(2, '0')}${String(clockNow().getMinutes()).padStart(2, '0')} · quote this if you contact support</span></div>
        ${demoBox('which error', ['server', 'timeout', 'gone'].map(x => `<button class="chip" aria-pressed="${k === x}" data-act="errKind" data-arg="${x}">${{ server: 'Server error', timeout: 'Timed out', gone: 'Gig gone' }[x]}</button>`).join(''))}`,
      bar: k === 'gone'
        ? `<button class="btn" data-tab="${STATE.mode === 'rookie' ? 'r-find' : 'p-home'}">${STATE.mode === 'rookie' ? 'See other gigs' : 'Go to Home'}</button><button class="btn sec" data-go="help">Get help</button>`
        : `<button class="btn" data-act="errRetry" ${busy ? 'aria-busy="true"' : ''}>${busy ? icon('progress_activity', 'spin') + 'Trying again' : icon('refresh') + 'Try again'}</button><button class="btn sec" data-go="help">Get help</button>`
    };
  },
  spec: {
    lead: 'One error screen for anything the app can\'t recover from by itself. Smaller errors stay inline (form fields, payment failed, wrong code).',
    data: ['Error code and request id from the API response (<code>error.code</code>, <code>x-request-id</code>)', 'Logged to Sentry with the screen and the user id, never with KYC or payment data'],
    behaviour: ['Try again → repeats the last request; it works here after 1 s and returns to the screen you came from', 'Get help → Help, with the ref code ready to quote', 'Gig gone → Home (Partner) or Find gigs (Rookie)', 'Close → home tab of the current mode'],
    fixture: ['The three kinds are picked with the prototype control; in the app the API decides'],
    validation: ['Retries back off: 1 s, 2 s, 4 s, then this screen'],
    edge: ['Payment errors never come here: they go to Payment failed, which checks the order first so nobody pays twice', 'Offline is not an error: it gets the offline banner instead']
  }
});
ACT.errKind = k => { STATE.ui.errKind = k; render(false); };
ACT.errRetry = () => {
  STATE.ui.errBusy = true; render(false);
  setTimeout(() => { STATE.ui.errBusy = false; if (NAV.cur !== 'st-error') return; if (NAV.trail.length && !SCREENS[NAV.trail[NAV.trail.length - 1]].kind.match(/ref|wide/)) back(); else go(STATE.mode === 'rookie' ? 'r-find' : 'p-home', { jump: true }); toast('Loaded', 'check_circle'); }, 1000);
};

/* ---------- S-states: permission denied ---------- */
const PERMS = {
  camera: { ic: 'no_photography', h: 'Camera is off for Fetchd', p: 'The camera is used for gig photos, your selfie check and bills. You can turn it on in Settings, or pick photos from your gallery instead.', alt: 'Choose from gallery' },
  location: { ic: 'location_off', h: 'Location is off for Fetchd', p: 'Location finds Rookies near you and shares a Rookie\'s live position only during a booked gig. You can type your area instead.', alt: 'Type my area' },
  notifications: { ic: 'notifications_off', h: 'Notifications are off', p: 'Without them you could miss a Rookie accepting, a start code or a payment. Gigs still work; you will see updates when you open the app.', alt: 'Not now' }
};
screen('st-permission', {
  title: 'Permission needed', group: 'Shared', phase: 5, ref: 'States',
  render() {
    const k = STATE.ui.permKind || 'camera'; const P = PERMS[k];
    const alt = k === 'camera'
      ? `<label class="btn sec" tabindex="0" role="button" data-keyclick>${icon('photo_library')}${P.alt}<input type="file" accept="image/*" class="sr" data-permfile></label>`
      : k === 'location' ? `<button class="btn sec" data-go="location">${icon('edit_location_alt')}${P.alt}</button>`
        : `<button class="btn sec" data-act="back">${P.alt}</button>`;
    return {
      body: `<div class="empty" style="padding-top:26px">${icon(P.ic, '', 'font-size:64px;color:var(--accent-text)')}<b class="h-d" style="font-size:22px">${P.h}</b><span class="body" style="line-height:1.5">${P.p}</span></div>
        ${STATE.ui.permPhoto ? `<div class="card row" style="gap:10px;margin-top:8px"><img src="${STATE.ui.permPhoto}" alt="Photo you picked" style="width:56px;height:56px;border-radius:10px;object-fit:cover"><span class="small body">Photo picked from your gallery. In the app it goes back to the screen that asked.</span></div>` : ''}
        <ol class="small body" style="line-height:1.7;margin:14px 0 0;padding-left:20px"><li>Open Settings</li><li>Tap Apps, then Fetchd, then Permissions</li><li>Allow ${k}</li></ol>
        ${demoBox('which permission', Object.keys(PERMS).map(x => `<button class="chip" aria-pressed="${k === x}" data-act="permKind" data-arg="${x}">${x[0].toUpperCase() + x.slice(1)}</button>`).join(''))}`,
      bar: `<button class="btn" data-act="permSettings">${icon('settings')}Open Settings</button>${alt}`
    };
  },
  spec: {
    lead: 'Shown when the phone has refused a permission Fetchd needs. Always offers a way to carry on without it.',
    data: ['Permission state from the OS (<code>expo-camera</code>, <code>expo-location</code>, <code>expo-notifications</code>)', 'We ask in context first (the system prompt); this screen appears only after a "Don\'t allow"'],
    behaviour: ['Open Settings → the phone\'s Settings page for Fetchd (Linking.openSettings); on return the app checks again', 'Choose from gallery → real image picker; the photo goes back to the screen that asked', 'Type my area → Area search', 'Not now → back'],
    fixture: ['The prototype can\'t open your phone\'s Settings, so it explains what would happen'],
    validation: ['Camera is required for the selfie check (no gallery fallback there: liveness needs the live camera)'],
    edge: ['Location denied during a booked on-site gig → the Rookie can\'t tap "I\'m on my way" and is told why', 'Notifications denied → a reminder card on Home, at most once a week']
  }
});
ACT.permKind = k => { STATE.ui.permKind = k; STATE.ui.permPhoto = null; render(false); };
ACT.permSettings = () => toast('In the app this opens Settings › Fetchd › Permissions', 'settings');
document.addEventListener('change', e => {
  const inp = e.target.closest('[data-permfile]'); if (!inp || !inp.files[0]) return;
  const f = inp.files[0]; if (!/^image\//.test(f.type)) { toast('Pick an image file', 'error'); return; }
  const r = new FileReader(); r.onload = () => { STATE.ui.permPhoto = r.result; render(false); }; r.readAsDataURL(f);
});

/* ---------- Reference · States ---------- */
const STATES_LIST = [
  { ic: 'hourglass_top', name: 'Loading', when: 'A screen is fetching data for the first time.', sees: 'Grey skeleton blocks shaped like the content, never a blank screen or a lone spinner. Cached data shows at once and refreshes quietly.', can: 'Scroll and go back while it loads.', live: [['stLoad', 'p-home', 'Partner Home'], ['stLoad', 'r-find', 'Find gigs'], ['stLoad', 'p-search', 'Search']] },
  { ic: 'inbox', name: 'Empty', when: 'There is nothing to show yet, or a search or filter matches nothing.', sees: 'An icon, one line saying why it is empty, and the next useful step.', can: 'Clear the search or filter, or take the suggested step.', live: [['stEmpty', 'search', 'Search with no results'], ['stEmpty', 'feed', 'Find gigs with nothing nearby'], ['stEmpty', 'area', 'Area that doesn\'t match']] },
  { ic: 'cloud_off', name: 'Error', when: 'The server fails, a request times out, or a gig link is out of date.', sees: 'What happened in plain words, that money and data are safe, and a ref code.', can: 'Try again, get help, or go home.', live: [['stErr', 'server', 'Server error'], ['stErr', 'timeout', 'Timed out'], ['stErr', 'gone', 'Gig gone']] },
  { ic: 'wifi_off', name: 'Offline', when: 'The phone loses its connection.', sees: 'A dark banner on every screen. Saved screens stay readable.', can: 'Read and move around; actions that need the server say so. Retry checks the connection.', live: [['stOffline', 'p-home', 'Turn offline on · Partner'], ['stOffline', 'r-find', 'Turn offline on · Rookie']] },
  { ic: 'person_search', name: 'Cannot fulfil', when: 'No verified Rookie covers the area and category of the gig draft.', sees: 'Why, nearby areas that do have Rookies, and the remote option when the category allows it.', can: 'Change the area, go remote, or get notified when a Rookie joins.', live: [['stGo', 'cannot-fulfil', 'Open No Rookie here yet']] },
  { ic: 'credit_card_off', name: 'Payment failed', when: 'Razorpay declines or times out.', sees: 'That nothing was charged, or that the bank is still confirming, and the order is kept.', can: 'Retry (the order is checked first so nobody pays twice) or pick another method.', live: [['stGo', 'pay-failed', 'Open Payment failed']] },
  { ic: 'no_photography', name: 'Permission denied', when: 'The phone refused camera, location or notifications.', sees: 'Why Fetchd needs it and how to turn it on.', can: 'Open Settings, or carry on another way (gallery, typed area).', live: [['stPerm', 'camera', 'Camera'], ['stPerm', 'location', 'Location'], ['stPerm', 'notifications', 'Notifications']] },
  { ic: 'lock_clock', name: 'Locked code', when: 'A start or completion code was wrong 5 times.', sees: 'The code is locked and support can unlock it.', can: 'Ask support from the same screen.', live: [['stLocked', '', 'Open a locked start code']] },
  { ic: 'block', name: 'Suspended', when: 'A Rookie reaches 3 strikes in 30 days.', sees: 'That new gigs are paused, past gigs and earnings stay visible, and how to appeal.', can: 'Appeal a strike or talk to support.', live: [['stSusp', '', 'Open a suspended Rookie']] }
];
screen('ref-states', {
  title: 'States', group: 'Reference', kind: 'ref', phase: 5,
  render() {
    return {
      body: `<div class="ref-head"><h1>States</h1><p>Every screen has to handle the moments when there is nothing to show, the data isn't there yet, or something failed. These are the patterns the whole app uses. Each one opens live in the phone.</p>
        <div class="ref-toggle">${icon(STATE.sim.offline ? 'wifi_off' : 'wifi')}<span><b>Offline mode is ${STATE.sim.offline ? 'on' : 'off'}</b> for the whole prototype</span><button class="btn sm ${STATE.sim.offline ? 'dark' : 'sec'}" data-act="stToggleOffline">${STATE.sim.offline ? 'Turn off' : 'Turn on'}</button></div></div>
        <div class="st-grid">${STATES_LIST.map(s => `<article class="st-card"><div class="st-ic">${icon(s.ic)}</div><h2>${s.name}</h2>
          <dl><dt>When</dt><dd>${s.when}</dd><dt>What people see</dt><dd>${s.sees}</dd><dt>What they can do</dt><dd>${s.can}</dd></dl>
          <div class="st-live">${s.live.map(([a, arg, l]) => `<button class="pill-btn" data-act="${a}" data-arg="${arg}">${icon('play_arrow')}${esc(l)}</button>`).join('')}</div></article>`).join('')}</div>`
    };
  },
  spec: {
    lead: 'Reference: the loading, empty, error, offline and cannot-fulfil patterns, plus payment failed, permission denied, locked code and suspended.',
    behaviour: ['Each button opens the state live in the phone, as if you had reached it', 'Offline mode stays on across screens until you tap Retry in the banner or turn it off here'],
    fixture: ['Loading lasts 2.5 s here so you can see it; in the app it lasts as long as the request'],
    edge: ['Loading longer than 10 s turns into the timed-out error', 'An empty state never appears while loading: skeletons first, then content or empty']
  }
});
ACT.stToggleOffline = () => { STATE.sim.offline = !STATE.sim.offline; render(false); };
ACT.stLoad = id => { go(id, { jump: true }); loadFor(id, 2500); render(false); };
ACT.stEmpty = k => {
  if (k === 'search') { STATE.mode = 'partner'; STATE.ui.search = 'piano tuning'; STATE.ui.searchSection = 'all'; go('p-search', { jump: true }); }
  else if (k === 'feed') { STATE.ui.feedCat = 'creative'; STATE.ui.filters = { where: 'onsite' }; go('r-find', { jump: true }); }
  else { STATE.ui.locq = 'Madurai'; go('location', { jump: true }); }
};
ACT.stErr = k => { STATE.ui.errKind = k; go('st-error', { jump: true }); };
ACT.stOffline = id => { STATE.sim.offline = true; go(id, { jump: true }); };
ACT.stGo = id => go(id, { jump: true });
ACT.stPerm = k => { STATE.ui.permKind = k; STATE.ui.permPhoto = null; go('st-permission', { jump: true }); };
ACT.stLocked = () => { go('r-startotp', { jump: true }); STATE.ui.rso = { v: '', left: 0, err: '' }; render(false); };
ACT.stSusp = () => { STATE.rookie.strikeDemo = setting('strikeLimit'); go('r-strikes', { jump: true }); };

/* ---------- Reference · Screen flow ---------- */
// Node: [key, col, row, label?]. Keys starting "sheet-" are overlays; "x:" keys jump to another lane. Edge: [from, to, guard, opts]
const FLOW = [
  { lane: 'Onboarding', rows: 2, nodes: [['welcome', 0, 0], ['login', 1, 0], ['otp', 2, 0], ['interests', 3, 0], ['profile', 4, 0], ['p-verify', 5, 0], ['x:p-home', 6, 0, 'Partner home'], ['x:r-status', 5, 1, 'Rookie verification'], ['x:p-home|r', 3, 1, 'Home in the last mode']],
    edges: [['welcome', 'login', 'Recruiter or Rookie card'], ['login', 'otp', 'valid mobile'], ['otp', 'interests', 'right code · new'], ['interests', 'profile', '7 answers'], ['profile', 'p-verify', 'Recruiter'], ['profile', 'x:r-status', 'Rookie'], ['p-verify', 'x:p-home', 'KYC done, selfie done or in review'], ['otp', 'x:p-home|r', 'returning user']] },
  { lane: 'Partner · Home, browse and book', rows: 3, nodes: [['p-home', 0, 1], ['location', 0, 2], ['p-search', 1, 0], ['p-category', 1, 1], ['p-rookie', 2, 0], ['p-draft', 2, 1], ['sheet-min', 2, 2], ['p-details', 3, 1], ['sheet-camera', 3, 2], ['p-where', 4, 1], ['cannot-fulfil', 4, 2], ['p-price', 5, 1], ['p-review', 6, 1], ['sheet-pay', 6, 0], ['pay-failed', 7, 0], ['p-waiting', 7, 1], ['sheet-pick', 7, 2], ['x:p-gig', 8, 1, 'Gig detail']],
    edges: [['p-home', 'location', 'change area'], ['p-home', 'p-search', 'search'], ['p-home', 'p-category', 'category tile'], ['p-search', 'p-category', 'category'], ['p-search', 'p-rookie', 'Rookie'], ['p-category', 'p-draft', 'Continue'], ['p-rookie', 'p-draft', 'Book'], ['p-draft', 'sheet-min', 'below minimum'], ['p-draft', 'p-details', 'at or over minimum'], ['p-details', 'sheet-camera', 'add photo'], ['p-details', 'p-where', 'title, description, photo'], ['p-where', 'cannot-fulfil', 'no verified Rookie in area'], ['p-where', 'p-price', 'address, slot set'], ['p-price', 'p-review', 'price and match mode'], ['p-review', 'sheet-pay', 'consent ticked'], ['sheet-pay', 'pay-failed', 'declined · retry there'], ['p-review', 'p-waiting', 'paid, or cash'], ['p-waiting', 'sheet-pick', 'choose: applicants'], ['p-waiting', 'x:p-gig', 'accepted or picked']] },
  { lane: 'Partner · After booking', rows: 3, nodes: [['p-mygigs', 0, 1], ['p-gig', 1, 1], ['sheet-cancelgig', 1, 2, null], ['p-track', 2, 0], ['p-start', 3, 0], ['p-working', 4, 0], ['sheet-quote', 4, 1], ['p-done', 5, 0], ['p-cash', 6, 0], ['p-dispute', 7, 0], ['p-delivery', 3, 2], ['sheet-changes', 3, 1], ['p-rate', 7, 1], ['p-receipt', 8, 1]],
    edges: [['p-mygigs', 'p-gig', 'a gig'], ['p-gig', 'sheet-cancelgig', 'cancel'], ['p-gig', 'p-track', 'on-site · on the way'], ['p-track', 'p-start', 'arrived'], ['p-start', 'p-working', 'code given'], ['p-working', 'sheet-quote', 'quote or part'], ['p-working', 'p-done', 'Rookie finished · no open request'], ['p-done', 'p-cash', 'cash gig'], ['p-cash', 'p-dispute', 'amounts differ'], ['p-cash', 'p-rate', 'amounts match'], ['p-done', 'p-rate', 'online · code given', { via: 'below' }], ['p-gig', 'p-delivery', 'remote · work sent'], ['p-delivery', 'sheet-changes', 'changes · rounds left'], ['p-delivery', 'p-rate', 'approved, or 72 h', { late: true }], ['p-rate', 'p-receipt', 'rated or skipped']] },
  { lane: 'Rookie · Get verified', rows: 2, nodes: [['r-intro', 0, 0], ['r-skills', 1, 0], ['r-area', 2, 0], ['r-status', 3, 0], ['r-kyc', 4, 0], ['r-selfie', 5, 0], ['r-bank', 6, 0], ['r-bgcheck', 7, 0], ['r-licence', 8, 0], ['x:r-find', 3, 1, 'Find gigs']],
    edges: [['r-intro', 'r-skills', 'Get started'], ['r-skills', 'r-area', '1 to 6 skills'], ['r-area', 'r-status', 'area in city'], ['r-status', 'r-kyc', 'next step'], ['r-kyc', 'r-selfie', 'Aadhaar OTP right'], ['r-selfie', 'r-bank', 'match ≥ 80%'], ['r-bank', 'r-bgcheck', 'on-site work'], ['r-bgcheck', 'r-licence', 'licensed trade'], ['r-licence', 'r-status', 'each step returns here', { back: true, via: 'below' }], ['r-status', 'x:r-find', 'all done, or remote start']] },
  { lane: 'Rookie · Work', rows: 4, nodes: [['r-mygigs', 0, 0], ['r-find', 0, 1], ['r-gig', 1, 1], ['sheet-apply', 1, 0], ['sheet-clash', 1, 2], ['sheet-rcancel', 2, 2], ['r-strikes', 3, 2], ['r-enroute', 2, 1], ['r-startotp', 3, 1], ['r-working', 4, 1], ['sheet-rquote', 4, 0], ['r-doneotp', 5, 1], ['r-cash', 6, 1], ['r-earnings', 7, 1], ['r-wallet', 7, 0], ['sheet-instant', 7, 2], ['r-submit', 3, 3], ['sheet-sos', 4, 2]],
    edges: [['r-find', 'r-gig', 'a gig'], ['r-mygigs', 'r-gig', 'booked gig'], ['r-gig', 'sheet-apply', 'choose gig'], ['r-gig', 'sheet-clash', 'dates overlap', { side: 'left' }], ['r-gig', 'sheet-rcancel', "can't make it"], ['sheet-rcancel', 'r-strikes', 'within 12 h · strike'], ['r-gig', 'r-enroute', '≤ 3 h to start'], ['r-enroute', 'r-startotp', 'arrived'], ['r-startotp', 'r-working', 'code right'], ['r-working', 'sheet-rquote', 'needs parts'], ['r-working', 'sheet-sos', 'feels unsafe'], ['r-working', 'r-doneotp', 'finished'], ['r-doneotp', 'r-cash', 'cash gig'], ['r-cash', 'r-earnings', 'cash received'], ['r-doneotp', 'r-earnings', 'online', { via: 'above' }], ['r-earnings', 'r-wallet', 'wallet'], ['r-earnings', 'sheet-instant', 'Get now'], ['r-gig', 'r-submit', 'remote gig'], ['r-submit', 'r-earnings', 'approved', { late: true }]] },
  { lane: 'Shared · reached from tabs and most screens', rows: 1, nodes: [['chat', 0, 0], ['sheet-call', 1, 0], ['notifications', 2, 0], ['x:any', 3, 0, 'The gig or screen it names'], ['help', 4, 0], ['x:chat', 5, 0, 'Support chat'], ['st-error', 6, 0], ['st-permission', 7, 0], ['account', 8, 0]],
    edges: [['chat', 'sheet-call', 'call or video'], ['notifications', 'x:any', 'tap'], ['help', 'x:chat', 'Chat with us']] },
  { lane: 'Admin web', rows: 2, nodes: [['a-login', 0, 0], ['a-dash', 1, 0], ['a-verify', 2, 0], ['a-disputes', 3, 0], ['a-sos', 4, 0], ['a-users', 5, 0], ['a-gigs', 6, 0], ['a-payments', 7, 0], ['a-wallets', 2, 1], ['a-moderation', 3, 1], ['a-categories', 4, 1], ['a-settings', 5, 1], ['a-reports', 6, 1], ['a-audit', 7, 1]],
    edges: [['a-login', 'a-dash', 'password + authenticator'], ['a-dash', 'a-verify', 'queue'], ['a-dash', 'a-wallets', 'sidebar']] }
];
const SHEET_OWNER = { 'sheet-min': 'p-draft', 'sheet-camera': 'p-details', 'sheet-pay': 'p-review', 'sheet-pick': 'p-waiting', 'sheet-cancelgig': 'p-gig', 'sheet-quote': 'p-working', 'sheet-changes': 'p-delivery', 'sheet-apply': 'r-gig', 'sheet-clash': 'r-gig', 'sheet-rcancel': 'r-gig', 'sheet-rquote': 'r-working', 'sheet-instant': 'r-earnings', 'sheet-call': 'chat', 'sheet-sos': 'r-working' };
const SHEET_NAMES = { 'sheet-min': 'Minimum not reached', 'sheet-camera': 'Camera', 'sheet-pay': 'Razorpay checkout', 'sheet-pick': 'Pick this Rookie', 'sheet-cancelgig': 'Cancel this gig', 'sheet-quote': 'Quote and parts', 'sheet-changes': 'Ask for changes', 'sheet-apply': 'Apply', 'sheet-clash': 'Dates overlap', 'sheet-rcancel': "Can't make it", 'sheet-rquote': 'Send quote', 'sheet-instant': 'Instant payout', 'sheet-call': 'Masked call', 'sheet-sos': 'SOS' };
function wrapWords(t, max) {
  const out = []; let line = '';
  String(t).split(' ').forEach(w => { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
  if (line) out.push(line); return out;
}
function flowSvg() {
  const W = 128, H = 46, CW = 206, RH = 98, PADX = 26, LH = 40, GAP = 22;
  let y0 = 0, maxC = 0, out = '', lanesOut = '';
  FLOW.forEach(L => {
    const nodes = {}; L.nodes.forEach(([k, c, r, label]) => { nodes[k] = { k, c, r, x: PADX + c * CW, y: y0 + LH + r * RH, label }; maxC = Math.max(maxC, c); });
    const laneH = LH + (L.rows - 1) * RH + H + 34;
    lanesOut += `<rect class="fl-lane" x="6" y="${y0}" width="__W__" height="${laneH}" rx="16"/><text class="fl-lt" x="${PADX}" y="${y0 + 25}">${esc(L.lane)}</text>`;
    // edges first so nodes sit on top
    L.edges.forEach(([f, t, g, o = {}]) => {
      const a = nodes[f], b = nodes[t]; if (!a || !b) return;
      let d, lx, ly, anchor = 'middle';
      const ov = /^sheet-/.test(t) || /^sheet-/.test(f);
      if (o.via) {
        const below = o.via === 'below'; const yy = below ? Math.max(a.y, b.y) + H + 18 : Math.min(a.y, b.y) - 18;
        const ax = a.x + W / 2 + (b.c > a.c ? 20 : -20), bx = b.x + W / 2 + (b.c > a.c ? -20 : 20);
        d = `M${ax},${below ? a.y + H : a.y} V${yy} H${bx} V${below ? b.y + H + 7 : b.y - 7}`; lx = (ax + bx) / 2; ly = below ? yy + 13 : yy - 6;
      } else if (a.c === b.c) {
        const down = b.r > a.r; const x = a.x + W / 2;
        d = `M${x},${down ? a.y + H : a.y} V${down ? b.y - 7 : b.y + H + 7}`; lx = o.side === 'left' ? x - 8 : x + 8; ly = (down ? a.y + H + b.y : b.y + H + a.y) / 2 + 4; anchor = o.side === 'left' ? 'end' : 'start';
      } else if (a.r === b.r && b.c > a.c) {
        const yy = a.y + H / 2; d = `M${a.x + W},${yy} H${b.x - 7}`; lx = (a.x + W + b.x) / 2; ly = yy - 8;
      } else if (b.c < a.c) {
        const bend = o.bend != null ? o.bend : a.r === b.r ? -34 : 0; d = `M${a.x},${a.y + H / 2} C${a.x - 40},${a.y + H / 2 + bend} ${b.x + W + 40},${b.y + H / 2 + bend} ${b.x + W + 7},${b.y + H / 2}`; lx = (a.x + b.x + W) / 2; ly = (a.y + b.y) / 2 + H / 2 + bend * .75 - 4;
      } else {
        const mx = o.late ? b.x - 22 : a.x + W + (CW - W) / 2; const ay = a.y + H / 2, by = b.y + H / 2;
        d = `M${a.x + W},${ay} H${mx} V${by} H${b.x - 7}`; lx = mx; ly = (ay + by) / 2 + 4;
        if (o.late) { lx = (a.x + W + mx) / 2 + 30; ly = ay - 8; }
      }
      const lines = g ? wrapWords('[' + g + ']', o.late || o.via ? 30 : 17) : [];
      const yStart = anchor !== 'middle' ? ly - (lines.length - 1) * 6 : (a.r === b.r && !o.via && b.c > a.c) ? ly - (lines.length - 1) * 12 : ly - (lines.length - 1) * 6;
      out += `<path class="fl-e ${o.back ? 'back' : ''} ${ov ? 'ov' : ''}" d="${d}" marker-end="url(#fl-ah${o.back ? 'b' : ''})"/>`;
      if (lines.length) out += `<text class="fl-g" x="${lx}" y="${yStart}" text-anchor="${anchor}">${lines.map((l, i) => `<tspan x="${lx}" dy="${i ? 12 : 0}">${esc(l)}</tspan>`).join('')}</text>`;
    });
    Object.values(nodes).forEach(n => {
      const isSheet = /^sheet-/.test(n.k), isExit = /^x:/.test(n.k);
      const target = isExit ? n.k.slice(2).split('|')[0] : isSheet ? SHEET_OWNER[n.k] : n.k;
      const exists = !!SCREENS[target] || target === 'any';
      const title = n.label || (isSheet ? SHEET_NAMES[n.k] || n.k : SCREENS[n.k] ? SCREENS[n.k].title : n.k);
      const lines = wrapWords(title, isExit ? 18 : 17).slice(0, 2);
      const cls = isSheet ? 'sheet' : isExit ? 'exit' : SCREENS[n.k] && SCREENS[n.k].kind === 'wide' ? 'wide' : 'scr';
      const body = `<rect class="fl-n ${cls}" x="${n.x}" y="${n.y}" width="${W}" height="${H}" rx="${isExit ? 23 : isSheet ? 14 : 10}"/>
        ${isSheet ? `<text class="fl-tag" x="${n.x + 10}" y="${n.y - 5}">overlay</text>` : ''}
        <text class="fl-t ${cls}" x="${n.x + W / 2}" y="${n.y + H / 2 + (lines.length === 1 ? 4 : -3)}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${n.x + W / 2}" dy="${i ? 14 : 0}">${isExit && !i ? '→ ' : ''}${esc(l)}</tspan>`).join('')}</text>`;
      out += exists && target !== 'any' ? `<a href="#/${target}" class="fl-a" aria-label="${esc(title)}${isSheet ? ' (overlay on ' + esc(SCREENS[target].title) + ')' : ''}">${body}</a>` : `<g>${body}</g>`;
    });
    y0 += laneH + GAP;
  });
  const totalW = PADX * 2 + maxC * CW + W + 6;
  return `<svg class="flow" viewBox="0 0 ${totalW + 6} ${y0}" width="${totalW + 6}" height="${y0}" role="img" aria-label="Screen flow: every screen, the conditions for each move, and sheets as overlays">
    <defs><marker id="fl-ah" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fl-ahp"/></marker>
    <marker id="fl-ahb" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fl-ahp b"/></marker></defs>
    ${lanesOut.replace(/__W__/g, totalW - 6)}${out}</svg>`;
}
screen('ref-flow', {
  title: 'Screen flow', group: 'Reference', kind: 'ref', phase: 5,
  render() {
    const fit = STATE.ui.flowFit;
    return {
      body: `<div class="ref-head"><h1>Screen flow</h1><p>How people move between screens. Conditions that must be true for a move are in [brackets]. Sheets open over the screen they belong to and are never in the back stack. SOS opens from both Working screens and is drawn once. Every admin page is one click from the admin sidebar. Click any box to open it in the phone.</p>
        <div class="fl-legend" aria-label="Legend">
          <span><svg width="40" height="22"><rect class="fl-n scr" x="1" y="1" width="38" height="20" rx="5"/></svg>Phone screen</span>
          <span><svg width="40" height="22"><rect class="fl-n wide" x="1" y="1" width="38" height="20" rx="5"/></svg>Admin web page</span>
          <span><svg width="40" height="22"><rect class="fl-n sheet" x="1" y="1" width="38" height="20" rx="8"/></svg>Sheet (overlay)</span>
          <span><svg width="40" height="22"><rect class="fl-n exit" x="1" y="1" width="38" height="20" rx="10"/></svg>Continues in another lane</span>
          <span><svg width="46" height="22"><path class="fl-e" d="M2,11 H36" marker-end="url(#fl-ah)"/></svg>Move</span>
          <span><svg width="46" height="22"><path class="fl-e back" d="M2,11 H36" marker-end="url(#fl-ahb)"/></svg>Return or retry</span>
          <span><b class="fl-gs">[guard]</b>Condition for the move</span>
        </div>
        <div class="row" style="gap:8px;margin-top:14px"><button class="pill-btn" data-act="flowFit" aria-pressed="${!!fit}">${icon(fit ? 'zoom_in' : 'fit_screen')}${fit ? 'Actual size' : 'Fit to width'}</button><span class="small" style="color:var(--site-body)">${fit ? 'Showing the whole map.' : 'Scroll sideways to see the whole map.'} Tabs (Home, My gigs, Messages, Account) reach their screens from anywhere and are not drawn.</span></div></div>
        <div class="fl-wrap ${fit ? 'fit' : ''}">${flowSvg()}</div>`
    };
  },
  spec: {
    lead: 'Reference: every screen in the prototype as a map, lane by lane, with the guard on each move.',
    behaviour: ['Click a screen → opens it in the phone; click a sheet → opens the screen it belongs to', 'Fit to width ↔ actual size'],
    fixture: ['Drawn from the <code>FLOW</code> table in the source, so adding a screen means adding it there; tabs and Back are left out to keep it readable'],
    edge: ['Deep links (a notification, a shared gig) can land on any screen; Back then goes to the home tab of that mode']
  }
});
ACT.flowFit = () => { STATE.ui.flowFit = !STATE.ui.flowFit; render(false); };

/* ---------- Reference · Decisions and open questions ---------- */
screen('ref-decisions', {
  title: 'Decisions and open questions', group: 'Reference', kind: 'ref', phase: 5,
  after() { const n = STATE.ui.decFocus; if (n) { const el = document.getElementById('dec-' + n); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } STATE.ui.decFocus = null; } },
  render() {
    const f = STATE.ui.decKind || 'all'; const q = (STATE.ui.decQ || '').trim().toLowerCase();
    const counts = Object.keys(DEC_KINDS).reduce((o, k) => (o[k] = DECISIONS.filter(d => d.kind === k).length, o), {});
    const list = DECISIONS.filter(d => (f === 'all' || d.kind === f) && (!q || (d.title + ' ' + d.detail + ' ' + d.screens.map(s => SCREENS[s] ? SCREENS[s].title : s).join(' ')).toLowerCase().includes(q)));
    return {
      body: `<div class="ref-head"><h1>Decisions and open questions</h1><p>Where the docs were silent or unclear, the prototype picked a default and kept going. Each item says what was picked and lists the screens it affects; those screens link back here from their build spec. Items marked <b>Docs vs your brief</b> or <b>Open question</b> need an answer before the build.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px">${[['all', `All · ${DECISIONS.length}`]].concat(Object.entries(DEC_KINDS).map(([k, [l]]) => [k, `${l} · ${counts[k]}`])).map(([k, l]) => `<button class="pill-btn" aria-pressed="${f === k}" data-act="decKind" data-arg="${k}">${esc(l)}</button>`).join('')}
          <label class="dec-search">${icon('search')}<input id="dec-q" placeholder="Search decisions or screens" value="${esc(STATE.ui.decQ || '')}" data-model="ui.decQ" autocomplete="off" aria-label="Search decisions"></label>
          <button class="pill-btn" data-act="decExport">${icon('download')}Download as Markdown</button></div></div>
        ${list.length ? `<ol class="dec-list">${list.map(d => `<li id="dec-${d.n}" class="dec"><span class="dec-n">#${d.n}</span><div><div class="row" style="gap:8px;flex-wrap:wrap"><h2>${esc(d.title)}</h2><span class="tag ${DEC_KINDS[d.kind][1]}">${DEC_KINDS[d.kind][0]}</span></div>
          <p>${esc(d.detail)}</p><div class="dec-scr">${d.screens.map(s => SCREENS[s] ? `<a href="#/${s}">${esc(SCREENS[s].title)}</a>` : '').join('')}</div></div></li>`).join('')}</ol>`
          : `<div class="empty" style="padding:40px 0">${icon('search_off', '', 'font-size:40px;color:var(--muted)')}<b>Nothing matches "${esc(STATE.ui.decQ)}"</b><button class="pill-btn" data-act="decClear">Clear search</button></div>`}`
    };
  },
  spec: {
    lead: 'Reference: every default the prototype picked, every conflict between the docs and your brief, and every open question, numbered.',
    behaviour: ['Filter by kind; search titles, details and screen names', 'A screen name → opens that screen', 'The build spec of each screen lists its items and links back here', 'Download as Markdown → a real .md file to share with the team'],
    fixture: ['The list lives in the prototype source (<code>DECISIONS</code>); numbers stay stable as long as items are only added at the end']
  }
});
ACT.decKind = k => { STATE.ui.decKind = k; render(false); };
ACT.decClear = () => { STATE.ui.decQ = ''; render(false); };
ACT.decExport = () => {
  const md = `# Fetchd prototype: decisions and open questions\n\n${Object.entries(DEC_KINDS).map(([k, [l]]) => `## ${l}\n\n${DECISIONS.filter(d => d.kind === k).map(d => `${d.n}. **${d.title}**. ${d.detail} _Screens: ${d.screens.map(s => SCREENS[s] ? SCREENS[s].title : s).join(', ')}._`).join('\n')}`).join('\n\n')}\n`;
  saveFile('fetchd-decisions.md', new Blob([md], { type: 'text/markdown' }), 'Downloaded fetchd-decisions.md');
};
// spec-panel links carry the item number, so the page opens on it
document.addEventListener('click', e => { const a = e.target.closest('a[data-dn]'); if (a) STATE.ui.decFocus = Number(a.dataset.dn); }, true);
