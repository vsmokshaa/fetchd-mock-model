/* =========================================================
   PHASE 4 — Admin web (A1–A18). Opens in a 1440px browser frame, not the phone.
   Login, dashboard, verification, users, gigs, disputes, payments, wallets, SOS, moderation,
   categories, settings, reports, admin users and audit log.
   Every admin fixture lives in ADMIN below. Money is whole rupees here (the real app stores paise).
   Times are IST. The prototype clock starts at Fri 16 Oct 2026, 9:41 am and ticks in real time.
   ========================================================= */
const ADMIN = (() => {
  const at = (d, h, m = 0) => new Date(2026, 9, d, h, m);          // a time in October 2026 (IST)
  const on = (mo, d) => new Date(2026, mo - 1, d, 11, 0);           // a join date
  return {
    clock: new Date(2026, 9, 16, 9, 41),
    totp: '246810',
    roles: { super_admin: 'Super admin', verification: 'Verification agent', support: 'Support agent', finance: 'Finance' },
    admins: [
      { id: 'meera', name: 'Meera K.', ini: 'MK', email: 'meera.k@fetchd.in', role: 'super_admin', title: 'Ops admin', active: true, mfa: true, last: at(16, 9, 38) },
      { id: 'ravi', name: 'Ravi S.', ini: 'RS', email: 'ravi.s@fetchd.in', role: 'finance', title: 'Finance', active: true, mfa: true, last: at(16, 9, 12) },
      { id: 'anand', name: 'Anand R.', ini: 'AR', email: 'anand.r@fetchd.in', role: 'verification', title: 'Verification agent', active: true, mfa: true, last: at(16, 8, 30) },
      { id: 'fatima', name: 'Fatima Z.', ini: 'FZ', email: 'fatima.z@fetchd.in', role: 'support', title: 'Support agent', active: true, mfa: true, last: at(15, 19, 4) },
      { id: 'joseph', name: 'Joseph D.', ini: 'JD', email: 'joseph.d@fetchd.in', role: 'support', title: 'Support agent', active: false, mfa: true, last: at(2, 18, 40) }
    ],
    /* admin-only settings that are not in DATA.settings (still [bracketed] in the docs) */
    local: {
      selfieMin: { value: 80, sample: true, label: 'Selfie match threshold' },
      supportRefundCap: { value: 2000, sample: true, label: 'Support agent refund limit' }
    },
    /* Rookie verification cases (A3–A4). Aadhaar: last 4 only. The Aadhaar photo is never stored, only the provider's score. */
    verif: [
      { id: 'V-2041', user: 'U-20101', step: 'kyc', since: at(15, 7, 40), flag: 'Selfie match 72.4% is below the 80% threshold', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_8F2A91C4', method: 'DigiLocker', nameOnId: 'LAKSHMI NARAYANAN', dob: '12 Mar 1998', gender: 'Female', last4: '4821', selfie: 72.4, liveness: 'Passed', dup: false },
        pan: { last4: '821K', panMatch: true, holder: 'LAKSHMI NARAYANAN', bank: 'Indian Overseas Bank', ifsc: 'IOBA0000412', acct: '0457', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'clear', provider: 'AuthBridge', ref: 'AB-77120', checked: '14 Oct 2026' }, licence: null },
      { id: 'V-2043', user: 'U-20103', step: 'bg', since: at(14, 22, 5), flag: 'Court-record check found 1 possible match. A match never auto-rejects.', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_93BC1E07', method: 'DigiLocker', nameOnId: 'SENTHIL RAJ R', dob: '3 Jul 1995', gender: 'Male', last4: '3307', selfie: 94.1, liveness: 'Passed', dup: false },
        pan: { last4: '417P', panMatch: true, holder: 'SENTHIL RAJ R', bank: 'State Bank of India', ifsc: 'SBIN0001670', acct: '9921', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'match_found', provider: 'AuthBridge', ref: 'AB-77098', checked: '14 Oct 2026', reviewed: false,
          report: [['Name searched', 'Senthil Raj R, born 1995, Velachery'], ['Possible match', 'Senthil Raj S/o Murugesan'], ['Court', 'XVIII Metropolitan Magistrate Court, Saidapet'], ['Case', 'C.C. 2214/2019 · Sec. 138 NI Act (cheque bounce)'], ['Status', 'Disposed 2020 · compounded'], ['Father’s name on profile', 'Rajendran'], ['Provider confidence', 'Low · name only, father’s name differs']] },
        licence: null },
      { id: 'V-2046', user: 'U-20105', step: 'licence', since: at(16, 4, 30), flag: 'Electrician skill needs a licence review', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_A01D77F2', method: 'Offline e-KYC', nameOnId: 'PRIYA DHARSHINI M', dob: '21 Jan 1997', gender: 'Female', last4: '9046', selfie: 91.6, liveness: 'Passed', dup: false },
        pan: { last4: '903M', panMatch: true, holder: 'PRIYA DHARSHINI M', bank: 'Canara Bank', ifsc: 'CNRB0002741', acct: '3382', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'clear', provider: 'AuthBridge', ref: 'AB-77161', checked: '15 Oct 2026' },
        licence: { cat: 'electrical', kind: 'Wireman licence (TNEB)', number: 'WL-2021-04417', expires: '31 Mar 2028', expired: false, file: 'licence-wireman.pdf' } },
      { id: 'V-2048', user: 'U-20106', step: 'bank', since: at(15, 19, 20), flag: 'Bank account name only partly matches the name on ID', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_5E7720AB', method: 'DigiLocker', nameOnId: 'MOHAMMED IRFAN', dob: '9 Nov 1999', gender: 'Male', last4: '6610', selfie: 88.3, liveness: 'Passed', dup: false },
        pan: { last4: '552Q', panMatch: true, holder: 'MOHD IRFAN', bank: 'HDFC Bank', ifsc: 'HDFC0000083', acct: '7714', penny: 'approved', nameMatch: 'partial' },
        bg: { status: 'clear', provider: 'AuthBridge', ref: 'AB-77140', checked: '15 Oct 2026' }, licence: null },
      { id: 'V-2050', user: 'U-20108', step: 'kyc', since: at(16, 6, 10), flag: 'Aadhaar reference already linked to account U-20044 (rejected 2 Oct)', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_C4410E9D', method: 'DigiLocker', nameOnId: 'KAVYA R', dob: '30 Aug 2001', gender: 'Female', last4: '1185', selfie: 90.2, liveness: 'Passed', dup: 'U-20044' },
        pan: { last4: '230A', panMatch: true, holder: 'KAVYA R', bank: 'Karur Vysya Bank', ifsc: 'KVBL0001210', acct: '5530', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'not_required' }, licence: null },
      { id: 'V-2052', user: 'U-20110', step: 'licence', since: at(16, 7, 35), flag: 'Plumbing licence expired on 30 Sep 2026', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_77D0F213', method: 'DigiLocker', nameOnId: 'VIGNESH BABU S', dob: '14 Feb 1993', gender: 'Male', last4: '7752', selfie: 93.0, liveness: 'Passed', dup: false },
        pan: { last4: '664B', panMatch: true, holder: 'VIGNESH BABU S', bank: 'Indian Bank', ifsc: 'IDIB000G032', acct: '1049', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'clear', provider: 'AuthBridge', ref: 'AB-77170', checked: '16 Oct 2026' },
        licence: { cat: 'plumbing', kind: 'Plumber licence (CMWSSB)', number: 'PL-CH-2016-1192', expires: '30 Sep 2026', expired: true, file: 'licence-plumber.jpg' } },
      { id: 'V-2053', user: 'U-20111', step: 'kyc', since: at(16, 9, 1), flag: 'Selfie match 78.9%, liveness passed on the second try', status: 'pending',
        kyc: { provider: 'IDfy', ref: 'idfy_kyc_2B9C04E1', method: 'DigiLocker', nameOnId: 'ANITHA JOSEPH', dob: '5 May 1990', gender: 'Female', last4: '0398', selfie: 78.9, liveness: 'Passed (2nd try)', dup: false },
        pan: { last4: '118J', panMatch: true, holder: 'ANITHA JOSEPH', bank: 'ICICI Bank', ifsc: 'ICIC0001853', acct: '2266', penny: 'approved', nameMatch: 'full' },
        bg: { status: 'pending', provider: 'AuthBridge', ref: 'AB-77188' }, licence: null }
    ],
    users: [
      { id: 'U-10021', name: 'Priya Raman', ini: 'PR', tone: 'tech', phone: '+91 98400 12345', email: 'priya.raman@gmail.com', modes: ['partner'], area: 'Velachery', status: 'active', joined: on(9, 2), pR: [4.9, 11], emergency: 'Raman K. (father) · +91 94440 11872' },
      { id: 'U-10034', name: 'Ravi Thomas', ini: 'RT', tone: 'trades', phone: '+91 98841 50211', email: 'ravi.thomas@outlook.com', modes: ['partner'], area: 'Adyar', status: 'active', joined: on(9, 5), pR: [4.6, 6] },
      { id: 'U-10058', name: 'Meena S.', ini: 'MS', tone: 'creative', phone: '+91 99620 33108', email: 'meena.s@yahoo.co.in', modes: ['partner'], area: 'Mylapore', status: 'active', joined: on(9, 8), pR: [4.8, 9] },
      { id: 'U-10077', name: 'Kumar Stores', ini: 'KS', tone: 'everyday', phone: '+91 94442 76500', email: 'kumarstores.tnagar@gmail.com', modes: ['partner'], area: 'T. Nagar', status: 'active', joined: on(9, 12), pR: [4.5, 4], business: 'Kumar Stores (S. Kumar)', gstin: '33AAKFK4821M1Z9' },
      { id: 'U-10102', name: 'Anitha V.', ini: 'AV', tone: 'everyday', phone: '+91 90030 41877', email: 'anitha.v@gmail.com', modes: ['partner'], area: 'Velachery', status: 'active', joined: on(9, 19), pR: [4.7, 4] },
      { id: 'U-10140', name: 'Sundar M.', ini: 'SM', tone: 'trades', phone: '+91 98402 66190', email: 'sundar.m@gmail.com', modes: ['partner'], area: 'Anna Nagar', status: 'active', joined: on(9, 26), pR: [5.0, 3] },
      { id: 'U-10166', name: 'Lakshmi Textiles', ini: 'LT', tone: 'creative', phone: '+91 94441 09032', email: 'accounts@lakshmitextiles.in', modes: ['partner'], area: 'T. Nagar', status: 'active', joined: on(10, 1), pR: [4.9, 2], business: 'Lakshmi Textiles (R. Lakshmi)', gstin: '33AACFL7710K1ZQ' },
      { id: 'U-10199', name: 'Harish G.', ini: 'HG', tone: 'tech', phone: '+91 97910 22648', email: 'harish.g@gmail.com', modes: ['partner'], area: 'T. Nagar', status: 'active', joined: on(10, 3), pR: [2.9, 7], note: 'Partner rating below 3.0: blocked from on-site gigs pending review' },
      { id: 'U-20011', name: 'Arun Kumar', ini: 'AK', tone: 'trades', rk: 'rk-arun', phone: '+91 98407 31260', email: 'arun.electrician@gmail.com', modes: ['rookie', 'partner'], area: 'Velachery', status: 'active', joined: on(6, 4), pR: [5.0, 1], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20019', name: 'Selvi M.', ini: 'SM', tone: 'everyday', rk: 'rk-selvi', phone: '+91 95000 18734', email: '', modes: ['rookie'], area: 'Adyar', status: 'active', joined: on(5, 20), kyc: 'verified', bgs: 'clear', emergency: 'Murugesan (husband) · +91 95000 18799' },
      { id: 'U-20024', name: 'Karthik V.', ini: 'KV', tone: 'everyday', rk: 'rk-karthik', phone: '+91 87545 90321', email: 'karthik.v@student.annauniv.edu', modes: ['rookie'], area: 'Velachery', status: 'active', joined: on(7, 9), kyc: 'verified', bgs: 'clear', emergency: 'Valli V. (mother) · +91 94440 70215' },
      { id: 'U-20031', name: 'Divya S.', ini: 'DS', tone: 'tech', rk: 'rk-divya', phone: '+91 99443 12087', email: 'divya.designs@gmail.com', modes: ['rookie'], area: 'Remote · Coimbatore', status: 'active', joined: on(6, 12), kyc: 'verified', bgs: 'not_required' },
      { id: 'U-20045', name: 'Nisha P.', ini: 'NP', tone: 'creative', rk: 'rk-nisha', phone: '+91 98848 61190', email: 'nisha.clicks@gmail.com', modes: ['rookie'], area: 'Anna Nagar', status: 'active', joined: on(8, 2), kyc: 'verified', bgs: 'clear' },
      { id: 'U-20052', name: 'Farhan A.', ini: 'FA', tone: 'creative', rk: 'rk-farhan', phone: '+91 90089 33421', email: 'farhan.brands@gmail.com', modes: ['rookie'], area: 'Remote · Bengaluru', status: 'active', joined: on(9, 3), kyc: 'verified', bgs: 'not_required' },
      { id: 'U-20060', name: 'Murugan K.', ini: 'MK', tone: 'trades', rk: 'rk-murugan', phone: '+91 94449 50873', email: '', modes: ['rookie'], area: 'Guindy', status: 'active', joined: on(9, 10), kyc: 'verified', bgs: 'clear' },
      { id: 'U-20071', name: 'Dinesh P.', ini: 'DP', tone: 'trades', phone: '+91 96770 21845', email: 'dinesh.acservice@gmail.com', modes: ['rookie'], area: 'Tambaram', status: 'suspended', joined: on(8, 21), rR: [4.1, 14], cats: ['ac', 'electrical'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20083', name: 'Ajay S.', ini: 'AS', tone: 'everyday', phone: '+91 81221 70456', email: '', modes: ['rookie', 'partner'], area: 'Perambur', status: 'banned', joined: on(8, 30), rR: [3.2, 8], pR: [4.0, 1], cats: ['moving'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20090', name: 'Suresh R.', ini: 'SR', tone: 'trades', phone: '+91 90420 58813', email: 'suresh.fixit@gmail.com', modes: ['rookie'], area: 'Porur', status: 'active', joined: on(9, 28), rR: [4.4, 6], cats: ['appliance'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20094', name: 'Bala K.', ini: 'BK', tone: 'everyday', phone: '+91 73581 40922', email: '', modes: ['rookie'], area: 'Saidapet', status: 'active', joined: on(10, 6), rR: [4.6, 3], cats: ['carwash', 'errands'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20101', name: 'Lakshmi Narayanan', ini: 'LN', tone: 'everyday', phone: '+91 99401 22871', email: 'lakshmi.n98@gmail.com', modes: ['rookie'], area: 'Tambaram', status: 'active', joined: on(10, 14), cats: ['cleaning'], kyc: 'needs_review', bgs: 'clear' },
      { id: 'U-20103', name: 'Senthil Raj', ini: 'SR', tone: 'everyday', phone: '+91 98843 07215', email: '', modes: ['rookie'], area: 'Velachery', status: 'active', joined: on(10, 13), cats: ['moving', 'errands'], kyc: 'verified', bgs: 'match_found' },
      { id: 'U-20105', name: 'Priya Dharshini', ini: 'PD', tone: 'trades', phone: '+91 95661 48203', email: 'priyadharshini.m@gmail.com', modes: ['rookie'], area: 'Anna Nagar', status: 'active', joined: on(10, 15), cats: ['electrical'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20106', name: 'Mohammed Irfan', ini: 'MI', tone: 'tech', phone: '+91 90950 77136', email: 'irfan.techfix@gmail.com', modes: ['rookie'], area: 'Royapettah', status: 'active', joined: on(10, 15), cats: ['techhelp'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20108', name: 'Kavya Ramesh', ini: 'KR', tone: 'creative', phone: '+91 97890 64418', email: 'kavya.draws@gmail.com', modes: ['rookie'], area: 'Remote · Madurai', status: 'active', joined: on(10, 16), cats: ['design'], kyc: 'needs_review', bgs: 'not_required' },
      { id: 'U-20110', name: 'Vignesh Babu', ini: 'VB', tone: 'trades', phone: '+91 94451 30927', email: '', modes: ['rookie'], area: 'Guindy', status: 'active', joined: on(10, 16), cats: ['plumbing'], kyc: 'verified', bgs: 'clear' },
      { id: 'U-20111', name: 'Anitha Joseph', ini: 'AJ', tone: 'everyday', phone: '+91 98410 25563', email: 'anitha.joseph90@gmail.com', modes: ['rookie'], area: 'Adyar', status: 'active', joined: on(10, 16), cats: ['cleaning', 'carwash'], kyc: 'needs_review', bgs: 'pending' }
    ],
    strikes: {
      'U-20071': [
        { gig: 'G-24588', reason: 'Cancelled 3 h before the slot', at: at(1, 18, 20) },
        { gig: 'G-24671', reason: 'No-show (system marked at slot + 60 min)', at: at(6, 11, 0) },
        { gig: 'G-24751', reason: 'Cancelled 5 h before the slot', at: at(14, 7, 45) }
      ],
      'U-20024': [{ gig: 'G-24702', reason: 'Cancelled 8 h before the slot', at: at(10, 22, 15) }],
      'U-20083': [
        { gig: 'G-24610', reason: 'No-show', at: at(3, 10, 0) }, { gig: 'G-24655', reason: 'Cash confirmation mismatch', at: at(5, 19, 30) }
      ]
    },
    gigs: [
      { id: 'G-24817', title: 'Wire 3 ceiling fans', cat: 'electrical', partner: 'U-10021', rookie: 'U-20011', status: 'accepted', where: 'onsite', area: 'Velachery', when: 'Sat 17 Oct, 10:00 am', amount: 947, fee: 49, pay: 'online', created: at(15, 20, 10),
        chat: [['r', at(15, 20, 31), 'Vanakkam! I will bring a ladder. Are the fans and down-rods already at home?'], ['p', at(15, 20, 40), 'Yes, all three boxes are in the hall. Regulators too.'], ['r', at(15, 20, 41), 'Super. See you at 10.']], calls: [] },
      { id: 'G-24822', title: "Logo for Amma's Tiffin Centre", cat: 'design', partner: 'U-10021', rookie: null, status: 'posted', where: 'remote', area: 'Remote', when: 'Due Thu 22 Oct', amount: 1499, fee: 49, pay: 'online', created: at(16, 8, 55), apps: 3 },
      { id: 'G-24790', title: 'Shop website for Lakshmi Textiles', cat: 'websites', partner: 'U-10021', rookie: 'U-20031', status: 'submitted', where: 'remote', area: 'Remote', when: 'Due Sun 18 Oct', amount: 6999, fee: 49, pay: 'online', created: at(11, 10, 30),
        chat: [['p', at(12, 9, 2), 'Please use maroon and gold, like our shop board.'], ['r', at(12, 9, 30), 'Got it. I will share the home page by Wednesday.'], ['r', at(15, 21, 12), 'All 5 pages are live on the preview link. Please check on your phone too.']] },
      { id: 'G-24830', title: 'Deep clean · 2BHK', cat: 'cleaning', partner: 'U-10034', rookie: 'U-20019', status: 'disputed', where: 'onsite', area: 'Adyar', when: 'Thu 15 Oct, 10:00 am', amount: 1799, fee: 49, pay: 'online', created: at(14, 18, 0), dispute: 'D-311',
        ev: [[14, 18, 2, 'posted', 'System', 'Payment ₹1,848 captured (UPI)'], [14, 18, 9, 'accepted', 'Rookie', 'Selvi M. accepted'], [15, 9, 31, 'en_route', 'Rookie', 'Tapped On my way'], [15, 10, 4, 'in_progress', 'Rookie', 'Start OTP verified (1st try)'], [15, 16, 48, 'submitted', 'Rookie', 'Requested completion; Partner did not share the completion OTP'], [15, 19, 10, 'disputed', 'Partner', 'Dispute raised: bathrooms not cleaned']],
        chat: [['p', at(15, 10, 30), 'Please start with the kitchen.'], ['r', at(15, 14, 2), 'Kitchen and bedrooms done. Bathroom 2 tap has no water, I cannot descale without water.'], ['p', at(15, 14, 20), 'Use the bucket from bathroom 1.'], ['r', at(15, 16, 40), 'Done what I can. Bathroom 2 tiles need acid wash, not included. Please give the OTP.'], ['p', at(15, 16, 55), 'I will not give the OTP. Half the work is pending.']],
        calls: [[at(15, 9, 50), 'Rookie → Partner', '0:48', 'completed'], [at(15, 16, 45), 'Rookie → Partner', '2:12', 'completed']], otp: [[at(15, 10, 4), 'Start', true]] },
      { id: 'G-24835', title: 'Car wash & polish', cat: 'carwash', partner: 'U-10102', rookie: 'U-20024', status: 'in_progress', where: 'onsite', area: 'Velachery', when: 'Today, 9:00 am', amount: 549, fee: 49, pay: 'cash', created: at(15, 21, 28),
        ev: [[15, 21, 30, 'posted', 'System', 'Booking fee ₹49 captured (cash gig)'], [15, 21, 33, 'accepted', 'Rookie', 'Karthik V. accepted'], [16, 8, 41, 'en_route', 'Rookie', 'Tapped On my way'], [16, 9, 6, 'in_progress', 'Rookie', 'Start OTP verified (2nd try)']],
        chat: [['r', at(16, 8, 42), 'On my way, 15 minutes.'], ['p', at(16, 8, 44), 'Basement parking, slot B-14. White Swift.']], otp: [[at(16, 9, 4), 'Start', false], [at(16, 9, 6), 'Start', true]], calls: [[at(16, 9, 1), 'Rookie → Partner', '0:31', 'completed']] },
      { id: 'G-24838', title: 'Split AC service × 2', cat: 'ac', partner: 'U-10058', rookie: 'U-20011', status: 'en_route', where: 'onsite', area: 'Mylapore', when: 'Today, 10:00 am', amount: 998, fee: 49, pay: 'online', created: at(15, 19, 40) },
      { id: 'G-24841', title: 'Leaking tap fix', cat: 'plumbing', partner: 'U-10140', rookie: 'U-20060', status: 'completed', where: 'onsite', area: 'Anna Nagar', when: 'Today, 8:00 am', amount: 299, fee: 49, pay: 'online', created: at(15, 18, 5), completedAt: at(16, 8, 52) },
      { id: 'G-24799', title: 'Logo for Kumar Stores', cat: 'design', partner: 'U-10077', rookie: 'U-20052', status: 'disputed', where: 'remote', area: 'Remote', when: 'Due Mon 12 Oct', amount: 1499, fee: 49, pay: 'online', created: at(8, 11, 0), dispute: 'D-309',
        chat: [['p', at(9, 10, 0), 'Need it before Ayudha Pooja offers start.'], ['r', at(12, 22, 40), 'Sorry for the delay, 2 concepts attached. Third one tomorrow.'], ['p', at(13, 9, 15), 'Too late, we already printed banners with the old logo.']] },
      { id: 'G-24776', title: 'Split AC service', cat: 'ac', partner: 'U-10199', rookie: 'U-20071', status: 'disputed', where: 'onsite', area: 'T. Nagar', when: 'Tue 13 Oct, 4:00 pm', amount: 549, fee: 49, pay: 'cash', created: at(12, 13, 20), dispute: 'D-307',
        chat: [['r', at(13, 17, 20), 'Service done, gas pressure OK. ₹549 cash please.'], ['p', at(13, 17, 26), 'I gave you 400, outdoor unit was not cleaned properly.']] },
      { id: 'G-24760', title: 'Ceiling fan install', cat: 'electrical', partner: 'U-10058', rookie: 'U-20011', status: 'disputed', where: 'onsite', area: 'Mylapore', when: 'Sun 11 Oct, 12:00 pm', amount: 349, fee: 49, pay: 'online', created: at(10, 9, 40), dispute: 'D-305', released: true,
        ev: [[10, 9, 42, 'posted', 'System', 'Payment ₹398 captured (UPI)'], [10, 9, 50, 'accepted', 'Rookie', 'Arun Kumar accepted'], [11, 11, 40, 'en_route', 'Rookie', 'Tapped On my way'], [11, 12, 2, 'in_progress', 'Rookie', 'Start OTP verified'], [11, 12, 48, 'completed', 'Partner', 'Completion OTP shared; transfer ₹308 released'], [12, 9, 15, 'disputed', 'Partner', 'Dispute raised: fan wobbles and hums']] },
      { id: 'G-24845', title: 'Event photography · 3 h', cat: 'photo', partner: 'U-10140', rookie: 'U-20045', status: 'accepted', where: 'onsite', area: 'Anna Nagar', when: 'Sun 18 Oct, 5:00 pm', amount: 4999, fee: 49, pay: 'online', created: at(15, 12, 0) },
      { id: 'G-24812', title: 'Shifting help · 2 people', cat: 'moving', partner: 'U-10102', rookie: null, status: 'expired', where: 'onsite', area: 'Velachery', when: 'Wed 14 Oct, 10:00 am', amount: 1199, fee: 49, pay: 'online', created: at(13, 22, 15) },
      { id: 'G-24804', title: 'Bathroom deep clean', cat: 'cleaning', partner: 'U-10021', rookie: 'U-20019', status: 'cancelled', where: 'onsite', area: 'Velachery', when: 'Tue 13 Oct, 12:00 pm', amount: 499, fee: 49, pay: 'online', created: at(12, 19, 0), cancelNote: 'Partner cancelled 1 h before the slot; cancel fee ₹99 to the Rookie, ₹449 refunded' },
      { id: 'G-24733', title: 'Bank queue errand', cat: 'errands', partner: 'U-10199', rookie: null, status: 'cancelled', where: 'onsite', area: 'T. Nagar', when: 'Fri 9 Oct, 11:00 am', amount: 249, fee: 49, pay: 'online', created: at(8, 20, 0), cancelNote: 'Partner cancelled while posted; full refund' },
      { id: 'G-24848', title: 'New phone setup', cat: 'techhelp', partner: 'U-10034', rookie: null, status: 'posted', where: 'onsite', area: 'Adyar', when: 'Sat 17 Oct, 12:00 pm', amount: 399, fee: 49, pay: 'cash', created: at(16, 8, 5),
        chat: [['r', at(16, 8, 18), 'Hi sir, I can come at 12. Which phone models?'], ['p', at(16, 8, 19), 'Old Redmi to a new Samsung.'], ['r', at(16, 8, 20), 'Send ₹200 advance to bala.k@okicici and I will come now itself.', 'UPI ID before acceptance']] },
      { id: 'G-24850', title: 'Washing machine repair visit', cat: 'appliance', partner: 'U-10077', rookie: null, status: 'posted', where: 'onsite', area: 'T. Nagar', when: 'Mon 19 Oct, 4:00 pm', amount: 249, fee: 49, pay: 'online', created: at(16, 9, 20) },
      { id: 'G-24851', title: 'Festival social posts · 10', cat: 'design', partner: 'U-10166', rookie: null, status: 'posted', where: 'remote', area: 'Remote', when: 'Due Tue 20 Oct', amount: 1999, fee: 49, pay: 'online', created: at(16, 7, 40), apps: 5 }
    ],
    disputes: [
      { id: 'D-311', gig: 'G-24830', by: 'partner', reason: 'Work not as described', created: at(15, 19, 10), status: 'open',
        claim: 'Bathroom 2 was not cleaned at all and the balcony was skipped. The Rookie left at 4:45 pm and asked for the OTP. I want a refund for the pending work.',
        reply: 'Bathroom 2 had no water supply. I told the Partner at 2 pm. Kitchen, both bedrooms, hall and bathroom 1 are done. Tiles in bathroom 2 need an acid wash which is not in the package.',
        evidence: [['p', 'bathroom', 'Bathroom 2 tiles, 5:10 pm'], ['p', 'balcony', 'Balcony floor, 5:12 pm'], ['r', 'kitchen', 'Kitchen after clean, 1:55 pm'], ['r', 'water_drop', 'Dry tap in bathroom 2, 2:03 pm']] },
      { id: 'D-309', gig: 'G-24799', by: 'partner', reason: 'Late delivery', created: at(14, 11, 30), status: 'under_review', reviewer: 'fatima',
        claim: 'Logo was due on 12 Oct. Only 2 of 3 concepts came at 10:40 pm that night. We had to print banners with our old logo. Please refund.',
        reply: 'I was unwell for 2 days and messaged before the deadline. Two concepts are complete and usable; the third was sent on 13 Oct.',
        evidence: [['r', 'palette', 'Concept A and B (PDF)'], ['p', 'chat', 'Chat screenshot, 12 Oct'], ['r', 'medical_information', 'Doctor’s note, 11 Oct']] },
      { id: 'D-307', gig: 'G-24776', by: 'rookie', reason: 'Cash payment mismatch', created: at(13, 18, 40), status: 'open',
        claim: 'Partner paid ₹400 cash, the gig is ₹549. He confirmed ₹400 in the app, I confirmed ₹549.',
        reply: 'Outdoor unit was not cleaned, only the indoor filter. ₹400 is fair for what was done.',
        evidence: [['r', 'ac_unit', 'Indoor unit after service'], ['r', 'speed', 'Gas pressure gauge reading'], ['p', 'ac_unit', 'Outdoor unit, dusty fins']] },
      { id: 'D-305', gig: 'G-24760', by: 'partner', reason: 'Quality issue after completion', created: at(12, 9, 15), status: 'open',
        claim: 'The fan wobbles at speed 4 and hums. Arun has not come back to fix it.',
        reply: 'The down-rod supplied by the Partner is bent. I offered to come back on Wednesday if they buy a new rod.',
        evidence: [['p', 'mode_fan', 'Video still: fan wobbling'], ['r', 'construction', 'Bent down-rod, close-up']] },
      { id: 'D-301', gig: 'G-24702', by: 'partner', reason: 'Rookie left early', created: at(9, 15, 0), status: 'resolved', claim: 'Two Rookies were booked for 3 hours. They left after 2 hours with the sofa still in the hall.', reply: 'The lift was not working, so we carried everything down 4 floors. The sofa did not fit the staircase.', resolution: 'pay_part', payout: 600, refund: 599, decidedBy: 'meera', decidedAt: at(10, 12, 30), note: 'Rookie worked 2 of 3 hours according to the timer. Paid two thirds, rest refunded.', gigTitle: 'Shifting help · 2 people', amount: 1199 }
    ],
    payments: [
      { id: 'pay_PbY02mT7', gig: 'G-24822', payer: 'U-10021', purpose: 'gig', method: 'UPI', amount: 1548, status: 'captured', at: at(16, 8, 58), refunded: 0 },
      { id: 'pay_PbY01zF3', gig: 'G-24822', payer: 'U-10021', purpose: 'gig', method: 'UPI', amount: 1548, status: 'failed', at: at(16, 8, 55), refunded: 0, err: 'UPI collect request timed out' },
      { id: 'pay_PbZ55xQ1', gig: 'G-24850', payer: 'U-10077', purpose: 'gig', method: 'Card', amount: 298, status: 'captured', at: at(16, 9, 20), refunded: 0 },
      { id: 'pay_PbZ14yH6', gig: 'G-24848', payer: 'U-10034', purpose: 'booking_fee', method: 'UPI', amount: 49, status: 'captured', at: at(16, 8, 5), refunded: 0 },
      { id: 'pay_PbZ02kL8', gig: 'G-24851', payer: 'U-10166', purpose: 'gig', method: 'Netbanking', amount: 2048, status: 'captured', at: at(16, 7, 40), refunded: 0 },
      { id: 'pay_PbX81kQ2', gig: 'G-24817', payer: 'U-10021', purpose: 'gig', method: 'UPI', amount: 996, status: 'captured', at: at(15, 20, 12), refunded: 0 },
      { id: 'pay_PbW55hC9', gig: 'G-24835', payer: 'U-10102', purpose: 'booking_fee', method: 'UPI', amount: 49, status: 'captured', at: at(15, 21, 30), refunded: 0 },
      { id: 'pay_PbV31gN0', gig: 'G-24838', payer: 'U-10058', purpose: 'gig', method: 'Netbanking', amount: 1047, status: 'captured', at: at(15, 19, 42), refunded: 0 },
      { id: 'pay_PbU20aL5', gig: 'G-24841', payer: 'U-10140', purpose: 'gig', method: 'UPI', amount: 348, status: 'captured', at: at(15, 18, 7), refunded: 0 },
      { id: 'pay_PbT88pJ3', gig: 'G-24845', payer: 'U-10140', purpose: 'gig', method: 'UPI', amount: 5048, status: 'captured', at: at(15, 12, 2), refunded: 0 },
      { id: 'pay_PbF19eR4', gig: 'G-24830', payer: 'U-10034', purpose: 'gig', method: 'UPI', amount: 1848, status: 'captured', at: at(14, 18, 2), refunded: 0 },
      { id: 'pay_PbC40uM1', gig: 'G-24812', payer: 'U-10102', purpose: 'gig', method: 'UPI', amount: 1248, status: 'refunded', at: at(13, 22, 16), refunded: 1248 },
      { id: 'pay_PbB72rK9', gig: 'G-24804', payer: 'U-10021', purpose: 'gig', method: 'Card', amount: 548, status: 'partially_refunded', at: at(12, 19, 2), refunded: 449 },
      { id: 'pay_PbA11sD2', gig: 'G-24776', payer: 'U-10199', purpose: 'booking_fee', method: 'UPI', amount: 49, status: 'captured', at: at(12, 13, 22), refunded: 0 },
      { id: 'pay_PaQ77dV1', gig: 'G-24790', payer: 'U-10021', purpose: 'gig', method: 'Card', amount: 7048, status: 'captured', at: at(11, 10, 32), refunded: 0 },
      { id: 'pay_Pa901qW6', gig: 'G-24760', payer: 'U-10058', purpose: 'gig', method: 'UPI', amount: 398, status: 'captured', at: at(10, 9, 42), refunded: 0 },
      { id: 'pay_PZx90cE2', gig: 'G-24733', payer: 'U-10199', purpose: 'gig', method: 'UPI', amount: 298, status: 'captured', at: at(8, 20, 2), refunded: 0 },
      { id: 'pay_PaZ63kB8', gig: 'G-24799', payer: 'U-10077', purpose: 'gig', method: 'Card', amount: 1548, status: 'captured', at: at(8, 11, 2), refunded: 0 }
    ],
    refunds: [
      { id: 'rfnd_0091', pay: 'pay_PbC40uM1', gig: 'G-24812', amount: 1248, reason: 'Gig expired with nobody assigned', status: 'processed', by: 'System', at: at(14, 10, 1) },
      { id: 'rfnd_0090', pay: 'pay_PbB72rK9', gig: 'G-24804', amount: 449, reason: 'Partner cancelled 1 h before the slot (₹99 cancel fee to the Rookie)', status: 'processed', by: 'System', at: at(13, 11, 2) },
      { id: 'rfnd_0087', pay: 'pay_PZx90cE2', gig: 'G-24733', amount: 298, reason: 'Partner cancelled while posted', status: 'failed', err: 'Source UPI handle is no longer active', by: 'Fatima Z.', at: at(15, 11, 40) }
    ],
    payouts: [
      { id: 'pout_8823', user: 'U-20060', amount: 1412, gigs: 4, reason: 'IFSC not found (bank merged its branch codes)', kind: 'bank', at: at(16, 6, 0), status: 'failed' },
      { id: 'pout_8819', user: 'U-20045', amount: 3960, gigs: 2, reason: 'NPCI timeout at the beneficiary bank', kind: 'temp', at: at(16, 6, 0), status: 'failed' },
      { id: 'pout_8811', user: 'U-20019', amount: 2180, gigs: 3, reason: 'Beneficiary bank (Indian Bank) unavailable during settlement', kind: 'temp', at: at(15, 6, 0), status: 'failed' }
    ],
    /* wallet_ledger rows per Rookie (signed amounts; balance is computed) */
    wallets: {
      'U-20011': [['adjustment', 100, at(2, 12, 0), null, 'Welcome credit for pilot Rookies', 'Meera K.'], ['cash_commission', -41, at(7, 19, 10), 'G-24655', 'Commission 12% on a ₹349 cash gig', 'System']],
      'U-20019': [],
      'U-20024': [['topup', 200, at(2, 18, 30), null, 'UPI top-up', 'Karthik V.'], ['cash_commission', -65, at(5, 11, 20), 'G-24601', 'Commission 12% on a ₹549 cash gig', 'System'], ['cash_commission', -143, at(9, 17, 5), 'G-24688', 'Commission 12% on a ₹1,199 cash gig', 'System'], ['cash_commission', -65, at(12, 10, 40), 'G-24721', 'Commission 12% on a ₹549 cash gig', 'System'], ['cash_commission', -29, at(14, 9, 15), 'G-24738', 'Commission 12% on a ₹249 cash gig', 'System']],
      'U-20031': [],
      'U-20045': [['payout_offset', 0, at(9, 6, 0), null, 'Payout netted, no balance change', 'System']],
      'U-20052': [],
      'U-20060': [['cash_commission', -35, at(12, 18, 0), 'G-24712', 'Commission 12% on a ₹299 cash gig', 'System']],
      'U-20071': [['cash_commission', -119, at(1, 15, 0), 'G-24588', 'Commission 12% on a ₹998 cash gig', 'System'], ['cash_commission', -65, at(4, 17, 30), 'G-24640', 'Commission 12% on a ₹549 cash gig', 'System'], ['cash_commission', -239, at(8, 19, 0), 'G-24690', 'Commission 12% on a ₹1,999 cash gig', 'System'], ['cash_commission', -116, at(11, 18, 45), 'G-24730', 'Commission 12% on a ₹969 cash gig', 'System']],
      'U-20090': [['topup', 500, at(1, 10, 0), null, 'UPI top-up', 'Suresh R.'], ['cash_commission', -47, at(10, 13, 0), 'G-24699', 'Commission 12% on a ₹399 cash gig', 'System']],
      'U-20094': [['cash_commission', -29, at(13, 12, 10), 'G-24740', 'Commission 12% on a ₹249 cash gig', 'System']]
    },
    adjust: [
      { id: 'ADJ-031', user: 'U-20024', dir: 'credit', amount: 65, reason: 'Commission charged in error', note: 'G-24601 was within his first 5 gigs, which are commission-free.', by: 'ravi', at: at(15, 16, 30), status: 'pending' }
    ],
    sos: [
      { id: 'S-118', gig: 'G-24835', by: 'rookie', raised: new Date(2026, 9, 16, 9, 37, 12), status: 'open', place: 'Basement parking, Lotus Apartments, 14 2nd Main Rd, Velachery', pin: [62, 48],
        what: 'A resident is shouting at the Rookie and blocking his scooter; asked him to leave the parking.', contactName: 'Valli V. (mother)', contactPhone: '+91 94440 70215', sms: at(16, 9, 37), checks: {} },
      { id: 'S-117', gig: 'G-24838', by: 'rookie', raised: new Date(2026, 9, 16, 9, 19, 40), status: 'acknowledged', ackBy: 'Ravi S.', ackAt: at(16, 9, 21), place: 'Velachery Main Rd near Vijaya Nagar bus stop', pin: [38, 62],
        what: 'Bike skidded on the wet road on the way to the gig. Rookie says minor scrape, no hospital needed.', contactName: 'Kala A. (wife)', contactPhone: '+91 98409 22751', sms: at(16, 9, 20), checks: { callRaiser: true, callOther: true } },
      { id: 'S-112', gig: 'G-24760', by: 'partner', raised: at(11, 12, 6), status: 'closed', closedAt: at(11, 12, 31), closedBy: 'Meera K.', place: 'Mylapore', what: 'Pressed by mistake while sharing the completion OTP.', note: 'Called the Partner within 2 min: pressed by mistake. No action.' },
      { id: 'S-109', gig: 'G-24688', by: 'partner', raised: at(9, 17, 40), status: 'closed', closedAt: at(9, 18, 22), closedBy: 'Fatima Z.', place: 'T. Nagar', what: 'Rookie arrived with a second person the Partner did not expect.', note: 'Second person was the listed helper for a 2-person shifting gig. Partner reassured; gig completed.' }
    ],
    /* reported or auto-flagged content (A14). There is no reports table in the data model yet. */
    mod: [
      { id: 'M-4410', type: 'review', status: 'pending', by: 'Harish G.', about: 'Dinesh P.', gig: 'G-24776', text: 'Useless fellow, total waste of money. Never book him!!!', stars: 1, reports: 1, why: 'Reported by Dinesh P.: abusive language', at: at(14, 9, 10) },
      { id: 'M-4412', type: 'review', status: 'pending', by: 'Bala K.', about: 'Anitha V.', gig: 'G-24744', text: 'Good Partner. For direct bookings call me on 73581 40922, cheaper than the app.', stars: 5, reports: 0, why: 'Auto-flag: phone number in a review', at: at(15, 13, 40) },
      { id: 'M-4415', type: 'gig', status: 'pending', by: 'U-10199 · Harish G.', about: 'Remote gig · Phone & PC help · ₹1,500', gig: null, text: 'Write my semester exam online. Exam is on Google Forms, 2 hours, need someone good in C programming.', reports: 2, why: 'Reported by 2 Rookies: academic dishonesty', at: at(15, 22, 5) },
      { id: 'M-4417', type: 'profile', status: 'pending', by: 'Suresh R.', about: 'Rookie bio', text: 'Washing machine and fridge expert, 8 years. DM on insta @suresh_fixit for cheaper rates, skip the app fee.', reports: 0, why: 'Auto-flag: off-platform contact in profile', at: at(16, 7, 2) },
      { id: 'M-4418', type: 'chat', status: 'pending', by: 'Bala K.', about: 'Applicant chat on G-24848', text: 'Send ₹200 advance to bala.k@okicici and I will come now itself.', reports: 0, why: 'Blocked before acceptance: UPI ID. Repeat offence (2nd this week)', at: at(16, 8, 20) },
      { id: 'M-4419', type: 'photo', status: 'pending', by: 'Suresh R.', about: 'Profile photo', icon: 'storefront', caption: 'Shop logo instead of a face', reports: 0, why: 'Auto-flag: no face found in profile photo', at: at(16, 7, 3) },
      { id: 'M-4420', type: 'photo', status: 'pending', by: 'Kumar Stores', about: 'Gig photo on G-24850', icon: 'badge', caption: 'An ID card is visible next to the machine', reports: 0, why: 'Auto-flag: possible Aadhaar card in a gig photo', at: at(16, 9, 21), blur: true },
      { id: 'M-4401', type: 'review', status: 'kept', by: 'Ravi Thomas', about: 'Farhan A.', text: 'Good work, a day late on round two.', stars: 4, reports: 1, why: 'Reported by Farhan A.: unfair', at: at(12, 10, 0), decidedBy: 'Fatima Z.', decision: 'Kept: honest feedback, no abuse' }
    ],
    draftCats: [],
    /* daily aggregates for Reports (A17): 1–16 Oct, today is partial */
    daily: {
      posted: [18, 22, 25, 31, 20, 19, 24, 27, 33, 38, 41, 29, 26, 30, 35, 12],
      completed: [14, 18, 20, 25, 17, 15, 19, 22, 27, 31, 35, 24, 21, 25, 28, 4],
      cancelled: [2, 1, 3, 2, 2, 1, 2, 3, 2, 4, 3, 2, 2, 3, 2, 0],
      ticket: [1320, 1410, 1385, 1290, 1460, 1515, 1350, 1405, 1330, 1290, 1270, 1480, 1525, 1390, 1440, 980],
      accept: [9, 8, 11, 7, 9, 10, 8, 7, 6, 6, 5, 7, 6, 6, 5, 6]
    },
    repeat: { 7: 31, 14: 34, 16: 36 },
    byCat: { cleaning: 26, carwash: 21, moving: 7, errands: 6, electrical: 15, plumbing: 9, appliance: 5, ac: 12, websites: 4, techhelp: 6, design: 6, photo: 3 },
    audit: [
      { t: at(15, 10, 12), admin: 'Anand R.', action: 'verification.approve', table: 'rookie_profiles', target: 'U-20060 · Murugan K.', before: 'needs_review', after: 'verified', reason: 'All checks clear; plumber licence valid till 2029' },
      { t: at(15, 11, 40), admin: 'Fatima Z.', action: 'refund.create', table: 'refunds', target: 'rfnd_0087 · G-24733', before: '', after: '₹298', reason: 'Partner cancelled while posted' },
      { t: at(15, 14, 5), admin: 'Meera K.', action: 'settings.update', table: 'settings', target: 'booking_fee_paise', before: '₹39', after: '₹49', reason: 'Pilot week 3 fee test agreed in ops sync' },
      { t: at(15, 16, 30), admin: 'Ravi S.', action: 'wallet.adjust.request', table: 'wallet_ledger', target: 'ADJ-031 · Karthik V.', before: '₹-102', after: '+₹65 (pending)', reason: 'Commission charged in error' },
      { t: at(15, 18, 18), admin: 'Meera K.', action: 'user.suspend', table: 'profiles', target: 'U-20071 · Dinesh P.', before: 'active', after: 'suspended', reason: '3 strikes in 30 days' },
      { t: at(15, 19, 2), admin: 'Fatima Z.', action: 'dispute.review', table: 'disputes', target: 'D-309 · G-24799', before: 'open', after: 'under_review', reason: 'Asked Farhan for the round-2 files' },
      { t: at(16, 8, 30), admin: 'Anand R.', action: 'verification.ask_docs', table: 'rookie_skills', target: 'U-20098 · Gopi N.', before: 'pending', after: 'docs_requested', reason: 'Licence photo is blurred' },
      { t: at(16, 9, 21), admin: 'Ravi S.', action: 'sos.acknowledge', table: 'sos_alerts', target: 'S-117 · G-24838', before: 'open', after: 'acknowledged', reason: 'Called the Rookie, minor scrape' },
      { t: at(16, 9, 38), admin: 'Meera K.', action: 'auth.sign_in', table: 'admin_users', target: 'meera.k@fetchd.in', before: '', after: 'TOTP ok', reason: '' }
    ]
  };
})();

(() => {
  /* ---------- admin UI state (inputs bind to STATE.ui.adm.* with data-model) ---------- */
  const AD = STATE.ui.adm = {
    who: 'meera', signed: false,
    login: { email: '', pw: '', code: '', show: false, err: '', tries: 0 },
    gq: '', modal: null, mf: {},
    v: { step: 'all', q: '', sel: null, view: 'pending' },
    u: { q: '', status: 'all', mode: 'all', sel: null },
    g: { q: '', status: 'all', cat: 'all', date: 'all', city: 'all', sel: null },
    d: { view: 'open', sel: null, choice: '', split: '', note: '' },
    p: { tab: 'tx', q: '', status: 'all' },
    w: { q: '', neg: false, sel: 'U-20024' },
    m: { type: 'all', view: 'pending' },
    s: { draft: null },
    r: { range: 7 },
    a: { q: '', admin: 'all', area: 'all' }
  };

  /* ---------- helpers ---------- */
  const T0 = Date.now();
  const now = () => new Date(ADMIN.clock.getTime() + (Date.now() - T0));
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const hm = d => { let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${m} ${ap}`; };
  const dt = d => { const n = now(); const y = new Date(n); y.setDate(n.getDate() - 1); return sameDay(d, n) ? `Today, ${hm(d)}` : sameDay(d, y) ? `Yesterday, ${hm(d)}` : `${d.getDate()} ${MO[d.getMonth()]}, ${hm(d)}`; };
  const dfull = d => `${d.getDate()} ${MO[d.getMonth()]} ${d.getFullYear()}, ${hm(d)} IST`;
  const dday = d => `${d.getDate()} ${MO[d.getMonth()]} ${d.getFullYear()}`;
  const dur = ms => { const m = Math.max(0, Math.floor(ms / 60000)); if (m < 60) return `${m} min`; const h = Math.floor(m / 60); if (h < 24) return `${h} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`; const d = Math.floor(h / 24); return `${d} d ${h % 24} h`; };
  const clockTxt = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const U = id => ADMIN.users.find(u => u.id === id);
  const G = id => ADMIN.gigs.find(g => g.id === id);
  const me = () => ADMIN.admins.find(a => a.id === AD.who);
  const adminBy = id => ADMIN.admins.find(a => a.id === id);
  const comm = amt => Math.floor(amt * setting('commissionPct') / 100);
  const rkOf = u => u && u.rk ? rookie(u.rk) : null;
  const rRating = u => { const r = rkOf(u); return r ? [r.rating, r.gigs] : (u && u.rR) || null; };
  const userCats = u => { const r = rkOf(u); return r ? r.cats : (u.cats || []); };
  const isRookie = u => u.modes.includes('rookie');
  const lc = s => String(s ?? '').toLowerCase();
  const has = (needle, ...hay) => { const n = lc(needle).trim(); return !n || hay.some(h => lc(h).includes(n) || lc(h).replace(/\s/g, '').includes(n.replace(/\s/g, ''))); };
  const av = (u, s = 36) => { const t = tone(u.tone || 'everyday'); return `<span class="av" style="width:${s}px;height:${s}px;background:${t.bg};color:${t.ink};font-size:${Math.round(s * .36)}px">${esc(u.ini)}</span>`; };
  const tag = (txt, cls, ic) => `<span class="tag ${cls}">${ic ? icon(ic, '', 'font-size:15px') : ''}${esc(txt)}</span>`;
  const GS = { draft: ['Draft', 't-sand'], posted: ['Posted', 't-info'], accepted: ['Accepted', 't-dark'], en_route: ['On the way', 't-warn'], in_progress: ['In progress', 't-acc'], submitted: ['Submitted', 't-info'], completed: ['Completed', 't-ok'], disputed: ['Disputed', 't-bad'], cancelled: ['Cancelled', 't-sand'], expired: ['Expired', 't-sand'] };
  const gtag = s => tag(GS[s][0], GS[s][1]);
  const LIVE = ['accepted', 'en_route', 'in_progress', 'submitted'];
  const ST = { active: ['Active', 't-ok'], suspended: ['Suspended', 't-warn'], banned: ['Banned', 't-bad'] };
  const sw = (on, act, arg, label, why) => `<button class="ad-sw" role="switch" aria-checked="${!!on}" data-act="${act}" data-arg="${esc(arg)}" aria-label="${esc(label)}" ${why ? `aria-disabled="true" data-why="${esc(why)}"` : ''}><span></span></button>`;
  const dis = why => why ? `aria-disabled="true" data-why="${esc(why)}"` : '';
  const empty = (ic, h, p, extra = '') => `<div class="ad-empty">${icon(ic)}<b>${esc(h)}</b><span>${p}</span>${extra}</div>`;
  const sel = (id, label, model, val, opts, cls = '') => `<label class="ad-fl ${cls}"><span>${esc(label)}</span><select class="input ad-in" id="${id}" data-model="${model}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const searchBox = (id, model, val, ph) => `<label class="ad-sbox"><span class="sr">${esc(ph)}</span>${icon('search')}<input class="bare" id="${id}" data-model="${model}" value="${esc(val)}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
  const kv = (k, v) => `<div class="ad-kv"><span>${esc(k)}</span><b>${v}</b></div>`;
  function audit(action, table, target, before, after, reason) {
    ADMIN.audit.push({ t: now(), admin: me().name, action, table, target, before: before ?? '', after: after ?? '', reason: reason || '' });
  }
  const userLink = id => { const u = U(id); return u ? `<button class="ad-link" data-act="adOpen" data-arg="user:${u.id}">${esc(u.name)}</button>` : '<span class="muted">—</span>'; };
  const gigLink = id => G(id) ? `<button class="ad-link" data-act="adOpen" data-arg="gig:${id}">${esc(id)}</button>` : `<span>${esc(id)}</span>`;
  const decideBy = d => new Date(d.created.getTime() + 48 * 3600000);   // Admin decides within [48] h (requirements §5)
  const walletOf = id => { let b = 0; return (ADMIN.wallets[id] || []).map(([type, amt, t, gig, note, by]) => { b += amt; return { type, amt, t, gig, note, by, bal: b }; }); };
  const balance = id => { const l = walletOf(id); return l.length ? l[l.length - 1].bal : 0; };

  function counts() {
    return {
      verify: ADMIN.verif.filter(v => v.status === 'pending').length,
      disputes: ADMIN.disputes.filter(d => d.status !== 'resolved').length,
      sos: ADMIN.sos.filter(s => s.status !== 'closed').length,
      mod: ADMIN.mod.filter(m => m.status === 'pending').length,
      pay: ADMIN.payouts.filter(p => p.status === 'failed').length + ADMIN.refunds.filter(r => r.status === 'failed').length,
      wallets: ADMIN.adjust.filter(a => a.status === 'pending').length
    };
  }

  /* ---------- the admin layout: sidebar, top bar, page ---------- */
  const NAVG = [
    ['Overview', [['a-dash', 'space_dashboard', 'Dashboard']]],
    ['People', [['a-verify', 'verified_user', 'Verification', 'verify'], ['a-users', 'group', 'Users']]],
    ['Gigs', [['a-gigs', 'work', 'Gigs'], ['a-disputes', 'gavel', 'Disputes', 'disputes']]],
    ['Money', [['a-payments', 'payments', 'Payments', 'pay'], ['a-wallets', 'account_balance_wallet', 'Wallets', 'wallets']]],
    ['Safety', [['a-sos', 'sos', 'SOS alerts', 'sos'], ['a-moderation', 'flag', 'Moderation', 'mod']]],
    ['Setup', [['a-categories', 'category', 'Categories'], ['a-settings', 'tune', 'Settings'], ['a-reports', 'monitoring', 'Reports'], ['a-audit', 'admin_panel_settings', 'Admins and audit']]]
  ];
  function searchResults() {
    const s = AD.gq.trim(); if (s.length < 2) return '';
    const us = ADMIN.users.filter(u => has(s, u.name, u.id, u.phone)).slice(0, 5);
    const gs = ADMIN.gigs.filter(g => has(s, g.id, g.title)).slice(0, 5);
    const ds = ADMIN.disputes.filter(d => has(s, d.id)).slice(0, 3);
    const rows = [...us.map(u => ['user:' + u.id, 'person', u.name, `${u.id} · ${u.phone}`]), ...gs.map(g => ['gig:' + g.id, 'work', g.title, `${g.id} · ${GS[g.status][0]}`]),
      ...ds.map(d => ['dispute:' + d.id, 'gavel', `${d.id} · ${G(d.gig) ? G(d.gig).title : d.gigTitle}`, d.reason])];
    return `<div class="ad-results" role="region" aria-label="Search results">${rows.length ? rows.map(([a, ic, t, sub]) => `<button class="ad-res" data-act="adOpen" data-arg="${a}">${icon(ic)}<span><b>${esc(t)}</b><small>${esc(sub)}</small></span></button>`).join('')
      : `<p class="ad-p muted" style="padding:14px 16px;margin:0">Nothing matches “${esc(s)}”. Try a name, a phone number, a user ID (U-…), a gig ID (G-…) or a dispute ID (D-…).</p>`}</div>`;
  }
  function shell(cur, head, body) {
    const c = counts(); const m = me();
    const nav = NAVG.map(([h, items]) => `<div class="ad-ng"><h2>${h}</h2>${items.map(([id, ic, l, k]) => {
      const n = k ? c[k] : 0;
      return `<button class="ad-nav" data-tab="${id}" ${cur === id ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${n ? `<span class="ad-nb ${k === 'sos' ? 'red' : ''}">${n}<span class="sr"> waiting</span></span>` : ''}</button>`;
    }).join('')}</div>`).join('');
    return `<div class="ad-shell">
      <aside class="ad-side" aria-label="Admin navigation">
        <div class="ad-brand">${typeof logoMark === 'function' ? logoMark(28) : ''}<span><b>Fetchd</b><small>Admin · ${esc(DATA.city)}</small></span></div>
        <nav aria-label="Admin pages">${nav}</nav>
        <button class="ad-nav ad-out" data-act="adSignOut">${icon('logout')}<span>Sign out</span></button>
      </aside>
      <div class="ad-main">
        <header class="ad-top">
          <div class="ad-gsearch">${searchBox('ad-gq', 'ui.adm.gq', AD.gq, 'Search name, phone, user ID, gig ID or dispute ID')}
            ${AD.gq ? `<button class="ad-x" data-act="adClearSearch" aria-label="Clear search">${icon('close')}</button>` : ''}${searchResults()}</div>
          <span class="tag t-warn" title="Razorpay and KYC providers are in test mode">${icon('science', '', 'font-size:15px')}Test mode</span>
          <span class="tag t-sand">${icon('location_on', '', 'font-size:15px')}${esc(DATA.city)} pilot</span>
          <div class="ad-me">${av({ ini: m.ini, tone: AD.who === 'meera' ? 'creative' : 'tech' }, 38)}<span><b>${esc(m.name)}</b><small>${esc(m.title)}</small></span></div>
        </header>
        <main class="ad-page" aria-labelledby="ad-h1">
          <div class="ad-ph"><div><h1 id="ad-h1">${esc(head.title)}</h1>${head.sub ? `<p>${head.sub}</p>` : ''}</div>${head.actions ? `<div class="ad-acts">${head.actions}</div>` : ''}</div>
          ${body}
        </main>
      </div>
      ${modalHtml()}
    </div>`;
  }
  ACT.adClearSearch = () => { AD.gq = ''; render(false); const i = $('#ad-gq'); i && i.focus(); };
  ACT.adOpen = arg => {
    const i = arg.indexOf(':'); const k = arg.slice(0, i), id = arg.slice(i + 1); AD.gq = ''; AD.modal = null;
    if (k === 'user') { AD.u.sel = id; go('a-users', { jump: true }); }
    else if (k === 'gig') { AD.g.sel = id; go('a-gigs', { jump: true }); }
    else if (k === 'dispute') { AD.d.sel = id; AD.d.choice = ''; AD.d.split = ''; AD.d.note = ''; go('a-disputes', { jump: true }); }
    else if (k === 'verif') { AD.v.sel = id; AD.v.view = 'pending'; go('a-verify', { jump: true }); }
    else if (k === 'wallet') { AD.w.sel = id; go('a-wallets', { jump: true }); }
  };
  /* go to a page with a filter preset: "a-gigs|status=live" */
  ACT.adGo = arg => {
    const [id, f] = arg.split('|'); const box = { 'a-gigs': AD.g, 'a-users': AD.u, 'a-disputes': AD.d, 'a-payments': AD.p, 'a-verify': AD.v }[id];
    if (box && f) { f.split('&').forEach(p => { const [k, v] = p.split('='); box[k] = v; }); if ('sel' in box) box.sel = null; }
    go(id, { jump: true });
  };
  ACT.adSignOut = () => { AD.signed = false; AD.login = { email: '', pw: '', code: '', show: false, err: '', tries: 0 }; go('a-login', { jump: true }); toast('Signed out of Admin', 'logout'); };
  ACT.adSwitchAdmin = () => {
    AD.who = AD.who === 'meera' ? 'ravi' : 'meera';
    audit('auth.sign_in', 'admin_users', me().email, '', 'TOTP ok', 'Switched admin in the prototype');
    toast(`Signed in as ${me().name} (${me().title})`, 'switch_account');
  };

  /* ---------- modals: own markup inside the admin frame (phone sheets don't render here) ---------- */
  const MODALS = {};
  function openModal(type, data = {}, el) {
    let top = 120; const sh = $('.ad-shell');
    if (el && sh && el.getBoundingClientRect) {
      const r = sh.getBoundingClientRect(); const sc = r.width / 1440 || 1;
      top = Math.max(24, Math.min((el.getBoundingClientRect().top - r.top) / sc - 180, r.height / sc - 640));
    }
    AD.mf = { reason: '', note: '', picks: {}, amount: '', dir: 'credit', rookie: '', ok: false, ...(data.mf || {}) };
    AD.modal = { type, top, ...data };
    render(false);
    setTimeout(() => {
      const m = $('.ad-modal'); if (!m) return;
      m.scrollIntoView({ block: 'nearest' });
      const f = m.querySelector('[data-autofocus]') || m.querySelector('select, textarea, input, .ad-mb button');
      f && f.focus({ preventScroll: true });
    }, 30);
  }
  function closeModal() { AD.modal = null; render(false); }
  ACT.adClose = closeModal;
  function modalHtml() {
    const M = AD.modal; if (!M || !MODALS[M.type]) return '';
    const o = MODALS[M.type](M);
    return `<div class="ad-scrim" data-act="adClose"><div class="ad-modal ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="ad-mt" data-stop style="margin-top:${Math.round(M.top)}px">
      <div class="ad-mh"><h2 id="ad-mt">${esc(o.title)}</h2><button class="ib" data-act="adClose" aria-label="Close">${icon('close')}</button></div>
      <div class="ad-mb">${o.body}</div>
      ${o.ok ? `<div class="ad-mf">${o.note ? `<span class="hint" style="margin-right:auto">${o.note}</span>` : ''}<button class="btn sm sec" data-act="adClose">Cancel</button><button class="btn sm ${o.ok.danger ? 'danger' : ''}" data-act="${o.ok.act}" data-arg="${esc(o.ok.arg || '')}" ${dis(o.ok.why)}>${esc(o.ok.label)}</button></div>` : ''}
    </div></div>`;
  }
  /* generic "reason + note" modal: used by reject, suspend, ban, cancel, remove, close, ask for documents */
  MODALS.ask = M => {
    const f = AD.mf; const min = M.noteMin ?? 10; const miss = [];
    if (M.reasons && !f.reason) miss.push('Choose a reason');
    if (M.picks && M.needPick && !Object.values(f.picks).some(Boolean)) miss.push('Pick at least one item');
    if (f.note.trim().length < min) miss.push(`Add a note of at least ${min} characters`);
    if (M.check && M.check(f)) miss.push(M.check(f));
    return {
      title: M.title, ok: { label: M.ok, act: 'adAskOk', danger: M.danger, why: miss[0] },
      body: `${M.intro ? `<p class="ad-p">${M.intro}</p>` : ''}
        ${M.reasons ? `<div class="field"><label for="ad-m-reason">Reason</label><select class="input ad-in" id="ad-m-reason" data-model="ui.adm.mf.reason"><option value="">Choose a reason</option>${M.reasons.map(r => `<option ${f.reason === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>` : ''}
        ${M.picks ? `<fieldset class="ad-fs"><legend>${esc(M.picksLabel || 'Items')}</legend>${M.picks.map(([k, l]) => `<label class="check"><input type="checkbox" id="ad-pk-${k}" data-model="ui.adm.mf.picks.${k}" ${f.picks[k] ? 'checked' : ''}>${esc(l)}</label>`).join('')}</fieldset>` : ''}
        <div class="field"><label for="ad-m-note">${esc(M.noteLabel || 'Note for the audit log')}</label><textarea class="input" id="ad-m-note" rows="3" maxlength="500" data-model="ui.adm.mf.note" aria-describedby="ad-m-note-h">${esc(f.note)}</textarea>
          <span class="row" style="justify-content:space-between" id="ad-m-note-h"><span class="hint">${M.noteHint || 'Saved with your name in the audit log.'}</span><span class="hint">${f.note.trim().length < min ? `${min - f.note.trim().length} more characters` : `${f.note.length}/500`}</span></span></div>
        ${M.extra ? M.extra(f) : ''}`
    };
  };
  function ask(cfg, el) { openModal('ask', cfg, el); }
  ACT.adAskOk = () => { const M = AD.modal; const f = { ...AD.mf, picks: { ...AD.mf.picks } }; AD.modal = null; M.onOk(f); render(false); };
  MODALS.confirm = M => ({ title: M.title, body: M.body(), ok: { label: M.ok, act: 'adConfirmOk', danger: M.danger }, wide: M.wide });
  ACT.adConfirmOk = () => { const M = AD.modal; AD.modal = null; M.onOk(); render(false); };

  document.addEventListener('keydown', e => {
    if (!SCREENS[NAV.cur] || !/^a-/.test(NAV.cur)) return;
    if (e.key === 'Escape') { if (AD.modal) { closeModal(); e.preventDefault(); } else if (AD.gq) { AD.gq = ''; render(false); } }
    if (e.key === 'Enter' && NAV.cur === 'a-login' && e.target.closest && e.target.closest('.ad-lg-card') && e.target.tagName === 'INPUT') { e.preventDefault(); ACT.adSignIn(); }
  });
  /* live timers (SOS "since raised", dispute "decide by") without re-rendering the page */
  setInterval(() => {
    if (!/^a-/.test(NAV.cur || '')) return;
    const n = now().getTime();
    document.querySelectorAll('[data-ad-since]').forEach(el => { el.textContent = clockTxt(n - +el.dataset.adSince); });
    document.querySelectorAll('[data-ad-ago]').forEach(el => { el.textContent = dur(n - +el.dataset.adAgo); });
  }, 1000);

  /* =========================================================
     A1 — Login
     ========================================================= */
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
  function loginMiss() {
    const L = AD.login; const m = [];
    if (!emailOk(L.email)) m.push('Enter your work email');
    if (L.pw.length < 8) m.push('Enter your password (at least 8 characters)');
    if (!/^\d{6}$/.test(L.code)) m.push('Enter the 6-digit code from your authenticator app');
    if (L.tries >= 5) m.push('Too many wrong codes. Ask a super admin to reset your 2-step login.');
    return m;
  }
  screen('a-login', {
    title: 'Admin login', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A1',
    render() {
      const L = AD.login; const miss = loginMiss();
      const eBad = L.email && !emailOk(L.email), pBad = L.pw && L.pw.length < 8, cBad = L.code && L.code.length < 6;
      return {
        body: `<div class="ad-login">
          <section class="ad-lg-art" aria-hidden="true">
            <div class="ad-brand big">${typeof logoMark === 'function' ? logoMark(44) : ''}<span><b>Fetchd</b><small>Admin</small></span></div>
            <h2>Keep ${esc(DATA.city)}'s gigs safe, fair and paid on time.</h2>
            <ul>
              <li>${icon('verified_user')}<span><b>Verify Rookies</b>Aadhaar e-KYC, selfie match, PAN and bank, court checks, licences.</span></li>
              <li>${icon('gavel')}<span><b>Settle disputes</b>Evidence, chat and the gig timeline in one view.</span></li>
              <li>${icon('sos')}<span><b>Answer SOS alerts</b>Live location, contacts and an escalation checklist.</span></li>
            </ul>
            <p class="ad-lg-foot">Every admin action on money or accounts is written to the audit log with your name and reason.</p>
          </section>
          <section class="ad-lg-form">
            <div class="ad-lg-card" role="form" aria-labelledby="ad-lg-h">
              <h1 id="ad-lg-h">Sign in to Admin</h1>
              <p class="ad-p">Only people listed in <b>admin_users</b> can sign in.</p>
              <div class="field"><label for="ad-l-email">Work email</label>
                <input class="input" id="ad-l-email" type="text" spellcheck="false" autocapitalize="off" autocomplete="username" inputmode="email" value="${esc(L.email)}" data-model="ui.adm.login.email" data-after="adLoginEdit" aria-invalid="${!!eBad}" aria-describedby="ad-l-email-h" placeholder="name@fetchd.in">
                <span id="ad-l-email-h">${eBad ? `<span class="err">${icon('error')}That doesn't look like an email address</span>` : '<span class="hint">Your @fetchd.in address</span>'}</span></div>
              <div class="field"><label for="ad-l-pw">Password</label>
                <div class="ad-pw"><input class="input" id="ad-l-pw" type="${L.show ? 'text' : 'password'}" autocomplete="current-password" value="${esc(L.pw)}" data-model="ui.adm.login.pw" data-after="adLoginEdit" aria-invalid="${!!pBad}" aria-describedby="ad-l-pw-h">
                <button class="ad-eye" data-act="adPwShow" aria-label="${L.show ? 'Hide' : 'Show'} password" aria-pressed="${L.show}">${icon(L.show ? 'visibility_off' : 'visibility')}</button></div>
                <span id="ad-l-pw-h">${pBad ? `<span class="err">${icon('error')}At least 8 characters (${L.pw.length}/8)</span>` : '<span class="hint">At least 8 characters</span>'}</span></div>
              <div class="field"><label for="ad-l-code">6-digit code from your authenticator app</label>
                <input class="input ad-code" id="ad-l-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(L.code)}" data-model="ui.adm.login.code" data-after="adCodeEdit" aria-invalid="${!!(L.err && /code/.test(L.err))}" aria-describedby="ad-l-code-h" placeholder="••••••">
                <span id="ad-l-code-h">${cBad ? `<span class="hint">${6 - L.code.length} more digit${6 - L.code.length === 1 ? '' : 's'}</span>` : '<span class="hint">Codes change every 30 seconds</span>'}</span></div>
              ${L.err ? `<div class="notice ad-n-bad" role="alert">${icon('error')}<span>${esc(L.err)}</span></div>` : ''}
              <button class="btn" id="ad-l-go" data-act="adSignIn" ${dis(miss[0])} style="margin-top:14px">${icon('login')}Sign in</button>
              <div class="notice ad-n-info" style="margin-top:14px">${icon('info')}<span>Prototype: any @fetchd.in email, a password of 8+ characters and the code <b>246810</b>. Any other code fails.</span></div>
            </div>
          </section>
        </div>`
      };
    },
    spec: {
      lead: 'A1. Admin sign-in with email, password and a 6-digit authenticator (TOTP) code. The docs say phone OTP; this follows the brief (see decisions).',
      data: ['Admin accounts: <code>admin_users</code> (user_id, role, active) joined to <code>profiles</code>', 'Second factor: Supabase Auth MFA (TOTP factor) for the admin web only'],
      behaviour: ['Typing validates live; Sign in stays disabled until email, password and a 6-digit code are valid (tapping it says what is missing)', 'Enter in any field submits', 'Eye button shows or hides the password', 'Sign in with code 246810 → Dashboard; any other code → error and the code is cleared', 'Sign out in the sidebar returns here and clears the form'],
      fixture: ['Code 246810 is the only one that works; any @fetchd.in email is treated as Meera K. (Ops admin)', 'No real session or cookie'],
      validation: ['Email format; password at least 8 characters', 'Code: digits only (other characters are stripped), exactly 6', 'Non-@fetchd.in email → the same generic error as a wrong password, so accounts can’t be guessed'],
      edge: ['5 wrong codes → locked; ask a super admin to reset the 2-step login', 'Deactivated admin (Joseph D.) → generic error', 'Every sign-in writes <code>auth.sign_in</code> to the audit log']
    }
  });
  ACT.adLoginEdit = () => { AD.login.err = ''; };
  /* numeric inputs stay text inputs (so the caret survives re-renders); keep digits only */
  ACT.adNum = (v, el) => { const raw = String(el.value).replace(/[^\d]/g, '').slice(0, 7); setPath(STATE, el.dataset.model, raw === '' ? '' : Number(raw)); };
  ACT.adCodeEdit = v => { AD.login.code = String(v).replace(/\D/g, '').slice(0, 6); AD.login.err = ''; };
  ACT.adPwShow = () => { AD.login.show = !AD.login.show; render(false); };
  ACT.adSignIn = () => {
    const L = AD.login; const miss = loginMiss();
    if (miss.length) { toast(miss[0], 'info'); return; }
    const email = L.email.trim().toLowerCase(); const adm = ADMIN.admins.find(a => a.email === email);
    if (!/@fetchd\.in$/.test(email) || (adm && !adm.active)) { L.err = 'Email, password or code is wrong.'; render(false); return; }
    if (L.code !== ADMIN.totp) {
      L.tries += 1; L.code = '';
      L.err = L.tries >= 5 ? 'Too many wrong codes. Your 2-step login is locked; ask a super admin to reset it.' : `That code didn't work. Use the newest code in your authenticator app (${5 - L.tries} ${5 - L.tries === 1 ? 'try' : 'tries'} left).`;
      render(false); setTimeout(() => { const c = $('#ad-l-code'); c && c.focus(); }, 20); return;
    }
    AD.signed = true; AD.who = adm && adm.id === 'ravi' ? 'ravi' : 'meera'; L.err = ''; L.tries = 0;
    me().last = now(); audit('auth.sign_in', 'admin_users', email, '', 'TOTP ok', '');
    go('a-dash', { jump: true }); toast(`Welcome back, ${me().name.split(' ')[0]}`, 'waving_hand');
  };

  /* =========================================================
     A2 — Dashboard
     ========================================================= */
  function bars(vals, labels, opts = {}) {
    const max = Math.max(...vals, 1); const H = opts.h || 140;
    return `<div class="ad-chart" role="img" aria-label="${esc(opts.label || '')}" style="height:${H + 34}px">
      ${[0.5, 1].map(f => `<span class="ad-grid" style="bottom:${24 + H * f}px"><em>${opts.axis ? opts.axis(max * f) : Math.round(max * f)}</em></span>`).join('')}
      <div class="ad-bars">${vals.map((v, i) => `<span class="ad-bar ${opts.partial && i === vals.length - 1 ? 'part' : ''}" tabindex="0" aria-label="${esc(labels[i])}: ${v}${opts.unit || ''}">
        <i style="height:${Math.max(2, Math.round(v / max * H))}px"></i><em class="ad-tip">${esc(labels[i])}<b>${opts.fmt ? opts.fmt(v) : v}${opts.unit || ''}</b></em><small>${esc(opts.short ? opts.short(i) : labels[i])}</small></span>`).join('')}</div></div>`;
  }
  screen('a-dash', {
    title: 'Dashboard', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A2',
    render() {
      const c = counts(); const n = now();
      const live = ADMIN.gigs.filter(g => LIVE.includes(g.status));
      const posted = ADMIN.gigs.filter(g => sameDay(g.created, n));
      const done = ADMIN.gigs.filter(g => g.completedAt && sameDay(g.completedAt, n));
      const openD = ADMIN.disputes.filter(d => d.status !== 'resolved');
      const overdue = openD.filter(d => decideBy(d) < n);
      const vq = ADMIN.verif.filter(v => v.status === 'pending'); const v24 = vq.filter(v => n - v.since > 24 * 3600000);
      const fp = ADMIN.payouts.filter(p => p.status === 'failed');
      const signups = ADMIN.users.filter(u => sameDay(u.joined, n));
      const tiles = [
        ['Live gigs', live.length, `${live.filter(g => g.status === 'en_route').length} on the way · ${live.filter(g => g.status === 'in_progress').length} in progress`, 'work', 'a-gigs|status=live', ''],
        ['Posted today', posted.length, 'Since midnight IST', 'post_add', 'a-gigs|date=today&status=all', ''],
        ['Completed today', done.length, 'Money released', 'task_alt', 'a-gigs|date=today&status=completed', ''],
        ['Open disputes', c.disputes, overdue.length ? `${overdue.length} past the 48 h decision target` : 'All within 48 h', 'gavel', 'a-disputes|view=open', overdue.length ? 'warn' : ''],
        ['SOS alerts', c.sos, c.sos ? 'Open or acknowledged' : 'None open', 'sos', 'a-sos', c.sos ? 'bad' : ''],
        ['Pending verifications', c.verify, v24.length ? `${v24.length} waiting over 24 h` : 'All under 24 h', 'verified_user', 'a-verify', v24.length ? 'warn' : ''],
        ['Failed payouts', fp.length, fp.length ? rs(fp.reduce((s, p) => s + p.amount, 0)) + ' to Rookies' : 'None', 'error', 'a-payments|tab=payouts', fp.length ? 'warn' : ''],
        ['New sign-ups today', signups.length, `${signups.filter(isRookie).length} Rookies · ${signups.filter(u => !isRookie(u)).length} Partners`, 'person_add', 'a-users|status=all&mode=all', '']
      ];
      const att = [
        ...ADMIN.sos.filter(s => s.status === 'open').map(s => ['bad', 'sos', `SOS ${s.id} · ${U(G(s.gig)[s.by === 'rookie' ? 'rookie' : 'partner']).name} on ${s.gig}`, `Raised <span data-ad-ago="${s.raised.getTime()}">${dur(n - s.raised)}</span> ago · not acknowledged`, 'a-sos']),
        ...overdue.map(d => ['warn', 'gavel', `${d.id} · ${G(d.gig).title}`, `Decision overdue by ${dur(n - decideBy(d))}`, 'dispute:' + d.id]),
        ...v24.map(v => ['warn', 'verified_user', `${U(v.user).name} · ${stepName(v.step)}`, `Waiting ${dur(n - v.since)}`, 'verif:' + v.id]),
        ...fp.map(p => ['info', 'account_balance', `Payout ${rs(p.amount)} to ${U(p.user).name} failed`, esc(p.reason), 'a-payments|tab=payouts']),
        ...ADMIN.adjust.filter(a => a.status === 'pending').map(a => ['info', 'how_to_reg', `Wallet adjustment ${a.id} needs a second admin`, `${a.dir === 'credit' ? '+' : '−'}${rs(a.amount)} for ${U(a.user).name} · requested by ${adminBy(a.by).name}`, 'a-wallets'])
      ];
      const D = ADMIN.daily; const idx = [...Array(14)].map((_, i) => i + 2);
      return {
        body: shell('a-dash', { title: 'Dashboard', sub: `${WDN[n.getDay()]} ${n.getDate()} ${MO[n.getMonth()]} ${n.getFullYear()} · updated <span data-ad-ago="${n.getTime()}">0 min</span> ago`, actions: `<button class="btn sm sec" data-act="adRefresh">${icon('refresh')}Refresh</button>` },
          `<div class="ad-tiles">${tiles.map(([l, v, s, ic, to, t]) => `<button class="ad-tile ${t}" data-act="adGo" data-arg="${to}"><span class="ad-ti">${icon(ic)}</span><span class="ad-tlab">${esc(l)}</span><b>${v}</b><small>${s}</small></button>`).join('')}</div>
          <div class="ad-grid2">
            <section class="ad-card" aria-labelledby="ad-att"><div class="ad-ch"><h2 id="ad-att">Needs attention</h2><span class="hint">${att.length} items, most urgent first</span></div>
              ${att.length ? `<div class="ad-att">${att.map(([t, ic, h, s, to]) => `<button class="ad-ai ${t}" data-act="${to.includes(':') ? 'adOpen' : 'adGo'}" data-arg="${to}">${icon(ic)}<span><b>${esc(h)}</b><small>${s}</small></span>${icon('chevron_right')}</button>`).join('')}</div>` : empty('celebration', 'Nothing needs you right now', 'Queues are clear.')}</section>
            <section class="ad-card" aria-labelledby="ad-chart-h"><div class="ad-ch"><h2 id="ad-chart-h">Gigs completed per day</h2><button class="ad-link" data-tab="a-reports">Reports${icon('chevron_right')}</button></div>
              ${bars(idx.map(i => D.completed[i]), idx.map(i => `${i + 1} Oct`), { label: 'Gigs completed per day, 3 to 16 October; today is partial', partial: true, short: k => String(idx[k] + 1) })}
              <p class="hint" style="margin:6px 0 0">3–16 Oct. Today (16 Oct) is still in progress.</p></section>
          </div>
          <section class="ad-card" aria-labelledby="ad-live-h" style="margin-top:20px"><div class="ad-ch"><h2 id="ad-live-h">Live gigs</h2><button class="ad-link" data-act="adGo" data-arg="a-gigs|status=live">All live gigs${icon('chevron_right')}</button></div>
            ${gigTable(live)}</section>`)
      };
    },
    spec: {
      lead: 'A2. What needs an admin now: live gigs, today’s numbers and every queue, each tile opening its page with the matching filter.',
      data: ['Live gigs: <code>gigs</code> where status in accepted, en_route, in_progress, submitted', 'Posted / completed today: <code>gigs.created_at</code>, <code>completed_at</code> in IST', 'Queues: <code>disputes</code> (open, under_review), <code>sos_alerts</code> (not closed), <code>rookie_profiles.kyc_status</code> pending / needs_review, failed <code>transfers</code>', 'New sign-ups: <code>profiles.created_at</code> today', 'Chart: daily completed gigs (the Reports aggregate)'],
      behaviour: ['Each tile → its page, pre-filtered (Live gigs → Gigs with “Live now”; Posted today → Gigs with “Today”)', 'Needs attention rows → the exact SOS, dispute, verification case, payout or adjustment', 'Hover or focus a bar → tooltip with the day and count', 'Refresh re-reads every count'],
      fixture: ['All counts are computed from the ADMIN fixtures, so they change as you act on other pages', 'The chart uses the Reports daily fixture'],
      validation: ['None (read-only)'],
      edge: ['A queue at zero shows “None” and loses its badge in the sidebar', 'Open SOS is always first in Needs attention and its sidebar badge is red', 'Dispute past its 48 h decision target is flagged “overdue”', 'In the real app the counts are Supabase Realtime subscriptions']
    }
  });
  const WDN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  ACT.adRefresh = () => toast('Dashboard refreshed', 'refresh');
  const STEPS = { kyc: 'KYC review', bg: 'Court check', licence: 'Licence', bank: 'PAN and bank' };
  const stepName = s => STEPS[s] || s;
  function gigTable(list, opts = {}) {
    if (!list.length) return opts.empty || empty('work_off', 'No gigs here', 'Nothing matches right now.');
    return `<table class="ad-t"><thead><tr><th scope="col">Gig</th><th scope="col">Category</th><th scope="col">Partner</th><th scope="col">Rookie</th><th scope="col">When</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead><tbody>
      ${list.map(g => `<tr><th scope="row"><button class="ad-rowbtn" data-act="adOpen" data-arg="gig:${g.id}"><b>${esc(g.title)}</b><small>${g.id} · ${g.where === 'remote' ? 'Remote' : esc(g.area)}</small></button></th>
        <td>${esc(cat(g.cat) ? cat(g.cat).name : g.cat)}</td><td>${userLink(g.partner)}</td><td>${g.rookie ? userLink(g.rookie) : `<span class="muted">${g.apps ? g.apps + ' applied' : 'Not assigned'}</span>`}</td>
        <td>${esc(g.when)}</td><td class="num">${rs(g.amount)}${g.pay === 'cash' ? ' <span class="tag t-sand">Cash</span>' : ''}</td><td>${gtag(g.status)}</td></tr>`).join('')}</tbody></table>`;
  }

  /* =========================================================
     A3–A4 — Verification queue and Rookie verification detail
     ========================================================= */
  function vBlock(v) {
    const k = v.kyc, b = v.bg, l = v.licence;
    if (k.dup) return `This Aadhaar reference is already linked to ${k.dup}. Reject, or escalate to a super admin.`;
    if (b.status === 'match_found' && !b.reviewed) return 'Open and review the court-check report first';
    if (b.status === 'pending') return 'The court check is still running. Approve once AuthBridge returns a result.';
    if (l && l.expired) return `The licence expired on ${l.expires}. Ask for a new licence instead.`;
    return '';
  }
  const BG = { clear: ['Clear', 't-ok', 'check_circle'], match_found: ['Possible match', 't-bad', 'report'], pending: ['Running', 't-warn', 'hourglass_top'], not_required: ['Not required (remote skills only)', 't-sand', 'remove_circle'] };
  function vDetail(v) {
    const u = U(v.user); const k = v.kyc, p = v.pan, b = v.bg, l = v.licence; const n = now();
    const thr = ADMIN.local.selfieMin.value; const block = vBlock(v); const wait = n - v.since;
    const decided = { approved: ['t-ok', 'Approved'], rejected: ['t-bad', 'Rejected'], docs: ['t-warn', 'Documents requested'] }[v.status];
    return `<section class="ad-card ad-vd" aria-labelledby="ad-vd-h">
      <div class="ad-vh">${av(u, 56)}<div style="flex:1;min-width:0"><h2 id="ad-vd-h">${esc(u.name)}</h2><span class="small body">${u.id} · ${esc(u.area)} · ${esc(u.phone)} · joined ${dday(u.joined)}</span>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${tag(stepName(v.step), 't-info')}${v.status === 'pending' ? tag(`Waiting ${dur(wait)}`, wait > 24 * 3600000 ? 't-warn' : 't-sand', 'schedule') : tag(decided[1], decided[0])}${userCats(u).map(c => tag(cat(c).name, 't-sand', cat(c).icon)).join('')}</div></div>
        <button class="ad-link" data-act="adOpen" data-arg="user:${u.id}">User profile${icon('chevron_right')}</button></div>
      ${v.status === 'pending' ? `<div class="notice ad-n-warn">${icon('flag')}<span><b>Why it's in the queue:</b> ${esc(v.flag)}</span></div>`
        : `<div class="notice ${v.status === 'approved' ? 'ad-n-ok' : 'ad-n-bad'}">${icon(v.status === 'approved' ? 'check_circle' : 'info')}<span><b>${decided[1]}</b> by ${esc(v.decidedBy)} · ${dt(v.decidedAt)}${v.decisionNote ? ` · “${esc(v.decisionNote)}”` : ''}</span></div>`}
      <div class="ad-vgrid">
        <section class="ad-sub"><h3>${icon('badge')}Aadhaar e-KYC</h3>
          ${kv('Provider', `${esc(k.provider)} · ${esc(k.method)}`)}${kv('Provider reference', `<code>${esc(k.ref)}</code>`)}${kv('Name on ID', esc(k.nameOnId))}${kv('Date of birth', esc(k.dob))}${kv('Gender', esc(k.gender))}
          ${kv('Aadhaar', `<span class="ad-mono">XXXX XXXX ${esc(k.last4)}</span>`)}
          ${kv('Duplicate check', k.dup ? tag(`Linked to ${k.dup}`, 't-bad', 'content_copy') : tag('No other account', 't-ok'))}
          <p class="hint" style="margin:8px 0 0">Only the last 4 digits and the provider’s reference are stored. No Aadhaar number or image.</p></section>
        <section class="ad-sub"><h3>${icon('face')}Selfie match</h3>
          <div class="ad-score"><b class="${k.selfie >= thr ? 'ok' : 'bad'}">${k.selfie.toFixed(1)}%</b>${k.selfie >= thr ? tag('Above threshold', 't-ok') : tag('Below threshold', 't-warn')}</div>
          <div class="ad-meter" role="img" aria-label="Selfie match ${k.selfie}% against a threshold of ${thr}%"><span style="width:${k.selfie}%" class="${k.selfie >= thr ? 'ok' : 'bad'}"></span><i style="left:${thr}%"></i></div>
          <div class="row small body" style="justify-content:space-between"><span>0%</span><span>Threshold ${thr}% <span class="tag t-warn">Not decided yet</span></span><span>100%</span></div>
          ${kv('Liveness', esc(k.liveness))}
          <p class="hint" style="margin:8px 0 0">The provider compares the live selfie with the Aadhaar photo and returns only this score.</p></section>
        <section class="ad-sub"><h3>${icon('account_balance')}PAN and bank</h3>
          ${kv('PAN', `<span class="ad-mono">••••••${esc(p.last4)}</span> ${p.panMatch ? tag('Name matches ID', 't-ok') : tag('Name differs', 't-bad')}`)}
          ${kv('Bank', `${esc(p.bank)} · <span class="ad-mono">${esc(p.ifsc)}</span>`)}${kv('Account', `<span class="ad-mono">•••• ${esc(p.acct)}</span>`)}
          ${kv('Penny drop', tag('₹1 credited', 't-ok', 'check'))}${kv('Name returned by bank', `<span class="ad-mono">${esc(p.holder)}</span>`)}
          ${kv('Name match', p.nameMatch === 'full' ? tag('Full match', 't-ok') : tag(`Partial: “${p.holder}” vs “${k.nameOnId}”`, 't-warn'))}</section>
        <section class="ad-sub"><h3>${icon('gavel')}Court-record check</h3>
          ${kv('Result', tag(BG[b.status][0], BG[b.status][1], BG[b.status][2]))}${b.provider ? kv('Provider', `${esc(b.provider)} · <code>${esc(b.ref)}</code>`) : ''}${b.checked ? kv('Checked', `${esc(b.checked)} · re-check in 12 months`) : ''}
          ${b.status === 'match_found' ? `<div class="row" style="gap:10px;margin-top:10px"><button class="btn sm sec" data-act="adBgReport" data-arg="${v.id}">${icon('description')}Open report</button>${b.reviewed ? tag('Reviewed', 't-ok', 'done') : tag('Not reviewed yet', 't-warn')}</div>
            <p class="hint" style="margin:8px 0 0">A match never auto-rejects. Decide by hand.</p>` : ''}</section>
        <section class="ad-sub span2"><h3>${icon('workspace_premium')}Skills and licences</h3>
          <table class="ad-t slim"><thead><tr><th scope="col">Skill</th><th scope="col">Needs</th><th scope="col">Licence</th><th scope="col">Expires</th><th scope="col"><span class="sr">File</span></th></tr></thead><tbody>
          ${userCats(u).map(c => { const C = cat(c); const lic = l && l.cat === c ? l : null; const need = C.needs.includes('Licence');
            return `<tr><th scope="row">${icon(C.icon, '', 'font-size:18px;vertical-align:-4px')} ${esc(C.name)}</th><td>${C.needs.length ? esc(C.needs.join(', ')) : 'Portfolio only'}</td>
              <td>${lic ? `${esc(lic.kind)}<br><span class="ad-mono small">${esc(lic.number)}</span>` : need ? '<span class="err">Missing</span>' : '<span class="muted">Not needed</span>'}</td>
              <td>${lic ? (lic.expired ? tag(`Expired ${lic.expires}`, 't-bad') : tag(lic.expires, 't-ok')) : '—'}</td>
              <td>${lic ? `<button class="ad-link" data-act="adLicence" data-arg="${v.id}">${icon('visibility')}View</button>` : ''}</td></tr>`; }).join('')}</tbody></table></section>
      </div>
      ${v.status === 'pending' ? `<div class="ad-actbar"><button class="btn sm" data-act="adVApprove" data-arg="${v.id}" ${dis(block)}>${icon('check')}Approve</button>
        <button class="btn sm sec" data-act="adVAsk" data-arg="${v.id}">${icon('upload_file')}Ask for documents</button>
        <button class="btn sm sec ad-danger" data-act="adVReject" data-arg="${v.id}">${icon('block')}Reject</button>
        ${block ? `<span class="hint" style="margin-left:6px">${icon('info', '', 'font-size:16px;vertical-align:-3px')} ${esc(block)}</span>` : ''}</div>` : ''}
    </section>`;
  }
  screen('a-verify', {
    title: 'Verification', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A3–A4',
    render() {
      const V = AD.v; const n = now();
      const pend = ADMIN.verif.filter(v => v.status === 'pending');
      const base = V.view === 'pending' ? pend : ADMIN.verif.filter(v => v.status !== 'pending');
      const list = base.filter(v => (V.step === 'all' || v.step === V.step) && has(V.q, U(v.user).name, v.id, U(v.user).phone, v.user)).sort((a, b) => a.since - b.since);
      const cur = list.find(v => v.id === V.sel) || list[0];
      const chips = [['all', 'All steps', pend.length], ...Object.entries(STEPS).map(([k, l]) => [k, l, pend.filter(v => v.step === k).length])];
      return {
        body: shell('a-verify', { title: 'Verification', sub: `${pend.length} Rookies waiting · oldest first · aim to decide within 24 h`,
          actions: `<div class="seg" role="group" aria-label="Queue view" style="width:280px"><button aria-pressed="${V.view === 'pending'}" data-act="adSet" data-arg="v.view=pending">Waiting (${pend.length})</button><button aria-pressed="${V.view === 'done'}" data-act="adSet" data-arg="v.view=done">Decided (${ADMIN.verif.length - pend.length})</button></div>` },
          `<div class="ad-filters">${searchBox('ad-v-q', 'ui.adm.v.q', V.q, 'Search name, phone or case ID')}
            <div class="ad-chips" role="group" aria-label="Filter by step">${chips.map(([k, l, c]) => `<button class="chip" aria-pressed="${V.step === k}" data-act="adSet" data-arg="v.step=${k}">${esc(l)}${V.view === 'pending' ? ` <span class="ad-cnt">${c}</span>` : ''}</button>`).join('')}</div></div>
          <div class="ad-split">
            <section class="ad-card ad-queue" aria-label="Queue">${list.length ? list.map(v => { const u = U(v.user); const w = n - v.since;
              return `<button class="ad-qi" data-act="adSet" data-arg="v.sel=${v.id}" ${cur && cur.id === v.id ? 'aria-current="true"' : ''}>${av(u, 40)}<span class="col" style="flex:1;min-width:0"><b>${esc(u.name)}</b><small>${esc(stepName(v.step))} · ${esc(u.area)}</small><small class="ad-ell">${esc(v.flag)}</small></span>
                <span class="col" style="align-items:flex-end;gap:4px">${v.status === 'pending' ? tag(dur(w), w > 24 * 3600000 ? 't-warn' : 't-sand', 'schedule') : tag(v.status === 'approved' ? 'Approved' : v.status === 'rejected' ? 'Rejected' : 'Docs asked', v.status === 'approved' ? 't-ok' : v.status === 'rejected' ? 't-bad' : 't-warn')}<small class="muted">${v.id}</small></span></button>`; }).join('')
              : empty(V.view === 'pending' && !V.q && V.step === 'all' ? 'task_alt' : 'search_off', V.view === 'pending' && !V.q && V.step === 'all' ? 'Queue is clear' : 'No cases match', V.view === 'pending' && !V.q && V.step === 'all' ? 'Every Rookie has been decided.' : 'Try another step or clear the search.', V.q || V.step !== 'all' ? `<button class="btn sm sec" data-act="adSet" data-arg="v.q=&v.step=all">Clear filters</button>` : '')}</section>
            ${cur ? vDetail(cur) : `<section class="ad-card">${empty('person_search', 'Pick a case', 'Choose a Rookie on the left to see their checks.')}</section>`}
          </div>`)
      };
    },
    spec: {
      lead: 'A3–A4. The Rookie verification queue (oldest first, filter by step) and the case detail: Aadhaar e-KYC with last 4 only, selfie score, PAN and penny drop, court check and licences.',
      data: ['Queue: <code>rookie_profiles</code> with kyc_status needs_review, <code>background_checks</code> match_found / pending, <code>rookie_skills</code> pending, <code>payout_accounts</code> partial name match', 'KYC: <code>kyc_records</code> (provider_ref, method, aadhaar_last4, name_on_id, dob, gender, selfie_match_score, liveness_passed, aadhaar_ref_hash for duplicates)', 'PAN and bank: <code>payout_accounts</code> (pan_last4, pan_name_match, account_last4, penny_drop_status)', 'Court check: <code>background_checks</code>; report from the <code>kyc-private</code> bucket', 'Licences: <code>rookie_skills.licence_*</code>'],
      behaviour: ['Step chips and search filter the queue; Waiting / Decided switches lists', 'Click a case → detail on the right', 'Open report → court-check report; Mark as reviewed unlocks Approve', 'View (licence) → the licence file preview', 'Approve → case leaves the queue, sidebar badge and dashboard count drop, audit entry <code>verification.approve</code>', 'Reject → reason and note required, then audit entry', 'Ask for documents → pick at least one item and add a note; the Rookie gets a push'],
      fixture: ['7 cases covering each step and each blocker', 'Approve does not unlock the Rookie in the phone screens'],
      validation: ['Reject: reason + note of 10+ characters', 'Ask for documents: at least one item + note of 10+ characters', 'Approve is disabled (with the reason) for a duplicate Aadhaar, an unreviewed court match, a court check still running or an expired licence'],
      edge: ['Never shows a full Aadhaar number or image, only XXXX XXXX + last 4', 'Selfie threshold (80%) is a [bracketed] value, editable in Settings', 'Partial bank-name match (MOHD vs MOHAMMED) is a human call', 'Waiting over 24 h turns amber', 'Queue empty → “Queue is clear”; a filter with no match → “No cases match” with Clear filters']
    }
  });
  /* tiny state setter: data-arg="v.step=kyc&v.q=" */
  ACT.adSet = arg => { arg.split('&').forEach(p => { const i = p.indexOf('='); setPath(AD, p.slice(0, i), p.slice(i + 1)); }); render(false); };
  const V = id => ADMIN.verif.find(v => v.id === id);
  function vDecide(v, status, note, act) {
    const u = U(v.user); v.status = status; v.decidedBy = me().name; v.decidedAt = now(); v.decisionNote = note;
    if (status === 'approved') { u.kyc = 'verified'; if (v.bg.status === 'match_found') u.bgs = 'clear'; }
    if (status === 'rejected') u.kyc = 'rejected';
    audit(act, status === 'docs' ? 'rookie_skills' : 'rookie_profiles', `${u.id} · ${u.name}`, 'needs_review', status === 'docs' ? 'docs_requested' : status === 'approved' ? 'verified' : 'rejected', note);
    AD.v.sel = null;
  }
  ACT.adVApprove = id => { const v = V(id); vDecide(v, 'approved', '', 'verification.approve'); toast(`${U(v.user).name} approved. ${counts().verify} left in the queue.`, 'verified'); };
  ACT.adVReject = (id, el) => {
    const v = V(id); const u = U(v.user);
    ask({ title: `Reject ${u.name}?`, intro: 'The Rookie sees the reason in the app and can apply again after 30 days. The KYC record is kept for the audit trail.', danger: true, ok: 'Reject',
      reasons: ['Selfie does not match the ID', 'Duplicate account', 'Court record: confirmed match', 'Documents look edited or fake', 'Licence invalid or expired', 'Other'], noteLabel: 'Note to the Rookie (also saved in the audit log)',
      onOk: f => { vDecide(v, 'rejected', `${f.reason}: ${f.note.trim()}`, 'verification.reject'); toast(`${u.name} rejected. ${counts().verify} left in the queue.`, 'block'); } }, el);
  };
  ACT.adVAsk = (id, el) => {
    const v = V(id); const u = U(v.user);
    ask({ title: `Ask ${u.name} for documents`, intro: 'The Rookie gets a push and an in-app task. The case leaves the queue until they upload.', ok: 'Send request', needPick: true, picksLabel: 'What do you need?',
      picks: [['selfie', 'Retake the selfie (liveness)'], ['licence', 'A valid licence for the skill'], ['bank', 'Bank proof: passbook or cancelled cheque'], ['address', 'Address proof for the court check'], ['father', 'Father’s name, to rule out a court-record match']], noteLabel: 'Message to the Rookie',
      onOk: f => { const items = Object.keys(f.picks).filter(k => f.picks[k]); vDecide(v, 'docs', `${items.join(', ')}: ${f.note.trim()}`, 'verification.ask_docs'); toast(`Request sent to ${u.name}`, 'send'); } }, el);
  };
  MODALS.view = M => ({ title: M.title, body: M.body(), wide: M.wide, ok: M.ok ? { label: M.ok, act: M.okAct, arg: M.okArg } : null });
  ACT.adBgReport = (id, el) => {
    const v = V(id); const b = v.bg;
    openModal('view', { title: `Court-record report · ${b.ref}`, ok: b.reviewed ? null : 'Mark as reviewed', okAct: 'adBgReviewed', okArg: id,
      body: () => `<p class="ad-p">From ${esc(b.provider)}, checked ${esc(b.checked)}. Stored in the private <code>kyc-private</code> bucket; this view is logged.</p>
        <table class="ad-t slim"><tbody>${b.report.map(([k, x]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(x)}</td></tr>`).join('')}</tbody></table>
        <div class="notice ad-n-info" style="margin-top:12px">${icon('info')}<span>A possible match is never an automatic rejection. If the father’s name differs, you can approve, or ask the Rookie to confirm it.</span></div>` }, el);
  };
  ACT.adBgReviewed = id => { const v = V(id); v.bg.reviewed = true; AD.modal = null; audit('verification.bg_review', 'background_checks', `${v.bg.ref} · ${U(v.user).name}`, 'match_found', 'reviewed', 'Report opened and read'); toast('Report marked as reviewed', 'done'); };
  ACT.adLicence = (id, el) => {
    const v = V(id); const l = v.licence;
    openModal('view', { title: `${l.kind} · ${l.number}`, body: () => `<div class="ad-doc">${icon('workspace_premium', '', 'font-size:64px')}<b>${esc(l.kind)}</b><span>No. ${esc(l.number)}</span><span>Holder: ${esc(v.kyc.nameOnId)}</span><span>Valid till ${esc(l.expires)}</span>${l.expired ? '<em class="tag t-bad">Expired</em>' : ''}<small>${esc(l.file)}</small></div>
      <p class="hint">Opened with a 5-minute signed URL from <code>kyc-private</code>.</p>` }, el);
    audit('verification.view_licence', 'rookie_skills', `${U(v.user).id} · ${l.number}`, '', '', '');
  };

  /* =========================================================
     A5–A6 — Users and user detail
     ========================================================= */
  const KYC = { verified: ['Verified', 't-ok'], needs_review: ['Needs review', 't-warn'], pending: ['Pending', 't-warn'], rejected: ['Rejected', 't-bad'], not_started: ['Not started', 't-sand'] };
  const strikesOf = id => (ADMIN.strikes[id] || []).map(s => ({ ...s, exp: new Date(s.at.getTime() + 30 * 86400000) })).map(s => ({ ...s, live: s.exp > now() }));
  screen('a-users', {
    title: 'Users', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A5–A6',
    enter() { },
    render() {
      const F = AD.u;
      if (F.sel && U(F.sel)) return { body: shell('a-users', { title: U(F.sel).name, sub: `${F.sel} · user detail`, actions: userActions(U(F.sel)) }, userDetail(U(F.sel))) };
      const list = ADMIN.users.filter(u => (F.status === 'all' || u.status === F.status) && (F.mode === 'all' || (F.mode === 'both' ? u.modes.length > 1 : u.modes.includes(F.mode))) && has(F.q, u.name, u.id, u.phone, u.email, u.business));
      const cnt = s => ADMIN.users.filter(u => s === 'all' || u.status === s).length;
      return {
        body: shell('a-users', { title: 'Users', sub: `${ADMIN.users.length} accounts in the ${esc(DATA.city)} pilot · one account, two modes` },
          `<div class="ad-filters">${searchBox('ad-u-q', 'ui.adm.u.q', F.q, 'Search name, phone, email or user ID')}
            <div class="ad-chips" role="group" aria-label="Status">${['all', 'active', 'suspended', 'banned'].map(s => `<button class="chip" aria-pressed="${F.status === s}" data-act="adSet" data-arg="u.status=${s}">${s === 'all' ? 'All' : ST[s][0]} <span class="ad-cnt">${cnt(s)}</span></button>`).join('')}</div>
            ${sel('ad-u-mode', 'Mode', 'ui.adm.u.mode', F.mode, [['all', 'Any mode'], ['partner', 'Partner'], ['rookie', 'Rookie'], ['both', 'Both modes']])}</div>
          <section class="ad-card flush">${list.length ? `<table class="ad-t"><thead><tr><th scope="col">User</th><th scope="col">Phone</th><th scope="col">Modes</th><th scope="col">As Partner</th><th scope="col">As Rookie</th><th scope="col">KYC</th><th scope="col">Strikes</th><th scope="col">Status</th><th scope="col">Joined</th></tr></thead><tbody>
            ${list.map(u => { const rr = rRating(u); const st = strikesOf(u.id).filter(s => s.live).length;
              return `<tr><th scope="row"><button class="ad-rowbtn row" data-act="adSet" data-arg="u.sel=${u.id}">${av(u, 34)}<span class="col"><b>${esc(u.name)}</b><small>${u.id}${u.business ? ' · Business' : ''}</small></span></button></th>
                <td class="ad-mono">${esc(u.phone)}</td><td>${u.modes.map(m => tag(m === 'partner' ? 'Partner' : 'Rookie', m === 'partner' ? 't-info' : 't-sand')).join(' ')}</td>
                <td>${u.pR ? `${icon('star', 'fill', 'font-size:15px;color:var(--warning);vertical-align:-2px')} ${u.pR[0].toFixed(1)} <span class="muted">(${u.pR[1]})</span>` : '<span class="muted">—</span>'}</td>
                <td>${rr ? `${icon('star', 'fill', 'font-size:15px;color:var(--warning);vertical-align:-2px')} ${rr[0].toFixed(1)} <span class="muted">(${rr[1]})</span>` : '<span class="muted">—</span>'}</td>
                <td>${isRookie(u) ? tag(KYC[u.kyc || 'not_started'][0], KYC[u.kyc || 'not_started'][1]) : '<span class="muted">—</span>'}</td>
                <td>${isRookie(u) ? (st ? tag(`${st} of ${setting('strikeLimit')}`, st >= setting('strikeLimit') ? 't-bad' : 't-warn') : '0') : '<span class="muted">—</span>'}</td>
                <td>${tag(ST[u.status][0], ST[u.status][1])}</td><td>${dday(u.joined)}</td></tr>`; }).join('')}</tbody></table>`
            : empty('person_off', 'No users match', `Nothing for “${esc(F.q || 'these filters')}”. Search works on name, phone (with or without spaces), email and user ID.`, `<button class="btn sm sec" data-act="adSet" data-arg="u.q=&u.status=all&u.mode=all">Clear filters</button>`)}</section>`)
      };
    },
    spec: {
      lead: 'A5–A6. Find any user by phone, name or ID, then see their profile, both modes’ ratings, gigs, strikes, wallet and payments; suspend, ban or reinstate with a reason.',
      data: ['List: <code>profiles</code> + <code>rookie_profiles</code> (kyc_status, rating_avg, rating_count)', 'Partner rating: <code>profiles.partner_rating_avg</code>; Rookie rating: <code>rookie_profiles.rating_avg</code> (separate, by ratee_role)', 'Strikes: <code>strikes</code> where expires_at > now()', 'Gigs: <code>gigs</code> by partner_id or rookie_id; payments by payer_id; wallet: <code>wallet_ledger</code>'],
      behaviour: ['Search filters live (phone works with or without spaces); status chips and Mode filter combine', 'Click a user → detail; “All users” goes back to the list', 'Suspend / Ban / Reinstate → reason + note required, status changes everywhere, audit entry', 'Gig, payment and wallet links open those pages'],
      fixture: ['26 users: Partners, verified Rookies (from DATA.rookies), KYC applicants, a suspended and a banned Rookie', 'Status changes don’t reach the phone screens'],
      validation: ['Reason and a note of 10+ characters for every status change'],
      edge: ['Suspended: read-only access to past gigs and earnings, with an appeal link (screens doc)', 'Ban is permanent: the phone number and Aadhaar reference can’t sign up again', 'Reinstating someone with live strikes at the limit warns first', 'Partner rated below 3.0 shows a review flag', 'No match → empty state with Clear filters']
    }
  });
  function userActions(u) {
    return `<button class="btn sm sec" data-act="adSet" data-arg="u.sel=">${icon('arrow_back')}All users</button>
      ${u.status === 'active' ? `<button class="btn sm sec" data-act="adUserStatus" data-arg="${u.id}|suspended">${icon('pause_circle')}Suspend</button><button class="btn sm danger" data-act="adUserStatus" data-arg="${u.id}|banned">${icon('block')}Ban</button>`
        : `<button class="btn sm" data-act="adUserStatus" data-arg="${u.id}|active">${icon('restart_alt')}Reinstate</button>${u.status === 'suspended' ? `<button class="btn sm danger" data-act="adUserStatus" data-arg="${u.id}|banned">${icon('block')}Ban</button>` : ''}`}`;
  }
  function userDetail(u) {
    const rr = rRating(u); const st = strikesOf(u.id); const gigs = ADMIN.gigs.filter(g => g.partner === u.id || g.rookie === u.id);
    const pays = ADMIN.payments.filter(p => p.payer === u.id); const hist = ADMIN.audit.filter(a => a.target.startsWith(u.id)).slice().reverse();
    return `${u.status !== 'active' ? `<div class="notice ${u.status === 'banned' ? 'ad-n-bad' : 'ad-n-warn'}" style="margin-bottom:16px">${icon(u.status === 'banned' ? 'block' : 'pause_circle')}<span><b>${ST[u.status][0]}.</b> ${u.status === 'suspended' ? 'They can see past gigs and earnings and appeal, but can’t post, apply or accept.' : 'Permanent. The phone number and Aadhaar reference are blocked from signing up again.'}</span></div>` : ''}
      ${u.note ? `<div class="notice ad-n-warn" style="margin-bottom:16px">${icon('flag')}<span>${esc(u.note)}</span></div>` : ''}
      <div class="ad-grid3">
        <section class="ad-card"><div class="row" style="margin-bottom:10px">${av(u, 52)}<span class="col"><b class="h-d" style="font-size:20px">${esc(u.name)}</b><span class="small body">${u.id} · ${tag(ST[u.status][0], ST[u.status][1])}</span></span></div>
          ${kv('Phone', `<span class="ad-mono">${esc(u.phone)}</span>`)}${kv('Email', esc(u.email || '—'))}${kv('Area', esc(u.area))}${kv('Joined', dday(u.joined))}
          ${u.business ? kv('Business', esc(u.business)) + kv('GSTIN', `<span class="ad-mono">${esc(u.gstin)}</span>`) : ''}${u.emergency ? kv('Emergency contact', esc(u.emergency)) : ''}</section>
        <section class="ad-card"><h2 class="ad-h2">Ratings</h2>
          <div class="ad-rate"><span>As Partner</span>${u.pR ? `<b>${u.pR[0].toFixed(1)}</b><small>${u.pR[1]} ratings</small>` : '<small>Never hired</small>'}</div>
          <div class="ad-rate"><span>As Rookie</span>${rr ? `<b>${rr[0].toFixed(1)}</b><small>${rr[1]} gigs</small>` : '<small>Not a Rookie</small>'}</div>
          ${isRookie(u) ? `${kv('KYC', tag(KYC[u.kyc || 'not_started'][0], KYC[u.kyc || 'not_started'][1]))}${kv('Court check', esc((BG[u.bgs] || ['—'])[0]))}${kv('Skills', userCats(u).map(c => esc(cat(c).name)).join(', ') || '—')}` : ''}
          ${rr && rr[0] < 3.5 && rr[1] >= 10 ? `<div class="notice ad-n-warn">${icon('flag')}<span>Average below 3.5 after 10+ gigs: flagged for review.</span></div>` : ''}</section>
        <section class="ad-card"><h2 class="ad-h2">Wallet and strikes</h2>
          ${isRookie(u) ? `${kv('Wallet balance', `<span class="${balance(u.id) < 0 ? 'ad-neg' : ''}">${balance(u.id) < 0 ? '−' : ''}${rs(Math.abs(balance(u.id)))}</span>`)}
            ${ADMIN.wallets[u.id] ? `<button class="ad-link" data-act="adOpen" data-arg="wallet:${u.id}">Open ledger${icon('chevron_right')}</button>` : ''}
            <h3 class="ad-h3">Strikes (count for 30 days)</h3>${st.length ? `<ul class="ad-list">${st.map(s => `<li>${icon('warning', '', `font-size:18px;color:${s.live ? 'var(--warning)' : 'var(--muted)'}`)}<span><b>${esc(s.reason)}</b><small>${esc(s.gig)} · ${dday(s.at)} · ${s.live ? `counts until ${dday(s.exp)}` : 'expired'}</small></span></li>`).join('')}</ul>` : '<p class="ad-p muted">No strikes.</p>'}`
            : '<p class="ad-p muted">Partner only: no wallet or strikes.</p>'}</section>
      </div>
      <section class="ad-card flush" style="margin-top:20px"><div class="ad-ch pad"><h2>Gigs</h2><span class="hint">${gigs.length} in this fixture</span></div>${gigTable(gigs, { empty: empty('work_off', 'No gigs yet', 'This user hasn’t posted or done a gig.') })}</section>
      <div class="ad-grid2" style="margin-top:20px">
        <section class="ad-card flush"><div class="ad-ch pad"><h2>Payments</h2></div>${pays.length ? payTable(pays, true) : empty('payments', 'No payments', 'Nothing paid by this user.')}</section>
        <section class="ad-card"><div class="ad-ch"><h2>Account history</h2></div>${hist.length ? `<ul class="ad-list">${hist.map(a => `<li>${icon('history', '', 'font-size:18px')}<span><b>${esc(a.action)}</b><small>${esc(a.admin)} · ${dt(a.t)}${a.reason ? ' · ' + esc(a.reason) : ''}</small></span></li>`).join('')}</ul>` : '<p class="ad-p muted">No admin actions on this account.</p>'}</section>
      </div>`;
  }
  ACT.adUserStatus = (arg, el) => {
    const [id, to] = arg.split('|'); const u = U(id); const live = strikesOf(id).filter(s => s.live).length;
    const cfg = {
      suspended: { title: `Suspend ${u.name}?`, intro: 'They keep read-only access to past gigs and earnings and can appeal. Live gigs are not cancelled automatically: check Gigs first.', ok: 'Suspend', danger: true, reasons: ['Strike limit reached', 'Safety complaint under review', 'Cash or payment fraud suspected', 'Fake or edited documents', 'Other'] },
      banned: { title: `Ban ${u.name}?`, intro: 'Permanent. The phone number and Aadhaar reference are blocked from signing up again. Money records are kept.', ok: 'Ban permanently', danger: true, reasons: ['Confirmed fraud', 'Violence or harassment', 'Repeated off-platform payments', 'Fake identity', 'Other'] },
      active: { title: `Reinstate ${u.name}?`, intro: live >= setting('strikeLimit') ? `<b>Heads up:</b> ${live} strikes still count (limit ${setting('strikeLimit')}). One more strike suspends them again.` : 'The account goes back to active right away.', ok: 'Reinstate', reasons: ['Appeal accepted', 'Review finished: no violation', 'Suspended by mistake', 'Strikes expired'] }
    }[to];
    ask({ ...cfg, onOk: f => { const before = u.status; u.status = to; audit(to === 'active' ? 'user.reinstate' : to === 'banned' ? 'user.ban' : 'user.suspend', 'profiles', `${u.id} · ${u.name}`, before, to, `${f.reason}: ${f.note.trim()}`); toast(`${u.name} is now ${ST[to][0].toLowerCase()}`, to === 'active' ? 'restart_alt' : 'block'); } }, el);
  };

  /* =========================================================
     A7–A8 — Gigs and gig timeline
     ========================================================= */
  function evs(g) {
    if (g._ev) return g._ev;
    let out;
    if (g.ev) { let prev = null; out = g.ev.map(([d, h, m, to, who, note]) => { const e = { t: new Date(2026, 9, d, h, m), from: prev, to, who, note }; prev = to; return e; }); }
    else {
      const on = g.where === 'onsite';
      const P = {
        posted: ['posted'], accepted: ['posted', 'accepted'], en_route: ['posted', 'accepted', 'en_route'],
        in_progress: on ? ['posted', 'accepted', 'en_route', 'in_progress'] : ['posted', 'accepted', 'in_progress'],
        submitted: on ? ['posted', 'accepted', 'en_route', 'in_progress', 'submitted'] : ['posted', 'accepted', 'in_progress', 'submitted'],
        completed: on ? ['posted', 'accepted', 'en_route', 'in_progress', 'completed'] : ['posted', 'accepted', 'in_progress', 'submitted', 'completed'],
        disputed: ['posted', 'accepted', 'in_progress', 'submitted', 'disputed'], cancelled: g.rookie ? ['posted', 'accepted', 'cancelled'] : ['posted', 'cancelled'], expired: ['posted', 'expired']
      }[g.status];
      const rk = g.rookie ? U(g.rookie).name : 'Rookie';
      const NOTE = { posted: g.pay === 'cash' ? `Booking fee ${rs(g.fee)} captured (cash gig)` : `Payment ${rs(g.amount + g.fee)} captured`, accepted: g.where === 'remote' ? `Partner picked ${rk}` : `${rk} accepted`, en_route: 'Tapped On my way; live location shared', in_progress: on ? 'Start OTP verified' : 'Started work', submitted: on ? 'Requested completion' : 'Deliverables uploaded (round 1)', completed: on ? 'Completion OTP verified; transfer released' : 'Approved by the Partner; transfer released', disputed: 'Dispute raised', cancelled: g.cancelNote || 'Cancelled', expired: 'Slot started with nobody assigned; full refund' };
      const WHO = { posted: 'System', accepted: g.where === 'remote' ? 'Partner' : 'Rookie', en_route: 'Rookie', in_progress: 'Rookie', submitted: 'Rookie', completed: on ? 'Rookie' : 'Partner', disputed: 'Partner', cancelled: 'Partner', expired: 'System' };
      let t = g.created.getTime() + 2 * 60000; const lim = now().getTime(); let prev = null;
      out = P.map((to, i) => { if (i) t = Math.min(t + 47 * 60000, lim - (P.length - i) * 60000); if (to === 'completed' && g.completedAt) t = g.completedAt.getTime(); const e = { t: new Date(t), from: prev, to, who: WHO[to], note: NOTE[to] }; prev = to; return e; });
    }
    return (g._ev = [{ t: g.created, from: null, to: 'draft', who: 'Partner', note: 'Gig created' }, ...out]);
  }
  const holdState = g => g.pay === 'cash' ? 'Cash at completion; commission from the Rookie wallet' : !g.rookie ? (['cancelled', 'expired'].includes(g.status) ? 'No transfer (refunded)' : 'Not created until a Rookie is assigned') : g.status === 'disputed' ? (g.released ? 'Released before the dispute (recover from wallet)' : 'Frozen by the dispute') : g.status === 'completed' ? 'Released' : g.status === 'cancelled' ? 'Reversed' : 'On hold until completion';
  screen('a-gigs', {
    title: 'Gigs', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A7–A8',
    render() {
      const F = AD.g; const n = now();
      if (F.sel && G(F.sel)) return { body: shell('a-gigs', { title: G(F.sel).title, sub: `${F.sel} · gig detail and full timeline`, actions: gigActions(G(F.sel)) }, gigDetail(G(F.sel))) };
      const yd = new Date(n); yd.setDate(n.getDate() - 1);
      const inDate = g => F.date === 'all' || (F.date === 'today' ? sameDay(g.created, n) : F.date === 'yesterday' ? sameDay(g.created, yd) : n - g.created <= 7 * 86400000);
      const list = ADMIN.gigs.filter(g => (F.status === 'all' || (F.status === 'live' ? LIVE.includes(g.status) : g.status === F.status)) && (F.cat === 'all' || g.cat === F.cat) && inDate(g)
        && (F.city === 'all' || (F.city === 'remote' ? g.where === 'remote' : g.where === 'onsite')) && has(F.q, g.id, g.title, U(g.partner).name, g.rookie ? U(g.rookie).name : '')).sort((a, b) => b.created - a.created);
      const filtered = F.q || F.status !== 'all' || F.cat !== 'all' || F.date !== 'all' || F.city !== 'all';
      return {
        body: shell('a-gigs', { title: 'Gigs', sub: `${list.length} of ${ADMIN.gigs.length} gigs · newest first` },
          `<div class="ad-filters">${searchBox('ad-g-q', 'ui.adm.g.q', F.q, 'Search gig ID, title, Partner or Rookie')}
            ${sel('ad-g-st', 'Status', 'ui.adm.g.status', F.status, [['all', 'Any status'], ['live', 'Live now'], ...Object.keys(GS).filter(s => s !== 'draft').map(s => [s, GS[s][0]])])}
            ${sel('ad-g-cat', 'Category', 'ui.adm.g.cat', F.cat, [['all', 'All categories'], ...DATA.categories.map(c => [c.id, c.name])])}
            ${sel('ad-g-date', 'Posted', 'ui.adm.g.date', F.date, [['all', 'All of October'], ['today', 'Today'], ['yesterday', 'Yesterday'], ['7d', 'Last 7 days']])}
            ${sel('ad-g-city', 'Where', 'ui.adm.g.city', F.city, [['all', 'Chennai + remote'], ['chennai', 'Chennai (on-site)'], ['remote', 'Remote (all India)']])}
            ${filtered ? `<button class="btn sm sec" data-act="adSet" data-arg="g.q=&g.status=all&g.cat=all&g.date=all&g.city=all">Clear</button>` : ''}</div>
          <section class="ad-card flush">${gigTable(list, { empty: empty('search_off', 'No gigs match these filters', 'Try another status, category or date.', `<button class="btn sm sec" data-act="adSet" data-arg="g.q=&g.status=all&g.cat=all&g.date=all&g.city=all">Clear filters</button>`) })}</section>`)
      };
    },
    spec: {
      lead: 'A7–A8. Search and filter every gig, then open its full timeline with chat, calls, OTP attempts, location trail and money; cancel or reassign.',
      data: ['List: <code>gigs</code> (status, category_id, created_at, work_mode)', 'Timeline: <code>gig_events</code> (from, to, actor_role, reason) in order', 'Chat: <code>messages</code> incl. blocked ones; calls: <code>call_logs</code>; OTP: <code>gigs.otp_attempts</code> + events', 'Location: <code>location_pings</code> (kept 30 days)', 'Money: <code>payments</code>, <code>transfers</code>, <code>refunds</code>'],
      behaviour: ['Search, Status (incl. “Live now”), Category, Posted date and Where combine; Clear resets', 'Click a gig → detail; Partner / Rookie names → user detail; dispute link → the dispute', 'Cancel gig → reason + note, full refund preview; the gig goes to cancelled with an <code>admin</code> event and an audit entry', 'Reassign → pick an eligible Rookie (same skill, active, verified) + reason; event + audit'],
      fixture: ['17 gigs; timelines are hand-written for the detailed ones and generated for the rest', 'Map is a drawing, not a real map'],
      validation: ['Cancel and Reassign need a reason and a 10+ character note', 'Reassign needs a Rookie picked'],
      edge: ['Cancel is disabled on completed / cancelled / expired gigs and on disputed ones (decide the dispute instead)', 'Reassign only while accepted or on the way', 'Cash gig: only the booking fee can be refunded', 'Blocked chat messages show why they were blocked', 'Admins can always read chat for disputes; it is read-only 7 days after the gig']
    }
  });
  function gigActions(g) {
    const term = ['completed', 'cancelled', 'expired'].includes(g.status);
    const cw = term ? 'This gig has already ended' : g.status === 'disputed' ? 'Decide the dispute instead: it ends the gig with the right money split' : '';
    const rw = ['accepted', 'en_route'].includes(g.status) ? '' : g.rookie ? 'Reassign works only while the gig is accepted or the Rookie is on the way' : 'No Rookie yet: the gig is still in the feed';
    return `<button class="btn sm sec" data-act="adSet" data-arg="g.sel=">${icon('arrow_back')}All gigs</button>
      <button class="btn sm sec" data-act="adReassign" data-arg="${g.id}" ${dis(rw)}>${icon('swap_horiz')}Reassign</button>
      <button class="btn sm danger" data-act="adGigCancel" data-arg="${g.id}" ${dis(cw)}>${icon('cancel')}Cancel gig</button>`;
  }
  function chatHtml(g) {
    const c = g.chat || [];
    if (!c.length) return `<p class="ad-p muted">${g.rookie ? 'No messages yet.' : 'Chat opens when a Rookie is assigned.'}</p>`;
    return `<div class="ad-chat">${c.map(([who, t, text, blocked, nm]) => `<div class="ad-msg ${who}"><small>${who === 'p' ? esc(U(g.partner).name) + ' · Partner' : esc(nm || (g.rookie ? U(g.rookie).name : 'Applicant')) + ' · Rookie'} · ${dt(t)}</small><p>${esc(text)}</p>${blocked ? tag(`Blocked: ${blocked}`, 't-bad', 'block') : ''}</div>`).join('')}</div>`;
  }
  function gigDetail(g) {
    const C = cat(g.cat); const ev = evs(g); const pays = ADMIN.payments.filter(p => p.gig === g.id); const c = comm(g.amount);
    const onsiteTrail = g.where === 'onsite' && g.rookie && !['posted', 'accepted', 'cancelled', 'expired'].includes(g.status);
    const otp = g.otp || (g.where === 'onsite' && ['in_progress', 'completed', 'disputed', 'submitted'].includes(g.status) ? [[ev.find(e => e.to === 'in_progress') ? ev.find(e => e.to === 'in_progress').t : g.created, 'Start', true]] : []);
    const D = g.dispute && ADMIN.disputes.find(d => d.id === g.dispute);
    return `<div class="row" style="gap:8px;margin:-6px 0 18px;flex-wrap:wrap">${gtag(g.status)}${tag(C.name, 't-sand', C.icon)}${tag(g.where === 'remote' ? 'Remote' : 'On-site · ' + g.area, 't-sand', g.where === 'remote' ? 'laptop_mac' : 'home_pin')}${tag(g.when, 't-sand', 'event')}${g.pay === 'cash' ? tag('Cash', 't-warn', 'payments') : tag('Paid online', 't-info', 'credit_card')}
        ${D ? `<button class="ad-link" data-act="adOpen" data-arg="dispute:${D.id}">${icon('gavel')}Dispute ${D.id} · ${D.status === 'resolved' ? 'resolved' : 'open'}</button>` : ''}</div>
      <div class="ad-gd">
        <div class="col" style="gap:20px">
          <section class="ad-card"><div class="ad-ch"><h2>Timeline</h2><span class="hint">gig_events · ${ev.length} entries</span></div>
            <ol class="ad-tl">${ev.map(e => `<li class="${e.who === 'Admin' ? 'adm' : ''}"><span class="ad-tlt">${dt(e.t)}</span><span><b>${e.from ? `${esc(GS[e.from][0])} → ` : ''}${esc(GS[e.to][0])}</b> <span class="tag ${e.who === 'Admin' ? 't-dark' : 't-sand'}">${esc(e.who)}</span><small>${esc(e.note)}</small></span></li>`).join('')}</ol></section>
          <section class="ad-card"><div class="ad-ch"><h2>Chat</h2><span class="hint">${(g.chat || []).length} messages · read by admins for support and disputes</span></div>${chatHtml(g)}</section>
          <div class="ad-grid2">
            <section class="ad-card"><div class="ad-ch"><h2>Calls</h2><span class="hint">Masked via Exotel</span></div>${(g.calls || []).length ? `<table class="ad-t slim"><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">Length</th></tr></thead><tbody>${g.calls.map(([t, w, d, s]) => `<tr><td>${dt(t)}</td><td>${esc(w)}</td><td>${esc(d)} ${s !== 'completed' ? tag(s, 't-warn') : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="ad-p muted">No calls.</p>'}</section>
            <section class="ad-card"><div class="ad-ch"><h2>OTP attempts</h2><span class="hint">Max 5, then an admin unlocks</span></div>${otp.length ? `<table class="ad-t slim"><thead><tr><th scope="col">When</th><th scope="col">OTP</th><th scope="col">Result</th></tr></thead><tbody>${otp.map(([t, k, ok]) => `<tr><td>${dt(t)}</td><td>${esc(k)}</td><td>${ok ? tag('Matched', 't-ok') : tag('Wrong code', 't-bad')}</td></tr>`).join('')}</tbody></table>` : `<p class="ad-p muted">${g.where === 'remote' ? 'Remote gig: no OTPs.' : 'No OTP entered yet.'}</p>`}</section>
          </div>
        </div>
        <div class="col" style="gap:20px">
          <section class="ad-card"><h2 class="ad-h2">People</h2>
            <div class="ad-person">${av(U(g.partner), 40)}<span class="col"><small>Partner</small>${userLink(g.partner)}</span></div>
            <div class="ad-person">${g.rookie ? `${av(U(g.rookie), 40)}<span class="col"><small>Rookie</small>${userLink(g.rookie)}</span>` : `<span class="av" style="background:var(--sand)">${icon('person_search')}</span><span class="col"><small>Rookie</small><span class="muted">${g.apps ? `${g.apps} applications, none picked` : 'Not assigned'}</span></span>`}</div></section>
          <section class="ad-card"><h2 class="ad-h2">Money</h2>
            ${kv('Gig amount', rs(g.amount))}${kv('Booking fee', rs(g.fee))}${kv(`Commission (${setting('commissionPct')}%)`, '−' + rs(c))}${kv('Rookie gets', rs(g.amount - c))}
            <div class="divider"></div>${kv('Transfer', esc(holdState(g)))}
            ${pays.map(p => kv(p.id, `${rs(p.amount)} ${payTag(p)}`)).join('')}
            <button class="ad-link" data-act="adGo" data-arg="a-payments|tab=tx&q=${g.id}">Open in Payments${icon('chevron_right')}</button></section>
          <section class="ad-card"><h2 class="ad-h2">Location trail</h2>${onsiteTrail ? `<div class="maps ad-map" role="img" aria-label="Rookie route to ${esc(g.area)}"><div class="road" style="top:44%"></div><div class="road v" style="left:58%"></div><div class="road" style="top:78%;transform:rotate(-8deg)"></div>
              ${[[14, 82], [24, 74], [34, 66], [44, 58], [52, 50]].map(([x, y]) => `<span class="ad-dot" style="left:${x}%;top:${y}%"></span>`).join('')}<span class="me" style="left:54%;top:46%"></span><span class="pin" style="left:60%;top:22%">${icon('home_pin', '', 'font-size:16px;vertical-align:-3px')} Gig</span></div>
              <p class="hint" style="margin:8px 0 0">${['en_route'].includes(g.status) ? 'Live: last ping 40 s ago, accuracy 12 m.' : 'Pings from On my way to start. Deleted after 30 days.'}</p>` : `<p class="ad-p muted">${g.where === 'remote' ? 'Remote gig: no location.' : 'Shared only from On my way until the gig starts.'}</p>`}</section>
        </div>
      </div>`;
  }
  ACT.adGigCancel = (id, el) => {
    const g = G(id); const P = g.pay === 'cash' ? g.fee : g.amount + g.fee;
    ask({ title: `Cancel ${g.id}?`, intro: `Admin cancel with a full refund. ${g.rookie ? `${U(g.rookie).name} is told right away and the hold is reversed. ` : ''}This can't be undone.`, ok: 'Cancel gig and refund', danger: true,
      reasons: ['Safety concern', 'Partner or Rookie unreachable', 'Duplicate or fake gig', 'Prohibited work', 'Other'],
      extra: () => `<div class="ad-prev">${kv('Refund to the Partner', rs(P))}${kv('Rookie gets', rs(0))}${g.pay === 'cash' ? '<p class="hint" style="margin:6px 0 0">Cash gig: only the booking fee was paid online.</p>' : ''}</div>`,
      onOk: f => {
        const before = g.status; g.status = 'cancelled'; evs(g).push({ t: now(), from: before, to: 'cancelled', who: 'Admin', note: `${me().name}: ${f.reason}. Full refund ${rs(P)}` });
        const p = ADMIN.payments.find(x => x.gig === g.id && ['captured', 'partially_refunded'].includes(x.status));
        if (p) { const amt = p.amount - p.refunded; p.refunded = p.amount; p.status = 'refunded'; ADMIN.refunds.unshift({ id: 'rfnd_0' + (92 + ADMIN.refunds.length), pay: p.id, gig: g.id, amount: amt, reason: `Admin cancel: ${f.reason}`, status: 'processed', by: me().name, at: now() }); }
        audit('gig.cancel', 'gigs', `${g.id} · ${g.title}`, before, 'cancelled', `${f.reason}: ${f.note.trim()}`);
        toast(`${g.id} cancelled. ${rs(P)} refund started.`, 'cancel');
      } }, el);
  };
  MODALS.reassign = M => {
    const g = G(M.gig); const f = AD.mf;
    const ok = ADMIN.users.filter(u => isRookie(u) && u.status === 'active' && u.kyc === 'verified' && u.id !== g.rookie && userCats(u).includes(g.cat) && (g.where === 'remote' || u.bgs === 'clear'));
    const miss = !f.rookie ? 'Pick a Rookie' : !f.reason ? 'Choose a reason' : f.note.trim().length < 10 ? 'Add a note of at least 10 characters' : '';
    return { title: `Reassign ${g.id}`, ok: { label: 'Reassign', act: 'adReassignOk', why: miss },
      body: `<p class="ad-p">Currently <b>${esc(U(g.rookie).name)}</b>. Eligible: verified, active, approved for ${esc(cat(g.cat).name)}${g.where === 'onsite' ? ', court check clear' : ''}.</p>
        ${ok.length ? `<fieldset class="ad-fs"><legend>New Rookie</legend>${ok.map(u => { const r = rRating(u); return `<label class="ad-radio ${f.rookie === u.id ? 'on' : ''}"><input type="radio" name="ad-rk" id="ad-rk-${u.id}" value="${u.id}" data-model="ui.adm.mf.rookie" ${f.rookie === u.id ? 'checked' : ''}>${av(u, 34)}<span class="col"><b>${esc(u.name)}</b><small>${esc(u.area)}${r ? ` · ★ ${r[0].toFixed(1)} (${r[1]})` : ''}</small></span></label>`; }).join('')}</fieldset>`
          : `<div class="notice ad-n-warn">${icon('person_off')}<span>No other eligible Rookie for this category right now.</span></div>`}
        <div class="field"><label for="ad-m-reason">Reason</label><select class="input ad-in" id="ad-m-reason" data-model="ui.adm.mf.reason"><option value="">Choose a reason</option>${['Rookie unwell or unreachable', 'Rookie asked to be replaced', 'Safety concern', 'Vehicle breakdown or accident', 'Other'].map(r => `<option ${f.reason === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
        <div class="field"><label for="ad-m-note">Note for the audit log</label><textarea class="input" id="ad-m-note" rows="2" data-model="ui.adm.mf.note">${esc(f.note)}</textarea><span class="hint">${f.note.trim().length < 10 ? `${10 - f.note.trim().length} more characters` : 'Saved with your name'}</span></div>` };
  };
  ACT.adReassign = (id, el) => openModal('reassign', { gig: id }, el);
  ACT.adReassignOk = () => {
    const g = G(AD.modal.gig); const f = AD.mf; const from = U(g.rookie).name, to = U(f.rookie).name; const before = g.status;
    g.chat = (g.chat || []).map(m => m[0] === 'r' && !m[4] ? [m[0], m[1], m[2], m[3] || '', from] : m); g.calls = (g.calls || []).map(c => [c[0], c[1].replace('Rookie', from), c[2], c[3]]);
    g.rookie = f.rookie; g.status = 'accepted'; evs(g).push({ t: now(), from: before, to: 'accepted', who: 'Admin', note: `${me().name} reassigned ${from} → ${to}: ${f.reason}` });
    audit('gig.reassign', 'gigs', `${g.id} · ${g.title}`, from, to, `${f.reason}: ${f.note.trim()}`); AD.modal = null;
    toast(`${g.id} reassigned to ${to}`, 'swap_horiz');
  };

  /* =========================================================
     A9–A10 — Disputes and decision
     ========================================================= */
  const DS = { open: ['Open', 't-bad'], under_review: ['Under review', 't-warn'], resolved: ['Resolved', 't-ok'] };
  const RES = { pay_full: 'Paid the Rookie in full', pay_part: 'Split', refund_full: 'Refunded the Partner in full' };
  const dGig = d => G(d.gig) || { id: d.gig, title: d.gigTitle, amount: d.amount, fee: 49, pay: 'online', partner: null, rookie: null };
  function dMoney(d) {
    const g = dGig(d); const A = g.amount, F = g.fee; const S = AD.d; const x = Number(S.split);
    let err = '';
    if (S.choice === 'part') {
      if (S.split === '' || S.split == null) err = 'Enter what the Rookie gets';
      else if (!Number.isInteger(x)) err = 'Whole rupees only';
      else if (x < 1) err = 'At least ₹1. To pay nothing, choose Refund the Partner in full.';
      else if (x >= A) err = `Less than the gig amount (${rs(A)}). To pay all of it, choose Pay the Rookie in full.`;
    }
    const share = S.choice === 'full' ? A : S.choice === 'part' && !err ? x : 0;
    const rookieGets = share - comm(share); const refund = S.choice === 'refund' ? A + F : S.choice === 'part' && !err ? A - x : 0;
    const recover = g.released && S.choice !== 'full' && !err ? (A - comm(A)) - rookieGets : 0;
    return { g, A, F, err, share, rookieGets, refund, recover, keeps: S.choice === 'refund' ? 0 : F + comm(share) };
  }
  function dDecision(d) {
    const S = AD.d; const m = dMoney(d); const g = m.g;
    const noteMiss = S.note.trim().length < 20; const why = !S.choice ? 'Choose an outcome' : m.err || (noteMiss ? `Add a note of at least 20 characters (${S.note.trim().length}/20)` : '');
    const opt = (k, ic, h, s) => `<button class="radio-card ${S.choice === k ? 'on' : ''}" data-act="adSet" data-arg="d.choice=${k}" aria-pressed="${S.choice === k}"><span class="radio"></span><span class="col">${icon(ic, '', 'font-size:20px')}<b>${h}</b><small class="body">${s}</small></span></button>`;
    return `<section class="ad-card ad-decide" aria-labelledby="ad-dec-h"><h2 class="ad-h2" id="ad-dec-h">Decision</h2>
      <p class="hint" style="margin:-4px 0 12px">Gig ${rs(m.A)} + booking fee ${rs(m.F)} · commission ${setting('commissionPct')}%</p>
      <div class="col" style="gap:8px" role="group" aria-label="Outcome">
        ${opt('full', 'payments', 'Pay the Rookie in full', `Release ${rs(m.A - comm(m.A))} to the Rookie`)}
        ${opt('part', 'call_split', 'Split', 'Part to the Rookie, the rest refunded to the Partner')}
        ${opt('refund', 'undo', 'Refund the Partner in full', `${rs(m.A + m.F)} back, booking fee included`)}</div>
      ${S.choice === 'part' ? `<div class="field" style="margin-top:12px"><label for="ad-d-split">Rookie gets (₹, before commission)</label><div class="money-in"><span>₹</span><input class="input ad-in" id="ad-d-split" inputmode="numeric" data-after="adNum" style="padding-left:30px" value="${esc(S.split)}" data-model="ui.adm.d.split" data-num aria-invalid="${!!m.err}" aria-describedby="ad-d-split-h"></div>
        <span id="ad-d-split-h">${m.err ? `<span class="err">${icon('error')}${esc(m.err)}</span>` : `<span class="hint">Between ₹1 and ${rs(m.A - 1)}. Partner gets ${rs(m.A - Number(S.split))} back.</span>`}</span></div>` : ''}
      ${S.choice ? `<div class="ad-prev">${kv('Rookie gets', rs(m.rookieGets))}${kv('Partner refund', rs(m.refund))}${kv('Platform keeps', rs(m.keeps))}
        ${m.recover > 0 ? `<div class="notice ad-n-warn" style="margin-top:8px">${icon('account_balance_wallet')}<span>Money was already released. The platform pays the refund now and recovers ${rs(m.recover)} from ${esc(g.rookie ? U(g.rookie).name : 'the Rookie')}’s wallet (<code>dispute_recovery</code>).</span></div>` : ''}
        ${g.pay === 'cash' ? `<div class="notice ad-n-info" style="margin-top:8px">${icon('payments')}<span>Cash gig: nothing is held. A shortfall is collected with a payment link to the Partner; a refund covers the booking fee and reverses the cash commission in the wallet.</span></div>` : ''}</div>` : ''}
      <div class="field" style="margin-top:12px"><label for="ad-d-note">Note to both users</label><textarea class="input" id="ad-d-note" rows="4" maxlength="1000" data-model="ui.adm.d.note" placeholder="What you looked at and why you decided this way" aria-describedby="ad-d-note-h">${esc(S.note)}</textarea>
        <span class="row" style="justify-content:space-between" id="ad-d-note-h"><span class="hint">Both users see this. It's also saved in the audit log.</span><span class="hint">${S.note.trim().length}/20 min</span></span></div>
      <button class="btn" data-act="adDecide" data-arg="${d.id}" ${dis(why)}>${icon('gavel')}Record decision</button>
    </section>`;
  }
  function evTile(who, ic, cap) {
    return `<figure class="ad-ev ${who}"><div class="ad-evimg">${icon(ic)}</div><figcaption><b>${who === 'p' ? 'Partner' : 'Rookie'}</b> · ${esc(cap)}</figcaption></figure>`;
  }
  function disputeDetail(d) {
    const g = dGig(d); const n = now(); const by = decideBy(d); const late = by < n;
    const raiser = g.partner ? (d.by === 'partner' ? U(g.partner) : U(g.rookie)) : null;
    return `<div class="row" style="gap:8px;margin:-6px 0 18px;flex-wrap:wrap">${tag(DS[d.status][0], DS[d.status][1])}${tag(d.reason, 't-sand')}${d.status !== 'resolved' ? tag(late ? `Decision overdue by ${dur(n - by)}` : `Decide within ${dur(by - n)}`, late ? 't-bad' : 't-warn', 'timer') : ''}
        ${G(d.gig) ? `<button class="ad-link" data-act="adOpen" data-arg="gig:${d.gig}">${icon('work')}Gig ${d.gig}</button>` : ''}${d.reviewer ? `<span class="hint">Reviewer: ${esc(adminBy(d.reviewer).name)}</span>` : ''}</div>
      <div class="ad-gd">
        <div class="col" style="gap:20px">
          <section class="ad-card"><div class="ad-ch"><h2>Claim and response</h2><span class="hint">Raised ${dt(d.created)}</span></div>
            <div class="ad-claim p"><small>${raiser ? esc(raiser.name) + ' · ' : ''}${d.by === 'partner' ? 'Partner' : 'Rookie'} (raised it)</small><p>${esc(d.claim)}</p></div>
            ${d.reply ? `<div class="ad-claim r"><small>${d.by === 'partner' ? 'Rookie' : 'Partner'}'s response</small><p>${esc(d.reply)}</p></div>` : ''}</section>
          ${d.evidence ? `<section class="ad-card"><div class="ad-ch"><h2>Evidence</h2><span class="hint">${d.evidence.length} files · dispute-evidence bucket</span></div><div class="ad-evs">${d.evidence.map(e => evTile(...e)).join('')}</div></section>` : ''}
          ${G(d.gig) ? `<section class="ad-card"><div class="ad-ch"><h2>Gig timeline</h2></div><ol class="ad-tl">${evs(g).map(e => `<li class="${e.who === 'Admin' ? 'adm' : ''}"><span class="ad-tlt">${dt(e.t)}</span><span><b>${esc(GS[e.to][0])}</b> <span class="tag t-sand">${esc(e.who)}</span><small>${esc(e.note)}</small></span></li>`).join('')}</ol></section>
          <section class="ad-card"><div class="ad-ch"><h2>Chat</h2></div>${chatHtml(g)}</section>` : ''}
        </div>
        <div class="col" style="gap:20px">
          ${d.status === 'resolved' ? `<section class="ad-card"><h2 class="ad-h2">Decision</h2>${kv('Outcome', esc(RES[d.resolution]))}${kv('Rookie gets', rs(d.payout - (d.resolution === 'refund_full' ? 0 : comm(d.payout))))}${kv('Partner refund', rs(d.refund))}${kv('Decided by', esc(adminBy(d.decidedBy) ? adminBy(d.decidedBy).name : d.decidedBy))}${kv('When', dt(d.decidedAt))}<div class="ad-claim"><small>Note to both users</small><p>${esc(d.note)}</p></div></section>`
            : `${d.status === 'open' ? `<button class="btn sec" data-act="adDReview" data-arg="${d.id}">${icon('person_raised_hand')}Take for review</button>` : ''}${dDecision(d)}`}
          ${G(d.gig) ? `<section class="ad-card"><h2 class="ad-h2">Parties</h2><div class="ad-person">${av(U(g.partner), 36)}<span class="col"><small>Partner</small>${userLink(g.partner)}</span></div><div class="ad-person">${av(U(g.rookie), 36)}<span class="col"><small>Rookie</small>${userLink(g.rookie)}</span></div>${kv('Money', esc(holdState(g)))}</section>` : ''}
        </div>
      </div>`;
  }
  screen('a-disputes', {
    title: 'Disputes', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A9–A10',
    render() {
      const F = AD.d; const n = now();
      const d0 = F.sel && ADMIN.disputes.find(d => d.id === F.sel);
      if (d0) return { body: shell('a-disputes', { title: `${d0.id} · ${dGig(d0).title}`, sub: `Dispute decision · money is frozen until you decide`, actions: `<button class="btn sm sec" data-act="adSet" data-arg="d.sel=">${icon('arrow_back')}All disputes</button>` }, disputeDetail(d0)) };
      const list = ADMIN.disputes.filter(d => F.view === 'open' ? d.status !== 'resolved' : d.status === 'resolved').sort((a, b) => a.created - b.created);
      const openN = ADMIN.disputes.filter(d => d.status !== 'resolved').length;
      return {
        body: shell('a-disputes', { title: 'Disputes', sub: 'Oldest first. Decide within 48 hours of the dispute being raised.',
          actions: `<div class="seg" role="group" aria-label="Disputes view" style="width:280px"><button aria-pressed="${F.view === 'open'}" data-act="adSet" data-arg="d.view=open">Open (${openN})</button><button aria-pressed="${F.view === 'resolved'}" data-act="adSet" data-arg="d.view=resolved">Resolved (${ADMIN.disputes.length - openN})</button></div>` },
          `<section class="ad-card flush">${list.length ? `<table class="ad-t"><thead><tr><th scope="col">Dispute</th><th scope="col">Raised by</th><th scope="col">Reason</th><th scope="col">Age</th><th scope="col">${F.view === 'open' ? 'Decide by' : 'Outcome'}</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead><tbody>
            ${list.map(d => { const g = dGig(d); const by = decideBy(d); const late = by < n; const who = g.partner ? (d.by === 'partner' ? U(g.partner) : U(g.rookie)) : null;
              return `<tr><th scope="row"><button class="ad-rowbtn" data-act="adOpen" data-arg="dispute:${d.id}"><b>${d.id} · ${esc(g.title)}</b><small>${esc(d.gig)}${g.pay === 'cash' ? ' · Cash' : ''}${g.released ? ' · already released' : ''}</small></button></th>
                <td>${who ? esc(who.name) : '—'} <span class="muted">(${d.by === 'partner' ? 'Partner' : 'Rookie'})</span></td><td>${esc(d.reason)}</td><td>${dur(n - d.created)}</td>
                <td>${F.view === 'open' ? tag(late ? `Overdue ${dur(n - by)}` : `${dur(by - n)} left`, late ? 't-bad' : 't-warn', 'timer') : esc(RES[d.resolution])}</td><td class="num">${rs(g.amount)}</td><td>${tag(DS[d.status][0], DS[d.status][1])}</td></tr>`; }).join('')}</tbody></table>`
            : empty('handshake', F.view === 'open' ? 'No open disputes' : 'Nothing resolved yet', F.view === 'open' ? 'Every dispute has a decision.' : 'Decisions appear here.')}</section>`)
      };
    },
    spec: {
      lead: 'A9–A10. Disputes queue by age, and the decision view: claim, response, evidence, gig timeline and chat on the left; pay in full, split or refund on the right, with a required note.',
      data: ['Queue: <code>disputes</code> (status open / under_review) ordered by created_at', 'Evidence: <code>dispute_evidence</code> from the <code>dispute-evidence</code> bucket', 'Timeline and chat: <code>gig_events</code>, <code>messages</code>', 'Decision: <code>disputes.resolution</code>, <code>payout_paise</code>, <code>refund_paise</code>, <code>decision_note</code>, <code>decided_by</code>'],
      behaviour: ['Open / Resolved switches lists; click a row → decision view', 'Take for review → status under_review with you as reviewer (audit)', 'Pick an outcome → live preview of what the Rookie gets, the Partner refund and what the platform keeps', 'Split → enter the Rookie’s share in ₹; the refund is the rest of the gig amount', 'Record decision → confirm → resolved; the gig becomes completed (pay full / split) or cancelled (refund) with an Admin event, a refund row, and a wallet recovery if money was already released; audit entry'],
      fixture: ['4 open disputes (a frozen online gig, a late remote gig, a cash mismatch, one raised after release) and 1 resolved', 'Money only moves in the fixtures'],
      validation: ['An outcome is required', 'Split: whole rupees, at least ₹1 and less than the gig amount', 'Note to both users: at least 20 characters'],
      edge: ['Booking fee is refunded only on a full refund (gig rules §5)', 'Commission is taken on what the Rookie gets (floor)', 'Already released → refund is paid by the platform and recovered from the Rookie wallet (<code>dispute_recovery</code>)', 'Cash gig → nothing held; settled by payment link or wallet entry', 'Past the 48 h decision target → red “overdue” tag']
    }
  });
  ACT.adDReview = id => { const d = ADMIN.disputes.find(x => x.id === id); d.status = 'under_review'; d.reviewer = AD.who; audit('dispute.review', 'disputes', `${d.id} · ${d.gig}`, 'open', 'under_review', 'Taken for review'); toast(`You are reviewing ${d.id}`, 'person_raised_hand'); };
  ACT.adDecide = (id, el) => {
    const d = ADMIN.disputes.find(x => x.id === id); const m = dMoney(d); const S = AD.d;
    openModal('confirm', { title: `Record decision on ${d.id}?`, ok: 'Record decision', body: () => `<p class="ad-p">Money moves right away and both users are told. This can't be undone.</p>
      <div class="ad-prev">${kv('Outcome', S.choice === 'full' ? 'Pay the Rookie in full' : S.choice === 'part' ? `Split: ${rs(m.share)} to the Rookie` : 'Refund the Partner in full')}${kv('Rookie gets', rs(m.rookieGets))}${kv('Partner refund', rs(m.refund))}${m.recover ? kv('Recovered from wallet', rs(m.recover)) : ''}</div>
      <div class="ad-claim"><small>Note to both users</small><p>${esc(S.note.trim())}</p></div>`,
      onOk: () => {
        const g = m.g; const res = S.choice === 'full' ? 'pay_full' : S.choice === 'part' ? 'pay_part' : 'refund_full';
        Object.assign(d, { status: 'resolved', resolution: res, payout: m.share, refund: m.refund, decidedBy: AD.who, decidedAt: now(), note: S.note.trim() });
        if (G(d.gig)) {
          const to = res === 'refund_full' ? 'cancelled' : 'completed'; g.outcome = { pay_full: 'paid_full', pay_part: 'paid_part', refund_full: 'refunded_full' }[res];
          evs(g).push({ t: now(), from: 'disputed', to, who: 'Admin', note: `${me().name}: ${RES[res]}. Rookie ${rs(m.rookieGets)}, Partner refund ${rs(m.refund)}` }); g.status = to;
          if (m.refund > 0 && g.pay === 'online') { const p = ADMIN.payments.find(x => x.gig === g.id && x.status !== 'failed'); if (p) { p.refunded = Math.min(p.amount, p.refunded + m.refund); p.status = p.refunded >= p.amount ? 'refunded' : 'partially_refunded'; ADMIN.refunds.unshift({ id: 'rfnd_0' + (92 + ADMIN.refunds.length), pay: p.id, gig: g.id, amount: m.refund, reason: `Dispute ${d.id}: ${RES[res]}`, status: 'processed', by: me().name, at: now() }); } }
          if (m.recover > 0 && g.rookie) (ADMIN.wallets[g.rookie] = ADMIN.wallets[g.rookie] || []).push(['dispute_recovery', -m.recover, now(), g.id, `Recovered after dispute ${d.id}`, me().name]);
        }
        audit('dispute.resolve', 'disputes', `${d.id} · ${d.gig}`, 'open', res, S.note.trim());
        S.choice = ''; S.split = ''; S.note = '';
        toast(`${d.id} resolved. ${counts().disputes} disputes left.`, 'gavel');
      } }, el);
  };

  /* =========================================================
     A11 — Payments, refunds, transfers on hold, failed payouts
     ========================================================= */
  const PS = { captured: ['Captured', 't-ok'], failed: ['Failed', 't-bad'], refunded: ['Refunded', 't-sand'], partially_refunded: ['Part refunded', 't-warn'], created: ['Created', 't-sand'] };
  const payTag = p => tag(PS[p.status][0], PS[p.status][1]);
  const PURP = { gig: 'Gig', booking_fee: 'Booking fee (cash gig)', materials: 'Materials', quote_balance: 'Quote balance', extra_hours: 'Extra hours', wallet_topup: 'Wallet top-up' };
  function payTable(list, compact) {
    return `<table class="ad-t ${compact ? 'slim' : ''}"><thead><tr><th scope="col">Payment</th><th scope="col">Gig</th>${compact ? '' : '<th scope="col">Partner</th>'}<th scope="col">Purpose</th><th scope="col">Method</th><th scope="col">Amount</th><th scope="col">Refunded</th><th scope="col">Status</th><th scope="col">Time (IST)</th>${compact ? '' : '<th scope="col"><span class="sr">Actions</span></th>'}</tr></thead><tbody>
      ${list.map(p => { const left = p.amount - p.refunded; const can = ['captured', 'partially_refunded'].includes(p.status) && left > 0;
        return `<tr><th scope="row"><span class="ad-mono">${esc(p.id)}</span>${p.err ? `<small class="err" style="display:block">${esc(p.err)}</small>` : ''}</th><td>${gigLink(p.gig)}</td>${compact ? '' : `<td>${userLink(p.payer)}</td>`}<td>${esc(PURP[p.purpose])}</td><td>${esc(p.method)}</td>
          <td class="num">${rs(p.amount)}</td><td class="num">${p.refunded ? rs(p.refunded) : '—'}</td><td>${payTag(p)}</td><td>${dt(p.at)}</td>
          ${compact ? '' : `<td>${can ? `<button class="btn sm sec" data-act="adRefund" data-arg="${p.id}">${icon('undo')}Refund</button>` : ''}</td>`}</tr>`; }).join('')}</tbody></table>`;
  }
  const holds = () => ADMIN.gigs.filter(g => g.rookie && g.pay === 'online' && !g.released && (LIVE.includes(g.status) || g.status === 'disputed'));
  screen('a-payments', {
    title: 'Payments', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A11',
    render() {
      const F = AD.p; const c = counts(); const fr = ADMIN.refunds.filter(r => r.status === 'failed').length; const fp = ADMIN.payouts.filter(p => p.status === 'failed').length;
      const tabs = [['tx', 'Transactions', ADMIN.payments.length], ['refunds', 'Refunds', fr ? `${fr} failed` : ADMIN.refunds.length], ['holds', 'Transfers on hold', holds().length], ['payouts', 'Failed payouts', fp]];
      let body = '';
      if (F.tab === 'tx') {
        const list = ADMIN.payments.filter(p => (F.status === 'all' || p.status === F.status) && has(F.q, p.id, p.gig, U(p.payer).name, p.method));
        const cap = ADMIN.payments.filter(p => p.status !== 'failed').reduce((s, p) => s + p.amount - p.refunded, 0);
        body = `<div class="ad-filters">${searchBox('ad-p-q', 'ui.adm.p.q', F.q, 'Search payment ID, gig ID or Partner')}${sel('ad-p-st', 'Status', 'ui.adm.p.status', F.status, [['all', 'Any status'], ...Object.keys(PS).filter(k => k !== 'created').map(k => [k, PS[k][0]])])}
            ${F.q || F.status !== 'all' ? `<button class="btn sm sec" data-act="adSet" data-arg="p.q=&p.status=all">Clear</button>` : ''}<span class="hint" style="margin-left:auto">Net captured in this list: <b class="money" style="color:var(--ink)">${rs(cap)}</b></span></div>
          <section class="ad-card flush">${list.length ? payTable(list) : empty('search_off', 'No payments match', 'Try another status or search.', `<button class="btn sm sec" data-act="adSet" data-arg="p.q=&p.status=all">Clear filters</button>`)}</section>`;
      } else if (F.tab === 'refunds') {
        body = `<section class="ad-card flush"><table class="ad-t"><thead><tr><th scope="col">Refund</th><th scope="col">Payment</th><th scope="col">Gig</th><th scope="col">Amount</th><th scope="col">Reason</th><th scope="col">By</th><th scope="col">Status</th><th scope="col">Time (IST)</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
          ${ADMIN.refunds.map(r => `<tr><th scope="row"><span class="ad-mono">${esc(r.id)}</span></th><td class="ad-mono">${esc(r.pay)}</td><td>${gigLink(r.gig)}</td><td class="num">${rs(r.amount)}</td><td>${esc(r.reason)}${r.err ? `<small class="err" style="display:block">${esc(r.err)}</small>` : ''}</td><td>${esc(r.by)}</td>
            <td>${r.status === 'processed' ? tag('Processed', 't-ok') : r.status === 'processing' ? tag('Processing', 't-warn', 'hourglass_top') : tag('Failed', 't-bad')}</td><td>${dt(r.at)}</td>
            <td>${r.status === 'failed' ? `<button class="btn sm sec" data-act="adRefundRetry" data-arg="${r.id}">${icon('refresh')}Retry</button>` : ''}</td></tr>`).join('')}</tbody></table></section>
          <p class="hint">Razorpay usually credits refunds in 5–7 working days. A failed refund to a closed UPI handle retries to the original card or bank when the Partner adds one.</p>`;
      } else if (F.tab === 'holds') {
        const h = holds();
        body = `<section class="ad-card flush">${h.length ? `<table class="ad-t"><thead><tr><th scope="col">Gig</th><th scope="col">Rookie</th><th scope="col">Transfer</th><th scope="col">Commission</th><th scope="col">Gig status</th><th scope="col">Releases when</th></tr></thead><tbody>
          ${h.map(g => `<tr><th scope="row"><button class="ad-rowbtn" data-act="adOpen" data-arg="gig:${g.id}"><b>${esc(g.title)}</b><small>${g.id}</small></button></th><td>${userLink(g.rookie)}</td><td class="num">${rs(g.amount - comm(g.amount))}</td><td class="num">${rs(comm(g.amount))}</td><td>${gtag(g.status)}</td>
            <td>${g.status === 'disputed' ? tag('Frozen until the dispute is decided', 't-bad') : g.status === 'submitted' ? 'Approval or auto-approve' : 'Gig completes'}</td></tr>`).join('')}</tbody></table>` : empty('lock_open', 'Nothing on hold', 'No Route transfers are waiting.')}</section>
          <p class="hint">Route transfers are created on hold when a Rookie is assigned and released on completion. Total on hold: <b>${rs(h.reduce((s, g) => s + g.amount - comm(g.amount), 0))}</b>.</p>`;
      } else {
        const list = ADMIN.payouts;
        body = `<section class="ad-card flush">${list.length ? `<table class="ad-t"><thead><tr><th scope="col">Payout</th><th scope="col">Rookie</th><th scope="col">Amount</th><th scope="col">Gigs</th><th scope="col">Why it failed</th><th scope="col">Failed at</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
          ${list.map(p => `<tr><th scope="row"><span class="ad-mono">${esc(p.id)}</span></th><td>${userLink(p.user)}</td><td class="num">${rs(p.amount)}</td><td>${p.gigs}</td><td>${esc(p.reason)}</td><td>${dt(p.at)}</td>
            <td>${{ failed: tag('Failed', 't-bad'), retrying: tag('Retrying', 't-warn', 'hourglass_top'), paid: tag(`Paid · UTR ${p.utr || ''}`, 't-ok'), notified: tag('Rookie asked to update bank', 't-warn') }[p.status]}</td>
            <td class="ad-cellacts">${p.status === 'failed' || p.status === 'notified' ? `${p.kind === 'bank' && p.status === 'failed' ? `<button class="btn sm sec" data-act="adPayoutNotify" data-arg="${p.id}">${icon('notifications')}Ask to update bank</button>` : ''}
              <button class="btn sm" data-act="adPayoutRetry" data-arg="${p.id}" ${dis(p.kind === 'bank' && p.status === 'failed' ? 'The bank details are wrong. Ask the Rookie to update them first.' : '')}>${icon('refresh')}Retry payout</button>` : ''}</td></tr>`).join('')}</tbody></table>` : empty('task_alt', 'No failed payouts', 'Every settlement reached the Rookie’s bank.')}</section>`;
      }
      return {
        body: shell('a-payments', { title: 'Payments', sub: 'Razorpay Checkout and Route · test mode · times in IST' },
          `<div class="ad-tabs" role="tablist" aria-label="Payments sections">${tabs.map(([k, l, n]) => `<button role="tab" aria-selected="${F.tab === k}" data-act="adSet" data-arg="p.tab=${k}">${l} <span class="ad-cnt">${n}</span></button>`).join('')}</div>${body}`)
      };
    },
    spec: {
      lead: 'A11. Every payment, refund, Route transfer on hold and failed payout, with refunds (limited by role) and payout retries.',
      data: ['Transactions: <code>payments</code> (purpose, method, amount_paise, status, razorpay_payment_id)', 'Refunds: <code>refunds</code> (razorpay_refund_id, status, created_by)', 'On hold: <code>transfers</code> where status = on_hold', 'Failed payouts: <code>transfers</code> / settlements with status failed, from <code>transfer.failed</code> webhooks'],
      behaviour: ['Tabs switch sections; search and status filter transactions', 'Refund → amount (defaults to what’s left), reason and note → refund row “Processing”, then “Processed”; the payment becomes Part refunded or Refunded; audit entry', 'Retry (failed refund) → Processing → Processed', 'Retry payout → Retrying → Paid with a UTR; audit entry', 'Ask to update bank → push to the Rookie; then Retry is allowed'],
      fixture: ['18 payments, 3 refunds (1 failed), 3 failed payouts; Razorpay is simulated with a short delay'],
      validation: ['Refund: whole rupees, ₹1 up to the amount not yet refunded', 'Support agents can refund up to the [₹2,000] limit (Settings); above that Finance or a super admin must do it', 'Reason + note of 10+ characters'],
      edge: ['Failed payment rows show the error and can’t be refunded', 'Retry payout is blocked while bank details are wrong', 'Refunding a live gig doesn’t cancel it (use Cancel in Gigs)', 'Webhooks are idempotent: a duplicate refund.processed event changes nothing', 'Fully refunded payments lose the Refund button']
    }
  });
  MODALS.refund = M => {
    const p = ADMIN.payments.find(x => x.id === M.pay); const g = G(p.gig); const f = AD.mf; const left = p.amount - p.refunded; const a = Number(f.amount); const m = me(); const cap = ADMIN.local.supportRefundCap.value;
    let err = '';
    if (f.amount === '' || f.amount == null) err = 'Enter an amount';
    else if (!Number.isInteger(a)) err = 'Whole rupees only';
    else if (a < 1) err = 'At least ₹1';
    else if (a > left) err = `At most ${rs(left)} (not yet refunded)`;
    else if (m.role === 'support' && a > cap) err = `Support agents can refund up to ${rs(cap)}. Ask Finance or a super admin.`;
    const why = err || (!f.reason ? 'Choose a reason' : f.note.trim().length < 10 ? 'Add a note of at least 10 characters' : '');
    return { title: `Refund ${p.id}`, ok: { label: f.amount && !err ? `Refund ${rs(a)}` : 'Refund', act: 'adRefundOk', why, danger: false },
      body: `<div class="ad-prev">${kv('Gig', g ? `${esc(g.title)} · ${g.id}` : esc(p.gig))}${kv('Captured', rs(p.amount))}${kv('Already refunded', rs(p.refunded))}${kv('Can refund', rs(left))}</div>
        ${g && LIVE.includes(g.status) ? `<div class="notice ad-n-warn" style="margin-top:10px">${icon('warning')}<span>This gig is still live. A refund doesn't cancel it or the Rookie's hold. To stop the gig, cancel it in Gigs.</span></div>` : ''}
        <div class="field" style="margin-top:12px"><label for="ad-m-amt">Amount (₹)</label><div class="money-in"><span>₹</span><input class="input ad-in" id="ad-m-amt" inputmode="numeric" data-after="adNum" style="padding-left:30px" value="${esc(f.amount)}" data-model="ui.adm.mf.amount" data-num aria-invalid="${!!err && f.amount !== ''}" aria-describedby="ad-m-amt-h"></div>
          <span id="ad-m-amt-h">${err && f.amount !== '' ? `<span class="err">${icon('error')}${esc(err)}</span>` : `<span class="hint">${m.role === 'support' ? `Your limit: ${rs(cap)} per refund` : `${esc(ADMIN.roles[m.role])}: no per-refund limit`}</span>`}</span></div>
        <div class="field"><label for="ad-m-reason">Reason</label><select class="input ad-in" id="ad-m-reason" data-model="ui.adm.mf.reason"><option value="">Choose a reason</option>${['Goodwill', 'Charged twice', 'Gig cancelled outside the app', 'Service not delivered', 'Other'].map(r => `<option ${f.reason === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
        <div class="field"><label for="ad-m-note">Note for the audit log</label><textarea class="input" id="ad-m-note" rows="2" data-model="ui.adm.mf.note">${esc(f.note)}</textarea><span class="hint">${f.note.trim().length < 10 ? `${10 - f.note.trim().length} more characters` : 'Saved with your name'}</span></div>` };
  };
  ACT.adRefund = (id, el) => { const p = ADMIN.payments.find(x => x.id === id); openModal('refund', { pay: id, mf: { amount: p.amount - p.refunded } }, el); };
  let rseq = 93;
  ACT.adRefundOk = () => {
    const p = ADMIN.payments.find(x => x.id === AD.modal.pay); const f = AD.mf; const a = Number(f.amount);
    p.refunded += a; p.status = p.refunded >= p.amount ? 'refunded' : 'partially_refunded';
    const r = { id: 'rfnd_0' + rseq++, pay: p.id, gig: p.gig, amount: a, reason: `${f.reason}: ${f.note.trim()}`, status: 'processing', by: me().name, at: now() };
    ADMIN.refunds.unshift(r); audit('refund.create', 'refunds', `${r.id} · ${p.gig}`, rs(p.refunded - a), rs(p.refunded), `${f.reason}: ${f.note.trim()}`); AD.modal = null;
    toast(`Refund of ${rs(a)} started`, 'undo');
    setTimeout(() => { r.status = 'processed'; render(false); }, 1500);
  };
  ACT.adRefundRetry = id => {
    const r = ADMIN.refunds.find(x => x.id === id); r.status = 'processing'; r.err = ''; audit('refund.retry', 'refunds', `${r.id} · ${r.gig}`, 'failed', 'processing', 'Retried to the original payment method');
    toast(`Retrying ${r.id}`, 'refresh'); setTimeout(() => { r.status = 'processed'; render(false); toast(`${r.id}: ${rs(r.amount)} refunded`, 'check_circle'); }, 1200);
  };
  ACT.adPayoutNotify = id => { const p = ADMIN.payouts.find(x => x.id === id); p.status = 'notified'; audit('payout.notify', 'payout_accounts', `${p.user} · ${U(p.user).name}`, 'failed', 'notified', p.reason); toast(`${U(p.user).name} asked to update their bank details`, 'notifications'); };
  ACT.adPayoutRetry = id => {
    const p = ADMIN.payouts.find(x => x.id === id); p.status = 'retrying'; render(false);
    setTimeout(() => { p.status = 'paid'; p.utr = 'UTIBN' + (52618304 + ADMIN.audit.length); audit('payout.retry', 'transfers', `${p.id} · ${U(p.user).name}`, 'failed', 'paid', `UTR ${p.utr}`); render(false); toast(`${rs(p.amount)} paid to ${U(p.user).name}`, 'account_balance'); }, 1400);
  };

  /* =========================================================
     A12 — Wallets (manual adjustment needs a second admin)
     ========================================================= */
  const LT = { cash_commission: 'Cash commission', topup: 'Top-up', dispute_recovery: 'Dispute recovery', adjustment: 'Adjustment', payout_offset: 'Payout offset' };
  const signed = a => `<span class="num ${a < 0 ? 'ad-neg' : a > 0 ? 'ad-pos' : ''}">${a < 0 ? '−' : a > 0 ? '+' : ''}${rs(Math.abs(a))}</span>`;
  screen('a-wallets', {
    title: 'Wallets', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A12',
    render() {
      const F = AD.w; const lim = setting('walletLimit'); const other = ADMIN.admins.find(a => a.id === (AD.who === 'meera' ? 'ravi' : 'meera'));
      const rks = ADMIN.users.filter(u => isRookie(u) && ADMIN.wallets[u.id]);
      const list = rks.filter(u => (!F.neg || balance(u.id) < 0) && has(F.q, u.name, u.id, u.phone));
      const cur = U(F.sel) && ADMIN.wallets[F.sel] ? U(F.sel) : list[0];
      const pend = ADMIN.adjust.filter(a => a.status === 'pending');
      const led = cur ? walletOf(cur.id).slice().reverse() : []; const bal = cur ? balance(cur.id) : 0;
      return {
        body: shell('a-wallets', { title: 'Wallets', sub: `Rookie wallets collect commission on cash gigs. Limit: −${rs(lim)} <span class="tag t-warn">Not decided yet</span>`,
          actions: `<button class="btn sm sec" data-act="adSwitchAdmin">${icon('switch_account')}${AD.who === 'meera' ? 'Switch to second admin (Ravi S.)' : 'Switch back to Meera K.'}</button>` },
          `<section class="ad-card ${pend.length ? 'ad-pend' : ''}" aria-labelledby="ad-pa-h" style="margin-bottom:20px"><div class="ad-ch"><h2 id="ad-pa-h">${icon('how_to_reg', '', 'vertical-align:-4px')} Waiting for a second approval</h2><span class="hint">Signed in as ${esc(me().name)}. The admin who asks can’t approve.</span></div>
            ${pend.length ? `<div class="col" style="gap:10px">${pend.map(a => { const mine = a.by === AD.who; const u = U(a.user);
              return `<div class="ad-adj"><span class="col" style="flex:1"><b>${a.id} · ${a.dir === 'credit' ? '+' : '−'}${rs(a.amount)} ${a.dir === 'credit' ? 'credit to' : 'debit from'} ${esc(u.name)}</b><small>${esc(a.reason)}: ${esc(a.note)}</small><small class="muted">Asked by ${esc(adminBy(a.by).name)} · ${dt(a.at)} · balance now ${signed(balance(a.user))} → after ${signed(balance(a.user) + (a.dir === 'credit' ? a.amount : -a.amount))}</small></span>
                ${mine ? `<button class="btn sm sec" data-act="adAdjWithdraw" data-arg="${a.id}">Withdraw</button><button class="btn sm" data-act="adAdjApprove" data-arg="${a.id}" ${dis(`You asked for this adjustment, so a second admin must approve it. Use “Switch to second admin (${other.name})”.`)}>${icon('done_all')}Approve</button>`
                  : `<button class="btn sm sec ad-danger" data-act="adAdjReject" data-arg="${a.id}">Reject</button><button class="btn sm" data-act="adAdjApprove" data-arg="${a.id}">${icon('done_all')}Approve</button>`}</div>`; }).join('')}</div>`
              : '<p class="ad-p muted">Nothing waiting. New adjustments land here until a second admin approves.</p>'}</section>
          <div class="ad-split">
            <section class="ad-card ad-queue" aria-label="Rookie wallets">
              <div class="ad-filters tight">${searchBox('ad-w-q', 'ui.adm.w.q', F.q, 'Search Rookie')}<button class="chip" aria-pressed="${!!F.neg}" data-act="adWNeg">Below zero</button></div>
              ${list.length ? list.map(u => { const b = balance(u.id); return `<button class="ad-qi" data-act="adSet" data-arg="w.sel=${u.id}" ${cur && cur.id === u.id ? 'aria-current="true"' : ''}>${av(u, 38)}<span class="col" style="flex:1"><b>${esc(u.name)}</b><small>${u.id} · ${(ADMIN.wallets[u.id] || []).length} ${(ADMIN.wallets[u.id] || []).length === 1 ? 'entry' : 'entries'}</small></span>
                <span class="col" style="align-items:flex-end;gap:4px">${signed(b)}${b < -lim ? tag('Over limit', 't-bad') : ''}</span></button>`; }).join('') : empty('search_off', 'No wallets match', 'Clear the search or the Below zero filter.')}</section>
            ${cur ? `<section class="ad-card" aria-labelledby="ad-led-h"><div class="ad-ch"><div class="row">${av(cur, 44)}<span class="col"><h2 id="ad-led-h">${esc(cur.name)}</h2><small class="body">${cur.id} · ${userCats(cur).map(c => cat(c).name).join(', ')}</small></span></div>
                <button class="btn sm" data-act="adAdjust" data-arg="${cur.id}">${icon('tune')}Manual adjustment</button></div>
              <div class="ad-walbal"><span class="col"><small>Balance</small><b class="${bal < 0 ? 'ad-neg' : ''}">${bal < 0 ? '−' : ''}${rs(Math.abs(bal))}</b></span><span class="col"><small>Negative limit</small><b>−${rs(lim)}</b></span>
                <span class="col"><small>Cash gigs</small>${bal < -lim ? tag('Paused: past the limit', 't-bad') : tag('Allowed', 't-ok')}</span></div>
              ${led.length ? `<table class="ad-t"><thead><tr><th scope="col">When</th><th scope="col">Type</th><th scope="col">Gig</th><th scope="col">Note</th><th scope="col">By</th><th scope="col">Amount</th><th scope="col">Balance after</th></tr></thead><tbody>
                ${led.map(e => `<tr><td>${dt(e.t)}</td><td>${esc(LT[e.type])}</td><td>${e.gig ? gigLink(e.gig) : '—'}</td><td>${esc(e.note)}</td><td>${esc(e.by)}</td><td>${signed(e.amt)}</td><td>${signed(e.bal)}</td></tr>`).join('')}</tbody></table>`
                : empty('account_balance_wallet', 'No wallet entries yet', `${esc(cur.name)} has only done online gigs, so nothing has been charged to the wallet.`)}</section>` : ''}
          </div>`)
      };
    },
    spec: {
      lead: 'A12. Rookie wallet balances and the ledger. A manual adjustment is a request; it only hits the ledger when a different admin approves it.',
      data: ['Balance: <code>wallet_ledger</code> (signed amount_paise, balance_after_paise) — the ledger is the truth; <code>rookie_profiles.wallet_balance_paise</code> is a cache', 'Limit: <code>settings.wallet_negative_limit_paise</code>', 'Pending adjustments: a new <code>wallet_adjustments</code> table (requested_by, approved_by) — not in the data model yet'],
      behaviour: ['Search and Below zero filter the list; click a Rookie → ledger', 'Manual adjustment → credit or debit, amount, reason, note → “Waiting for a second approval” (audit)', 'Approve is disabled for the admin who asked; Switch to second admin (Ravi S.) → approve → ledger row, new balance, audit with both names', 'Withdraw (asker) or Reject (other admin, with reason) removes the request'],
      fixture: ['10 Rookie wallets; ADJ-031 was asked by Ravi S., so Meera K. can approve it straight away', 'The admin switch stands in for a second person signing in'],
      validation: ['Amount: whole rupees, ₹1–₹10,000', 'Reason + note of 10+ characters', 'Approver ≠ requester; both must be Finance or super admin'],
      edge: ['A debit that takes the wallet past −limit warns that cash gigs will pause', 'Balance past the limit → “Paused: past the limit” and the Rookie can’t accept cash gigs', 'No entries → empty state', 'Every step writes <code>admin_audit_log</code> with before and after balances']
    }
  });
  ACT.adWNeg = () => { AD.w.neg = !AD.w.neg; render(false); };
  MODALS.adjust = M => {
    const u = U(M.user); const f = AD.mf; const a = Number(f.amount); const lim = setting('walletLimit'); const b = balance(u.id);
    let err = ''; if (f.amount === '' || f.amount == null) err = 'Enter an amount'; else if (!Number.isInteger(a)) err = 'Whole rupees only'; else if (a < 1 || a > 10000) err = 'Between ₹1 and ₹10,000';
    const after = err ? b : b + (f.dir === 'credit' ? a : -a);
    const why = err || (!f.reason ? 'Choose a reason' : f.note.trim().length < 10 ? 'Add a note of at least 10 characters' : '');
    return { title: `Adjust ${u.name}'s wallet`, ok: { label: 'Send for second approval', act: 'adAdjustOk', why }, note: 'Needs a second admin',
      body: `<div class="seg" role="group" aria-label="Direction"><button aria-pressed="${f.dir === 'credit'}" data-act="adSet" data-arg="mf.dir=credit">${icon('add', '', 'font-size:18px;vertical-align:-4px')} Credit</button><button aria-pressed="${f.dir === 'debit'}" data-act="adSet" data-arg="mf.dir=debit">${icon('remove', '', 'font-size:18px;vertical-align:-4px')} Debit</button></div>
        <div class="field" style="margin-top:12px"><label for="ad-m-amt">Amount (₹)</label><div class="money-in"><span>₹</span><input class="input ad-in" id="ad-m-amt" inputmode="numeric" data-after="adNum" style="padding-left:30px" value="${esc(f.amount)}" data-model="ui.adm.mf.amount" data-num aria-invalid="${!!err && f.amount !== ''}" aria-describedby="ad-m-amt-h"></div>
          <span id="ad-m-amt-h">${err && f.amount !== '' ? `<span class="err">${icon('error')}${esc(err)}</span>` : `<span class="hint">Balance ${b < 0 ? '−' : ''}${rs(Math.abs(b))} → ${after < 0 ? '−' : ''}${rs(Math.abs(after))} once approved</span>`}</span></div>
        ${!err && after < -lim ? `<div class="notice ad-n-warn">${icon('warning')}<span>This takes the wallet past −${rs(lim)}. ${esc(u.name)} won't be able to accept cash gigs until they top up.</span></div>` : ''}
        <div class="field" style="margin-top:12px"><label for="ad-m-reason">Reason</label><select class="input ad-in" id="ad-m-reason" data-model="ui.adm.mf.reason"><option value="">Choose a reason</option>${['Commission charged in error', 'Goodwill credit', 'Cash commission not recorded', 'Dispute recovery correction', 'Other'].map(r => `<option ${f.reason === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
        <div class="field"><label for="ad-m-note">Note (the approver and the audit log see it)</label><textarea class="input" id="ad-m-note" rows="2" data-model="ui.adm.mf.note">${esc(f.note)}</textarea><span class="hint">${f.note.trim().length < 10 ? `${10 - f.note.trim().length} more characters` : 'Saved with your name'}</span></div>` };
  };
  ACT.adAdjust = (id, el) => openModal('adjust', { user: id }, el);
  let aseq = 32;
  ACT.adAdjustOk = () => {
    const f = AD.mf; const u = U(AD.modal.user); const a = { id: 'ADJ-0' + aseq++, user: u.id, dir: f.dir, amount: Number(f.amount), reason: f.reason, note: f.note.trim(), by: AD.who, at: now(), status: 'pending' };
    ADMIN.adjust.push(a); audit('wallet.adjust.request', 'wallet_ledger', `${a.id} · ${u.name}`, rs(balance(u.id)), `${f.dir === 'credit' ? '+' : '−'}${rs(a.amount)} (pending)`, `${a.reason}: ${a.note}`); AD.modal = null;
    toast(`${a.id} sent. A second admin must approve it.`, 'how_to_reg');
  };
  ACT.adAdjApprove = id => {
    const a = ADMIN.adjust.find(x => x.id === id); const u = U(a.user); const before = balance(u.id); const amt = a.dir === 'credit' ? a.amount : -a.amount;
    (ADMIN.wallets[u.id] = ADMIN.wallets[u.id] || []).push(['adjustment', amt, now(), null, `${a.reason}: ${a.note} (${a.id})`, `${adminBy(a.by).name} + ${me().name}`]);
    a.status = 'approved'; a.approver = AD.who; audit('wallet.adjust.approve', 'wallet_ledger', `${a.id} · ${u.name}`, rs(before), rs(balance(u.id)), `Asked by ${adminBy(a.by).name}`);
    AD.w.sel = u.id; toast(`${a.id} approved. ${u.name}'s balance is now ${balance(u.id) < 0 ? '−' : ''}${rs(Math.abs(balance(u.id)))}.`, 'done_all');
  };
  ACT.adAdjWithdraw = id => { const a = ADMIN.adjust.find(x => x.id === id); a.status = 'withdrawn'; audit('wallet.adjust.withdraw', 'wallet_ledger', `${a.id} · ${U(a.user).name}`, 'pending', 'withdrawn', ''); toast(`${a.id} withdrawn`, 'undo'); };
  ACT.adAdjReject = (id, el) => {
    const a = ADMIN.adjust.find(x => x.id === id);
    ask({ title: `Reject ${a.id}?`, intro: `${adminBy(a.by).name} asked for ${a.dir === 'credit' ? '+' : '−'}${rs(a.amount)} for ${U(a.user).name}. Nothing reaches the ledger.`, ok: 'Reject', danger: true, reasons: ['Not enough evidence', 'Wrong amount', 'Wrong Rookie', 'Already corrected', 'Other'],
      onOk: f => { a.status = 'rejected'; a.approver = AD.who; audit('wallet.adjust.reject', 'wallet_ledger', `${a.id} · ${U(a.user).name}`, 'pending', 'rejected', `${f.reason}: ${f.note.trim()}`); toast(`${a.id} rejected`, 'block'); } }, el);
  };

  /* =========================================================
     A13 — SOS alerts
     ========================================================= */
  const SOSCHK = [['callRaiser', 'Call the person who raised it (masked call)'], ['callOther', 'Call the other party on the gig'], ['contact', 'Check the emergency contact got the SMS'], ['police', 'If anyone is in danger: call 112 and stay on the line'], ['pause', 'Pause or cancel the gig if it can’t go on safely']];
  const SOSS = { open: ['Open · not acknowledged', 't-bad'], acknowledged: ['Acknowledged', 't-warn'], closed: ['Closed', 't-ok'] };
  function sosCard(s) {
    const g = G(s.gig); const raiser = U(s.by === 'rookie' ? g.rookie : g.partner); const other = U(s.by === 'rookie' ? g.partner : g.rookie); const n = now();
    const closeWhy = s.status === 'open' ? 'Acknowledge it first, so the person sees help is on the way' : !s.checks.callRaiser ? 'Tick “Call the person who raised it” first' : '';
    return `<section class="ad-card ad-sos ${s.status}" aria-labelledby="ad-sos-${s.id}">
      <div class="ad-sosh"><span class="ad-sosb" aria-hidden="true">SOS</span><div style="flex:1;min-width:0"><h2 id="ad-sos-${s.id}">${s.id} · ${esc(raiser.name)} (${s.by === 'rookie' ? 'Rookie' : 'Partner'})</h2>
        <span class="small body">${gigLink(g.id)} · ${esc(g.title)} · ${esc(g.area)}${s.ackBy ? ` · acknowledged by ${esc(s.ackBy)} after ${dur(s.ackAt - s.raised) === '0 min' ? 'under a minute' : dur(s.ackAt - s.raised)}` : ''}</span></div>
        ${tag(SOSS[s.status][0], SOSS[s.status][1])}<div class="ad-timer" role="timer" aria-label="Time since raised"><b data-ad-since="${s.raised.getTime()}">${clockTxt(n - s.raised)}</b><small>since raised at ${hm(s.raised)}</small></div></div>
      <div class="notice ad-n-bad">${icon('emergency')}<span>${esc(s.what)}</span></div>
      <div class="ad-sosg">
        <div><div class="maps ad-map" role="img" aria-label="Location of ${esc(raiser.name)}: ${esc(s.place)}"><div class="road" style="top:40%"></div><div class="road v" style="left:30%"></div><div class="road" style="top:70%;transform:rotate(6deg)"></div>
          <span class="ad-sospin" style="left:${s.pin[0]}%;top:${s.pin[1]}%"></span><span class="pin" style="left:${Math.max(4, s.pin[0] - 14)}%;top:${Math.max(4, s.pin[1] - 26)}%">${esc(raiser.name.split(' ')[0])} · live</span></div>
          <p class="small body" style="margin:8px 0 0">${icon('location_on', '', 'font-size:16px;vertical-align:-3px')} ${esc(s.place)} · accuracy 9 m · updated 20 s ago</p></div>
        <div class="col" style="gap:8px"><h3 class="ad-h3" style="margin-top:0">Contacts</h3>
          <div class="ad-person">${av(raiser, 34)}<span class="col" style="flex:1"><b>${esc(raiser.name)}</b><small>Raised it · ${s.by === 'rookie' ? 'Rookie' : 'Partner'}</small></span><button class="btn sm sec" data-act="adSosCall" data-arg="${s.id}|${raiser.id}">${icon('call')}Call</button></div>
          ${other ? `<div class="ad-person">${av(other, 34)}<span class="col" style="flex:1"><b>${esc(other.name)}</b><small>Other party</small></span><button class="btn sm sec" data-act="adSosCall" data-arg="${s.id}|${other.id}">${icon('call')}Call</button></div>` : ''}
          <div class="ad-person"><span class="av" style="background:var(--danger-soft);color:var(--danger)">${icon('contact_emergency')}</span><span class="col" style="flex:1"><b>${esc(s.contactName)}</b><small>Emergency contact · SMS with live location sent ${hm(s.sms)}</small></span><span class="ad-mono small">${esc(s.contactPhone)}</span></div></div>
        <fieldset class="ad-fs" style="margin:0"><legend>Escalation checklist</legend>${SOSCHK.map(([k, l]) => `<label class="check"><input type="checkbox" id="ad-sc-${s.id}-${k}" data-act="adSosCheck" data-arg="${s.id}|${k}" ${s.checks[k] ? 'checked' : ''}>${esc(l)}</label>`).join('')}</fieldset>
      </div>
      <div class="ad-actbar">${s.status === 'open' ? `<button class="btn sm" data-act="adSosAck" data-arg="${s.id}">${icon('front_hand')}Acknowledge</button>` : ''}
        <button class="btn sm ${s.status === 'open' ? 'sec' : ''}" data-act="adSosClose" data-arg="${s.id}" ${dis(closeWhy)}>${icon('task_alt')}Close alert</button>
        <button class="btn sm sec" data-act="adOpen" data-arg="gig:${g.id}">${icon('work')}Open gig</button></div>
    </section>`;
  }
  screen('a-sos', {
    title: 'SOS alerts', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A13',
    render() {
      const live = ADMIN.sos.filter(s => s.status !== 'closed').sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || a.raised - b.raised);
      const closed = ADMIN.sos.filter(s => s.status === 'closed').sort((a, b) => b.raised - a.raised);
      return {
        body: shell('a-sos', { title: 'SOS alerts', sub: 'Live. New alerts ring for every signed-in admin until one acknowledges.' },
          `${live.length ? `<div class="col" style="gap:20px">${live.map(sosCard).join('')}</div>` : `<section class="ad-card">${empty('verified_user', 'No live SOS alerts', 'When a Partner or Rookie presses SOS during an on-site gig, it appears here with their live location.')}</section>`}
          <section class="ad-card flush" style="margin-top:20px"><div class="ad-ch pad"><h2>Closed in the last 7 days</h2><span class="hint">${closed.length}</span></div>
            ${closed.length ? `<table class="ad-t"><thead><tr><th scope="col">Alert</th><th scope="col">Gig</th><th scope="col">Raised by</th><th scope="col">Raised</th><th scope="col">Closed</th><th scope="col">Time to close</th><th scope="col">Outcome</th></tr></thead><tbody>
              ${closed.map(s => { const g = G(s.gig); return `<tr><th scope="row">${s.id}</th><td>${g ? gigLink(g.id) : esc(s.gig)}</td><td>${s.by === 'rookie' ? 'Rookie' : 'Partner'}</td><td>${dt(s.raised)}</td><td>${dt(s.closedAt)} · ${esc(s.closedBy)}</td><td>${dur(s.closedAt - s.raised)}</td><td>${esc(s.note)}</td></tr>`; }).join('')}</tbody></table>` : empty('history', 'Nothing closed yet', '')}</section>`)
      };
    },
    spec: {
      lead: 'A13. Live SOS alerts with a running timer, the person’s location, contacts and an escalation checklist; Acknowledge, then Close with a note.',
      data: ['<code>sos_alerts</code> (gig_id, raised_by, location, status open / acknowledged / closed, handled_by, notes)', 'Live location: latest <code>location_pings</code>', 'Contacts: <code>profiles.emergency_contact_*</code>; masked calls via Exotel (<code>call_logs</code>)'],
      behaviour: ['Timer counts up every second from when the alert was raised', 'Acknowledge → status acknowledged with your name and how long it took; audit entry', 'Call → masked call through Exotel (simulated), logged', 'Checklist ticks are saved on the alert', 'Close alert → reason + note → moves to Closed; sidebar badge and dashboard count drop; audit entry'],
      fixture: ['2 live alerts (one open, one acknowledged) and 2 closed', 'Map is a drawing; the SMS to the emergency contact is shown as already sent'],
      validation: ['Close needs the alert acknowledged and “Call the person who raised it” ticked', 'Close reason + note of 10+ characters'],
      edge: ['Open alerts sort first and are red; the sidebar badge is red', 'Several admins: the first to acknowledge owns it; others see who', 'No live alerts → calm empty state', 'Real app: Realtime subscription plus a sound and browser notification']
    }
  });
  const SOS = id => ADMIN.sos.find(s => s.id === id);
  ACT.adSosCheck = arg => { const [id, k] = arg.split('|'); const s = SOS(id); s.checks[k] = !s.checks[k]; render(false); };
  ACT.adSosAck = id => { const s = SOS(id); s.status = 'acknowledged'; s.ackBy = me().name; s.ackAt = now(); audit('sos.acknowledge', 'sos_alerts', `${s.id} · ${s.gig}`, 'open', 'acknowledged', `After ${dur(s.ackAt - s.raised)}`); toast(`${s.id} acknowledged. ${U(G(s.gig)[s.by === 'rookie' ? 'rookie' : 'partner']).name} sees that help is coming.`, 'front_hand'); };
  ACT.adSosCall = arg => { const [id, uid] = arg.split('|'); const s = SOS(id); if (uid === U(G(s.gig)[s.by === 'rookie' ? 'rookie' : 'partner']).id) s.checks.callRaiser = true; audit('sos.call', 'call_logs', `${id} · ${uid}`, '', 'masked call', ''); toast(`Calling ${U(uid).name} through Exotel (masked number)…`, 'call'); };
  ACT.adSosClose = (id, el) => {
    const s = SOS(id);
    ask({ title: `Close ${s.id}?`, intro: 'Closing stops the live location share and tells the person the alert is closed.', ok: 'Close alert', reasons: ['Resolved: everyone is safe', 'Pressed by mistake', 'Escalated to the police', 'Medical help arranged', 'Gig cancelled for safety', 'Other'],
      onOk: f => { s.status = 'closed'; s.closedAt = now(); s.closedBy = me().name; s.note = `${f.reason}. ${f.note.trim()}`; audit('sos.close', 'sos_alerts', `${s.id} · ${s.gig}`, 'acknowledged', 'closed', s.note); toast(`${s.id} closed`, 'task_alt'); } }, el);
  };

  /* =========================================================
     A14 — Content moderation
     ========================================================= */
  const MT = { review: ['Reviews', 'reviews'], gig: ['Gigs', 'work'], profile: ['Profiles', 'person'], chat: ['Chat messages', 'chat'], photo: ['Photos', 'image'] };
  function modPreview(m) {
    if (m.type === 'review') return `<div class="ad-quote"><span class="ad-stars" aria-label="${m.stars} of 5 stars">${[1, 2, 3, 4, 5].map(i => icon('star', i <= m.stars ? 'fill' : '', `font-size:18px;color:${i <= m.stars ? 'var(--accent)' : 'var(--border)'}`)).join('')}</span><p>“${esc(m.text)}”</p></div>`;
    if (m.type === 'chat') return `<div class="ad-msg r" style="max-width:none"><small>${esc(m.by)} · ${dt(m.at)}</small><p>${esc(m.text)}</p>${tag('Blocked before sending', 't-bad', 'block')}</div>`;
    if (m.type === 'photo') return `<div class="ad-photo ${m.blur ? 'blur' : ''}"><div>${icon(m.icon)}</div>${m.blur ? `<span>${icon('visibility_off', '', 'font-size:16px')} Blurred for review</span>` : ''}</div><p class="small body" style="margin:6px 0 0">${esc(m.caption)}</p>`;
    return `<div class="ad-quote"><p>${esc(m.text)}</p></div>`;
  }
  screen('a-moderation', {
    title: 'Moderation', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A14',
    render() {
      const F = AD.m; const pend = ADMIN.mod.filter(m => m.status === 'pending');
      const base = F.view === 'pending' ? pend : ADMIN.mod.filter(m => m.status !== 'pending');
      const list = base.filter(m => F.type === 'all' || m.type === F.type).sort((a, b) => F.view === 'pending' ? b.reports - a.reports || a.at - b.at : b.at - a.at);
      return {
        body: shell('a-moderation', { title: 'Moderation', sub: 'Reported and auto-flagged reviews, gigs, profiles, chat messages and photos. Most reported first.',
          actions: `<div class="seg" role="group" aria-label="View" style="width:280px"><button aria-pressed="${F.view === 'pending'}" data-act="adSet" data-arg="m.view=pending">Waiting (${pend.length})</button><button aria-pressed="${F.view === 'done'}" data-act="adSet" data-arg="m.view=done">Decided (${ADMIN.mod.length - pend.length})</button></div>` },
          `<div class="ad-filters"><div class="ad-chips" role="group" aria-label="Content type"><button class="chip" aria-pressed="${F.type === 'all'}" data-act="adSet" data-arg="m.type=all">All <span class="ad-cnt">${base.length}</span></button>
            ${Object.entries(MT).map(([k, [l, ic]]) => `<button class="chip" aria-pressed="${F.type === k}" data-act="adSet" data-arg="m.type=${k}">${icon(ic, '', 'font-size:18px')}${l} <span class="ad-cnt">${base.filter(m => m.type === k).length}</span></button>`).join('')}</div></div>
          ${list.length ? `<div class="col" style="gap:14px">${list.map(m => { const keepWhy = m.blur ? 'A visible Aadhaar or ID card must be removed. Aadhaar images are never stored.' : '';
            return `<article class="ad-card ad-mod" aria-labelledby="ad-mod-${m.id}"><div class="ad-modc"><div class="row" style="gap:8px;margin-bottom:8px">${tag(MT[m.type][0].replace(/s$/, ''), 't-sand', MT[m.type][1])}<span class="small muted">${m.id} · ${dt(m.at)}</span></div>${modPreview(m)}</div>
              <div class="ad-modm"><h2 id="ad-mod-${m.id}" class="ad-h3" style="margin:0">${esc(m.about)}</h2>
                ${kv('By', esc(m.by))}${m.gig ? kv('Gig', gigLink(m.gig)) : ''}${kv('Reports', m.reports ? String(m.reports) : 'Auto-flag only')}
                <div class="notice ad-n-warn" style="margin-top:6px">${icon('flag')}<span>${esc(m.why)}</span></div>
                ${m.status === 'pending' ? `<div class="row" style="gap:8px;margin-top:12px"><button class="btn sm sec" data-act="adModKeep" data-arg="${m.id}" ${dis(keepWhy)}>${icon('check')}Keep</button><button class="btn sm danger" data-act="adModRemove" data-arg="${m.id}">${icon('delete')}Remove</button></div>`
                  : `<div class="notice ${m.status === 'removed' ? 'ad-n-bad' : 'ad-n-ok'}" style="margin-top:10px">${icon(m.status === 'removed' ? 'delete' : 'check_circle')}<span><b>${m.status === 'removed' ? 'Removed' : 'Kept'}</b> by ${esc(m.decidedBy)} · ${esc(m.decision)}</span></div>`}</div></article>`; }).join('')}</div>`
            : `<section class="ad-card">${empty(F.view === 'pending' ? 'task_alt' : 'inbox', F.view === 'pending' ? `Nothing waiting${F.type === 'all' ? '' : ' in ' + MT[F.type][0]}` : 'Nothing decided here yet', F.view === 'pending' ? 'Reported and flagged content shows up here.' : 'Kept and removed items appear here.', F.type !== 'all' ? `<button class="btn sm sec" data-act="adSet" data-arg="m.type=all">Show all types</button>` : '')}</section>`}`)
      };
    },
    spec: {
      lead: 'A14. One queue for reported or auto-flagged reviews, gigs, profiles, chat messages and photos. Keep or Remove, with a reason.',
      data: ['Reviews: <code>ratings.comment</code>; gigs: <code>gigs</code>; profiles: <code>rookie_profiles.bio</code>, <code>profiles.avatar_path</code>; chat: <code>messages</code> where blocked = true; photos: <code>gig-media</code> / avatars', 'Reports: a new <code>content_reports</code> table (reporter, target_table, target_id, reason) — not in the data model yet'],
      behaviour: ['Type chips and Waiting / Decided filter the queue (counts update)', 'Keep → stays visible, moves to Decided; audit entry', 'Remove → reason + note, optional warning or strike → hidden from the app, moves to Decided; audit entry'],
      fixture: ['7 items waiting, 1 already kept; images are drawn tiles'],
      validation: ['Remove needs a reason and a 5+ character note'],
      edge: ['A photo showing an Aadhaar card can only be removed (Keep is disabled with the reason)', 'A strike only applies to Rookies and counts for 30 days', 'Removing a gig refunds the Partner (handled in Gigs → Cancel)', 'Empty filter → “Nothing waiting in Photos” with Show all types']
    }
  });
  const MOD = id => ADMIN.mod.find(m => m.id === id);
  ACT.adModKeep = id => { const m = MOD(id); m.status = 'kept'; m.decidedBy = me().name; m.decision = 'Kept: no rule broken'; audit('moderation.keep', 'content_reports', `${m.id} · ${m.type}`, 'pending', 'kept', ''); toast(`${m.id} kept`, 'check'); };
  ACT.adModRemove = (id, el) => {
    const m = MOD(id);
    ask({ title: `Remove this ${MT[m.type][0].replace(/s$/, '').toLowerCase()}?`, intro: 'It’s hidden from the app straight away. The original is kept for 1 year for appeals.', ok: 'Remove', danger: true, noteMin: 5,
      reasons: ['Abusive or hateful', 'Contact details or off-platform payment', 'Prohibited or dishonest work', 'Personal data visible (ID, Aadhaar)', 'Not a real face', 'Spam'], picks: [['warn', 'Warn the user (push and email)'], ['strike', 'Add a strike (Rookies only)']], picksLabel: 'Also',
      onOk: f => { m.status = 'removed'; m.decidedBy = me().name; m.decision = `${f.reason}${f.picks.warn ? ' · warned' : ''}${f.picks.strike ? ' · strike added' : ''}`; audit('moderation.remove', 'content_reports', `${m.id} · ${m.type}`, 'visible', 'removed', `${f.reason}: ${f.note.trim()}`); toast(`${m.id} removed`, 'delete'); } }, el);
  };

  /* =========================================================
     A15 — Categories
     ========================================================= */
  const PT = { fixed: 'Fixed', hourly: 'Hourly', inspect: 'Inspect and quote' };
  const lic = c => c.needs.includes('Licence');
  const bgc = c => c.needs.some(x => /Background/.test(x));
  const activeC = c => c.active !== false;
  screen('a-categories', {
    title: 'Categories', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A15',
    render() {
      const all = [...DATA.categories, ...ADMIN.draftCats];
      return {
        body: shell('a-categories', { title: 'Categories', sub: `${DATA.categories.filter(activeC).length} live · minimum prices are [bracketed] values from the docs`, actions: `<button class="btn sm" data-act="adCatAdd">${icon('add')}Add category</button>` },
          `<section class="ad-card flush"><table class="ad-t"><thead><tr><th scope="col">Category</th><th scope="col">Pricing</th><th scope="col">Where</th><th scope="col">Price range</th><th scope="col">Min price <span class="tag t-warn" style="text-transform:none;letter-spacing:0">Not decided yet</span></th><th scope="col">Licence</th><th scope="col">Court check</th><th scope="col">Active</th><th scope="col">Live gigs</th><th scope="col"><span class="sr">Edit</span></th></tr></thead><tbody>
            ${all.map(c => { const live = ADMIN.gigs.filter(g => g.cat === c.id && (LIVE.includes(g.status) || g.status === 'posted')).length; const g = grp(c.group);
              return `<tr class="${activeC(c) ? '' : 'ad-off'}"><th scope="row"><span class="row" style="gap:10px"><span class="ad-cic" style="background:${g.color};color:${g.ink}">${icon(c.icon)}</span><span class="col"><b>${esc(c.name)}</b><small>${esc(g.name)}${c.draft ? ' · ' : ''}${c.draft ? tag('Draft · hidden from the app', 't-warn') : ''}</small></span></span></th>
                <td>${c.pricing.map(p => esc(p === 'inspect' ? 'Inspect' : PT[p])).join(', ')}</td><td>${c.where.map(w => w === 'onsite' ? 'On-site' : 'Remote').join(' + ')}</td><td class="num">${rs(c.range[0])}–${rs(c.range[1])}</td>
                <td class="num">${rs(c.min)}</td>
                <td>${sw(lic(c), 'adCatLic', c.id, `Licence required for ${c.name}`)}</td><td>${bgc(c) ? tag('Required', 't-sand') : '<span class="muted">No</span>'}</td>
                <td>${sw(activeC(c), 'adCatActive', c.id, `${c.name} active`, c.draft ? 'Add task templates before going live (Phase 2 tooling)' : '')}</td><td>${live}</td>
                <td><button class="ib" data-act="adCatEdit" data-arg="${c.id}" aria-label="Edit ${esc(c.name)}">${icon('edit')}</button></td></tr>`; }).join('')}</tbody></table></section>
          <p class="hint">Changes apply to new gig drafts right away (the phone screens read these values). Gigs already posted keep the price they were posted at.</p>`)
      };
    },
    spec: {
      lead: 'A15. Every category with its pricing types, work modes, price range, minimum price, licence and court-check requirements and active switch.',
      data: ['<code>categories</code> (allowed_pricing_types, work_modes, requires_licence, requires_background_check, suggested_min_paise, suggested_max_paise, active)', 'Live gigs: <code>gigs</code> posted or live per category'],
      behaviour: ['Licence switch → saved at once, toast and audit entry (Rookies without an approved licence lose the skill)', 'Active switch → off asks to confirm when live gigs exist; hidden from new posts, live gigs carry on', 'Edit → min and max price and pricing types; Save writes DATA.categories, so the Partner draft’s minimum changes too', 'Add category → saved as a Draft, hidden from the app'],
      fixture: ['The 12 categories from DATA; new categories stay in the admin fixture only'],
      validation: ['Min: whole rupees, at least ₹100 and below max; max up to ₹1,00,000', 'At least one pricing type', 'Name 3–30 characters and not already used'],
      edge: ['Turning a category off with live gigs → confirm', 'A draft category can’t be switched on until it has task templates', 'Court check is required for every on-site category (shown, not editable)', 'Every change writes before and after to the audit log']
    }
  });
  const CAT = id => DATA.categories.find(c => c.id === id) || ADMIN.draftCats.find(c => c.id === id);
  ACT.adCatLic = id => { const c = CAT(id); const on = lic(c); c.needs = on ? c.needs.filter(x => x !== 'Licence') : ['Licence', ...c.needs]; audit('category.update', 'categories', c.name, `requires_licence ${on}`, `requires_licence ${!on}`, ''); toast(`${c.name}: licence ${on ? 'no longer required' : 'now required'}`, 'workspace_premium'); };
  ACT.adCatActive = (id, el) => {
    const c = CAT(id); const live = ADMIN.gigs.filter(g => g.cat === c.id && (LIVE.includes(g.status) || g.status === 'posted')).length;
    const flip = () => { const was = activeC(c); c.active = !was; audit('category.update', 'categories', c.name, `active ${was}`, `active ${!was}`, ''); toast(`${c.name} is ${was ? 'hidden from new posts' : 'live again'}`, was ? 'visibility_off' : 'visibility'); };
    if (activeC(c) && live) openModal('confirm', { title: `Turn off ${c.name}?`, ok: 'Turn off', danger: true, body: () => `<p class="ad-p">${live} gig${live === 1 ? ' is' : 's are'} posted or live in ${esc(c.name)}. They carry on as booked; the category is hidden from new posts and search.</p>`, onOk: flip }, el);
    else flip();
  };
  MODALS.cat = M => {
    const f = AD.mf; const mn = Number(f.min), mx = Number(f.max); const all = [...DATA.categories, ...ADMIN.draftCats];
    const e = {};
    if (M.isNew) { if (f.name.trim().length < 3 || f.name.trim().length > 30) e.name = '3–30 characters'; else if (all.some(c => lc(c.name) === lc(f.name.trim()))) e.name = 'A category with this name exists'; }
    if (f.min === '' || !Number.isInteger(mn) || mn < 100) e.min = 'Whole rupees, at least ₹100';
    if (f.max === '' || !Number.isInteger(mx) || mx > 100000) e.max = 'Whole rupees, up to ₹1,00,000'; else if (!e.min && mx <= mn) e.max = 'Must be more than the minimum';
    if (!Object.values(f.picks).some(Boolean)) e.picks = 'Pick at least one';
    if (M.isNew && !f.onsite && !f.remote) e.where = 'Pick at least one';
    const err = k => e[k] ? `<span class="err">${icon('error')}${e[k]}</span>` : '';
    return { title: M.isNew ? 'Add category' : `Edit ${CAT(M.id).name}`, ok: { label: M.isNew ? 'Save as draft' : 'Save changes', act: 'adCatSave', why: Object.values(e)[0] },
      body: `${M.isNew ? `<div class="field"><label for="ad-c-name">Name</label><input class="input ad-in" id="ad-c-name" maxlength="30" value="${esc(f.name)}" data-model="ui.adm.mf.name">${err('name')}</div>
          ${sel('ad-c-grp', 'Group', 'ui.adm.mf.group', f.group, DATA.groups.map(g => [g.id, g.name]))}
          <fieldset class="ad-fs"><legend>Where is the work done?</legend><label class="check"><input type="checkbox" id="ad-c-on" data-model="ui.adm.mf.onsite" ${f.onsite ? 'checked' : ''}>On-site (needs a court check)</label><label class="check"><input type="checkbox" id="ad-c-rem" data-model="ui.adm.mf.remote" ${f.remote ? 'checked' : ''}>Remote</label>${err('where')}</fieldset>` : ''}
        <div class="ad-grid2 tight"><div class="field"><label for="ad-c-min">Minimum price (₹)</label><div class="money-in"><span>₹</span><input class="input ad-in" id="ad-c-min" inputmode="numeric" data-after="adNum" style="padding-left:30px" value="${esc(f.min)}" data-model="ui.adm.mf.min" data-num aria-invalid="${!!e.min}"></div>${err('min') || '<span class="hint">Lowest gig amount Partners can post</span>'}</div>
          <div class="field"><label for="ad-c-max">Typical maximum (₹)</label><div class="money-in"><span>₹</span><input class="input ad-in" id="ad-c-max" inputmode="numeric" data-after="adNum" style="padding-left:30px" value="${esc(f.max)}" data-model="ui.adm.mf.max" data-num aria-invalid="${!!e.max}"></div>${err('max') || '<span class="hint">Shown as a guide, not a cap</span>'}</div></div>
        <fieldset class="ad-fs"><legend>Pricing types</legend>${Object.entries(PT).map(([k, l]) => `<label class="check"><input type="checkbox" id="ad-c-pt-${k}" data-model="ui.adm.mf.picks.${k}" ${f.picks[k] ? 'checked' : ''}>${l}</label>`).join('')}${err('picks')}</fieldset>
        <label class="check"><input type="checkbox" id="ad-c-lic" data-model="ui.adm.mf.lic" ${f.lic ? 'checked' : ''}>Licence required (Rookies upload a licence for this skill)</label>` };
  };
  ACT.adCatEdit = (id, el) => { const c = CAT(id); openModal('cat', { id, mf: { min: c.min, max: c.range[1], picks: Object.fromEntries(Object.keys(PT).map(k => [k, c.pricing.includes(k)])), lic: lic(c) } }, el); };
  ACT.adCatAdd = (arg, el) => openModal('cat', { isNew: true, mf: { name: '', group: 'everyday', onsite: true, remote: false, min: 300, max: 2000, picks: { fixed: true }, lic: false } }, el);
  ACT.adCatSave = () => {
    const M = AD.modal; const f = AD.mf; const pricing = Object.keys(PT).filter(k => f.picks[k]);
    if (M.isNew) {
      const where = [f.onsite && 'onsite', f.remote && 'remote'].filter(Boolean);
      const c = { id: 'new-' + Date.now(), name: f.name.trim(), group: f.group, icon: 'category', pricing, range: [f.min, f.max], min: f.min, mode: 'instant', where, needs: [...(f.lic ? ['Licence'] : []), ...(f.onsite ? ['Background check'] : [])], active: false, draft: true };
      ADMIN.draftCats.push(c); audit('category.create', 'categories', c.name, '', 'draft', ''); AD.modal = null; toast(`${c.name} saved as a draft`, 'category'); return;
    }
    const c = CAT(M.id); const before = `min ${rs(c.min)}, max ${rs(c.range[1])}, ${c.pricing.join('/')}${lic(c) ? ', licence' : ''}`;
    c.min = f.min; c.range = [f.min, f.max]; c.pricing = pricing; c.needs = f.lic ? (lic(c) ? c.needs : ['Licence', ...c.needs]) : c.needs.filter(x => x !== 'Licence');
    audit('category.update', 'categories', c.name, before, `min ${rs(c.min)}, max ${rs(c.range[1])}, ${c.pricing.join('/')}${lic(c) ? ', licence' : ''}`, ''); AD.modal = null;
    toast(`${c.name} saved. New drafts need at least ${rs(c.min)}.`, 'check_circle');
  };

  /* =========================================================
     A16 — Settings
     ========================================================= */
  const SDEF = {
    bookingFee: { key: 'booking_fee_paise', unit: '₹', min: 0, max: 199, sec: 'money', help: 'Paid by the Partner on every gig' },
    commissionPct: { key: 'commission_bps', unit: '%', min: 0, max: 30, sec: 'money', help: 'Taken from what the Rookie gets', show: v => `${Math.round(v * 100)} bps` },
    freeGigs: { key: 'free_gigs', unit: 'gigs', min: 0, max: 20, sec: 'money', help: 'Commission-free gigs per new Rookie' },
    firstGigFeeWaiver: { key: 'first_gig_fee_waiver', bool: true, sec: 'money', help: 'Promo: a Partner’s first gig has no booking fee' },
    cashCap: { key: 'cash_cap_paise', unit: '₹', min: 0, max: 10000, sec: 'money', help: 'Largest gig amount payable in cash' },
    walletLimit: { key: 'wallet_negative_limit_paise', unit: '₹', min: 0, max: 2000, sec: 'money', help: 'How far below zero a Rookie wallet may go' },
    cancelWindowHours: { key: 'cancel_window_hours', unit: 'h', min: 0, max: 24, sec: 'cancel', help: 'Partner cancels free until this many hours before the slot' },
    cancelFee: { key: 'cancel_fee_paise', unit: '₹', min: 0, max: 500, sec: 'cancel', help: 'Paid to the Rookie on a late Partner cancel' },
    rookieCancelHours: { key: 'rookie_cancel_window_hours', unit: 'h', min: 1, max: 48, sec: 'cancel', help: 'Rookie cancels without a strike until this many hours before' },
    maxRadiusKm: { key: 'max_radius_km', unit: 'km', min: 1, max: 25, sec: 'match', help: 'On-site matching radius cap' },
    maxApplications: { key: 'max_applications', unit: 'per gig', min: 1, max: 50, sec: 'match', help: 'Choose-mode applications per gig' },
    autoApproveRemoteH: { key: 'auto_approve_hours_remote', unit: 'h', min: 24, max: 168, sec: 'match', help: 'Remote work auto-approves after this' },
    autoApproveOnsiteH: { key: 'auto_approve_hours_onsite', unit: 'h', min: 6, max: 72, sec: 'match', help: 'On-site auto-completes after “Request completion”' },
    maxRevisions: { key: 'max_revisions', unit: 'rounds', min: 0, max: 5, sec: 'match', help: 'Remote change rounds' },
    disputeWindowH: { key: 'dispute_window_hours', unit: 'h', min: 24, max: 168, sec: 'trust', help: 'Disputes allowed this long after completion' },
    strikeLimit: { key: 'strike_limit', unit: 'strikes', min: 1, max: 10, sec: 'trust', help: 'Strikes in 30 days before suspension' },
    otpAttempts: { key: 'otp_max_attempts', unit: 'tries', min: 3, max: 10, sec: 'trust', help: 'Wrong OTPs before lock-out' },
    selfieMin: { key: 'kyc_selfie_min_score', unit: '%', min: 50, max: 99, sec: 'trust', help: 'Below this, KYC goes to the review queue' },
    supportRefundCap: { key: 'support_refund_limit_paise', unit: '₹', min: 0, max: 50000, sec: 'trust', help: 'Largest refund a Support agent can issue' }
  };
  const SSEC = [['money', 'Money and fees'], ['cancel', 'Cancellations'], ['match', 'Matching and timers'], ['trust', 'Trust and admin rules'], ['other', 'Other']];
  const sObj = k => DATA.settings[k] || ADMIN.local[k];
  const sKeys = () => [...Object.keys(DATA.settings), ...Object.keys(ADMIN.local)];
  const sDef = k => SDEF[k] || { key: k.replace(/[A-Z]/g, c => '_' + c.toLowerCase()), unit: '', min: 0, max: 100000, sec: 'other', help: '', bool: typeof sObj(k).value === 'boolean' };
  const sFmt = (k, v) => { const d = sDef(k); return d.bool ? (v ? 'On' : 'Off') : d.unit === '₹' ? rs(v) : `${v} ${d.unit}`; };
  function sErr(k) {
    const d = sDef(k); const v = AD.s.draft[k]; if (d.bool) return '';
    if (v === '' || v == null || Number.isNaN(v)) return 'Enter a value';
    if (d.dec ? Math.round(v * 10 ** d.dec) !== v * 10 ** d.dec : !Number.isInteger(v)) return d.dec ? `Up to ${d.dec} decimals` : 'Whole numbers only';
    if (v < d.min || v > d.max) return `Between ${d.unit === '₹' ? rs(d.min) : d.min} and ${d.unit === '₹' ? rs(d.max) : d.max}${d.unit && d.unit !== '₹' ? ' ' + d.unit : ''}`;
    if (k === 'cancelFee') { const low = Math.min(...DATA.categories.map(c => c.min)); if (v >= low) return `Must be below the lowest category minimum (${rs(low)}), so a cancel never costs more than a gig`; }
    return '';
  }
  function sEnsure() { const D = AD.s.draft || (AD.s.draft = {}); sKeys().forEach(k => { if (!(k in D)) D[k] = sObj(k).value; }); return D; }
  const sDirty = () => sKeys().filter(k => AD.s.draft[k] !== sObj(k).value);
  screen('a-settings', {
    title: 'Settings', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A16',
    enter() { sEnsure(); },
    render() {
      const D = sEnsure(); const dirty = sDirty(); const bad = sKeys().filter(k => sErr(k)); const undecided = sKeys().filter(k => sObj(k).sample).length;
      const why = bad.length ? `Fix ${sObj(bad[0]).label}: ${sErr(bad[0])}` : !dirty.length ? 'Nothing changed yet' : '';
      const row = k => { const d = sDef(k); const o = sObj(k); const e = sErr(k); const ch = D[k] !== o.value; const last = ADMIN.audit.slice().reverse().find(a => a.table === 'settings' && a.target === d.key);
        return `<tr class="${ch ? 'ad-dirty' : ''}"><th scope="row"><b>${esc(o.label)}</b><small><code>${esc(d.key)}</code>${d.help ? ' · ' + esc(d.help) : ''}</small></th>
          <td>${o.sample ? '<span class="tag t-warn">Not decided yet</span>' : '<span class="tag t-ok">Decided</span>'}</td>
          <td class="ad-sin">${d.bool ? sw(D[k], 'adSetBool', k, o.label) + ` <span class="small">${D[k] ? 'On' : 'Off'}</span>`
            : `<div class="ad-unit"><input class="input ad-in" id="ad-s-${k}" inputmode="numeric" data-after="adNum" value="${esc(D[k])}" data-model="ui.adm.s.draft.${k}" data-num aria-invalid="${!!e}" aria-label="${esc(o.label)}${d.unit ? ' in ' + d.unit : ''}" ${e ? `aria-describedby="ad-s-${k}-e"` : ''}><span>${esc(d.unit)}</span></div>
              ${e ? `<span class="err" id="ad-s-${k}-e">${icon('error')}${esc(e)}</span>` : d.show && D[k] !== '' ? `<span class="hint">Stored as ${d.show(D[k])}</span>` : d.unit === '₹' ? `<span class="hint">Stored as ${Math.round((D[k] || 0) * 100)} paise</span>` : ''}`}</td>
          <td>${ch ? `<span class="small"><s class="muted">${esc(sFmt(k, o.value))}</s> → <b>${esc(e ? '—' : sFmt(k, D[k]))}</b></span>` : `<span class="small muted">${last ? `${esc(last.admin)} · ${dt(last.t)}` : 'From the docs'}</span>`}</td></tr>`; };
      return {
        body: shell('a-settings', { title: 'Settings', sub: `Every settings key with validation. ${undecided} values are still [bracketed] in the docs and marked “Not decided yet”.` },
          `${AD.s.saved ? `<div class="notice ad-n-ok" style="margin-bottom:16px">${icon('check_circle')}<span>${esc(AD.s.saved)} New gigs use the new values; posted gigs keep their snapshot. See it in the app: <button class="ad-link" data-tab="p-draft">Gig draft</button> · <button class="ad-link" data-tab="p-review">Review and book</button></span></div>` : ''}
          ${SSEC.map(([id, h]) => { const ks = sKeys().filter(k => sDef(k).sec === id); return ks.length ? `<section class="ad-card flush" style="margin-bottom:20px" aria-labelledby="ad-ss-${id}"><div class="ad-ch pad"><h2 id="ad-ss-${id}">${h}</h2></div>
            <table class="ad-t ad-st"><thead><tr><th scope="col">Setting</th><th scope="col">State</th><th scope="col">Value</th><th scope="col">Change / last updated</th></tr></thead><tbody>${ks.map(row).join('')}</tbody></table></section>` : ''; }).join('')}
          <section class="ad-card flush" style="margin-bottom:20px"><table class="ad-t ad-st"><tbody><tr><th scope="row"><b>Launch city</b><small><code>launch_city</code> · City name and the polygon for on-site gigs</small></th><td><span class="tag t-warn">Not decided yet</span></td><td>${esc(DATA.city)} · Tambaram to Anna Nagar polygon</td><td><button class="btn sm sec" aria-disabled="true" data-why="Editing the polygon comes in Phase 2">${icon('map')}Edit polygon</button></td></tr></tbody></table></section>
          <div class="ad-savebar" role="region" aria-label="Unsaved changes"><span>${dirty.length ? `<b>${dirty.length} unsaved change${dirty.length === 1 ? '' : 's'}</b>${bad.length ? ` · <span class="err" style="display:inline-flex">${bad.length} to fix</span>` : ''}` : 'No unsaved changes'}</span>
            <button class="btn sm sec" data-act="adSetDiscard" ${dis(dirty.length ? '' : 'Nothing to discard')}>Discard</button><button class="btn sm" data-act="adSetReview" ${dis(why)}>${icon('fact_check')}Review and save</button></div>`)
      };
    },
    spec: {
      lead: 'A16. Every settings key with its validation, live. Values the docs still have in [brackets] carry a “Not decided yet” badge. Saving needs a confirm and a reason, and writes one audit entry per key.',
      data: ['<code>settings</code> (key, value jsonb, updated_by, updated_at); money keys stored in paise, commission in basis points', 'Prototype source: <code>DATA.settings</code> (the phone screens read them through <code>setting()</code>) plus two admin-only keys', 'Last updated: <code>admin_audit_log</code>'],
      behaviour: ['Typing validates each row live and shows old → new', 'Boolean keys use a switch', 'Review and save → confirm with every change, a reason, and an option to mark the values as decided → saved to DATA.settings at once: e.g. the booking fee on Gig draft and Review and book changes', 'Discard puts every row back'],
      fixture: ['Starting values are DATA.settings; “Decided” clears the sample flag in this session only'],
      validation: ['Numbers only, per-key ranges (e.g. booking fee ₹0–₹199, commission 0–30% in whole percent, radius 1–25 km)', 'Late cancel fee must be below the lowest category minimum', 'Review and save is disabled while any row is invalid or nothing changed (tapping says why)', 'Reason of 10+ characters'],
      edge: ['Gigs already posted keep their snapshot (booking_fee_paise, commission_bps on the gig row)', 'Launch city polygon is read-only here (Phase 2)', 'Keys added to DATA.settings later show up under Other automatically']
    }
  });
  ACT.adSetBool = k => { AD.s.draft[k] = !AD.s.draft[k]; AD.s.saved = ''; render(false); };
  ACT.adSetDiscard = () => { AD.s.draft = null; sEnsure(); AD.s.saved = ''; toast('Changes discarded', 'undo'); };
  ACT.adSetReview = (a, el) => {
    const dirty = sDirty();
    ask({ title: `Save ${dirty.length} setting${dirty.length === 1 ? '' : 's'}?`, intro: 'These apply to new gigs straight away, in the app and on the web.', ok: 'Save settings', noteLabel: 'Why are you changing this?', noteHint: 'Saved with each change in the audit log.',
      extra: f => `<table class="ad-t slim"><thead><tr><th scope="col">Setting</th><th scope="col">Now</th><th scope="col">New</th></tr></thead><tbody>${dirty.map(k => `<tr><th scope="row">${esc(sObj(k).label)}${sObj(k).sample ? ' <span class="tag t-warn">Not decided yet</span>' : ''}</th><td>${esc(sFmt(k, sObj(k).value))}</td><td><b>${esc(sFmt(k, AD.s.draft[k]))}</b></td></tr>`).join('')}</tbody></table>
        <label class="check" style="margin-top:10px"><input type="checkbox" id="ad-s-decided" data-model="ui.adm.mf.ok" ${f.ok ? 'checked' : ''}>These are decided values: remove the “Not decided yet” badge</label>`,
      onOk: f => {
        dirty.forEach(k => { const o = sObj(k); audit('settings.update', 'settings', sDef(k).key, sFmt(k, o.value), sFmt(k, AD.s.draft[k]), f.note.trim()); o.value = AD.s.draft[k]; if (f.ok) o.sample = false; });
        AD.s.saved = `Saved ${dirty.length} setting${dirty.length === 1 ? '' : 's'}.`; toast(`Saved ${dirty.length} setting${dirty.length === 1 ? '' : 's'}`, 'check_circle');
      } }, el);
  };

  /* =========================================================
     A17 — Reports (CSV export is a real Blob download)
     ========================================================= */
  const HIST = { pct: 12, fee: 49 };   // historic snapshot values for October (reports never re-price old gigs)
  function report(R) {
    const D = ADMIN.daily; const from = 16 - R;
    const days = [...Array(R)].map((_, i) => { const j = from + i; const gmv = D.completed[j] * D.ticket[j];
      return { date: `2026-10-${String(j + 1).padStart(2, '0')}`, label: `${j + 1} Oct`, posted: D.posted[j], completed: D.completed[j], cancelled: D.cancelled[j], gmv, commission: Math.floor(gmv * HIST.pct / 100 * 0.82), fees: Math.round(D.completed[j] * HIST.fee * 0.9), accept: D.accept[j] }; });
    const sum = k => days.reduce((s, d) => s + d[k], 0); const acc = days.map(d => d.accept).sort((a, b) => a - b);
    return { days, posted: sum('posted'), completed: sum('completed'), cancelled: sum('cancelled'), gmv: sum('gmv'), commission: sum('commission'), fees: sum('fees'), accept: acc[Math.floor(acc.length / 2)], repeat: ADMIN.repeat[R] };
  }
  screen('a-reports', {
    title: 'Reports', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A17',
    render() {
      const R = +AD.r.range; const r = report(R); const lbl = { 7: 'Last 7 days', 14: 'Last 14 days', 16: 'October to date' }[R];
      const kpis = [['Gigs posted', r.posted.toLocaleString('en-IN'), ''], ['Gigs completed', r.completed.toLocaleString('en-IN'), `${Math.round(r.completed / r.posted * 100)}% of posted`], ['GMV', rs(r.gmv), 'Completed gig amounts'], ['Commission', rs(r.commission), 'After commission-free gigs'],
        ['Booking fees', rs(r.fees), 'After first-gig waivers'], ['Repeat rate', r.repeat + '%', 'Partners who booked again'], ['Cancellations', (r.cancelled / r.posted * 100).toFixed(1) + '%', `${r.cancelled} of ${r.posted} gigs`], ['Time to accept', r.accept + ' min', 'Median, instant gigs']];
      const tot = Object.values(ADMIN.byCat).reduce((s, x) => s + x, 0);
      return {
        body: shell('a-reports', { title: 'Reports', sub: `${esc(DATA.city)} pilot · ${lbl} · ${r.days[0].label} to ${r.days[r.days.length - 1].label} (today is partial)`,
          actions: `<div class="seg" role="group" aria-label="Date range" style="width:380px">${[[7, 'Last 7 days'], [14, 'Last 14 days'], [16, 'Oct to date']].map(([k, l]) => `<button aria-pressed="${R === k}" data-act="adSet" data-arg="r.range=${k}">${l}</button>`).join('')}</div><button class="btn sm" data-act="adCsv">${icon('download')}Export CSV</button>` },
          `<div class="ad-tiles">${kpis.map(([l, v, s]) => `<div class="ad-tile static"><span class="ad-tlab">${esc(l)}</span><b>${v}</b><small>${esc(s)}</small></div>`).join('')}</div>
          <div class="ad-grid2">
            <section class="ad-card"><div class="ad-ch"><h2>Gigs completed per day</h2></div>${bars(r.days.map(d => d.completed), r.days.map(d => d.label), { label: `Gigs completed per day, ${lbl}`, partial: true, short: i => r.days[i].label.split(' ')[0] })}</section>
            <section class="ad-card"><div class="ad-ch"><h2>GMV per day</h2></div>${bars(r.days.map(d => d.gmv), r.days.map(d => d.label), { label: `GMV per day in rupees, ${lbl}`, partial: true, fmt: v => rs(v), axis: v => '₹' + Math.round(v / 1000) + 'k', short: i => r.days[i].label.split(' ')[0] })}</section>
          </div>
          <div class="ad-grid2" style="margin-top:20px;grid-template-columns:2fr 1fr">
            <section class="ad-card flush"><div class="ad-ch pad"><h2>By day</h2><span class="hint">This table is what Export CSV downloads</span></div>
              <table class="ad-t slim"><thead><tr><th scope="col">Date</th><th scope="col">Posted</th><th scope="col">Completed</th><th scope="col">Cancelled</th><th scope="col">GMV</th><th scope="col">Commission</th><th scope="col">Booking fees</th><th scope="col">Accept (min)</th></tr></thead><tbody>
              ${r.days.map(d => `<tr><th scope="row">${d.label}</th><td class="num">${d.posted}</td><td class="num">${d.completed}</td><td class="num">${d.cancelled}</td><td class="num">${rs(d.gmv)}</td><td class="num">${rs(d.commission)}</td><td class="num">${rs(d.fees)}</td><td class="num">${d.accept}</td></tr>`).join('')}
              <tr class="ad-total"><th scope="row">Total</th><td class="num">${r.posted}</td><td class="num">${r.completed}</td><td class="num">${r.cancelled}</td><td class="num">${rs(r.gmv)}</td><td class="num">${rs(r.commission)}</td><td class="num">${rs(r.fees)}</td><td class="num">${r.accept} median</td></tr></tbody></table></section>
            <section class="ad-card"><div class="ad-ch"><h2>By category</h2><span class="hint">Oct to date</span></div>
              <ul class="ad-cats">${Object.entries(ADMIN.byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><span>${esc(cat(k) ? cat(k).name : k)}</span><span class="ad-cbar"><i style="width:${Math.round(v / Math.max(...Object.values(ADMIN.byCat)) * 100)}%"></i></span><b class="num">${v}%</b></li>`).join('')}</ul></section>
          </div>`)
      };
    },
    spec: {
      lead: 'A17. Gigs, GMV, commission, booking fees, repeat rate, cancellations and time to accept for a date range, with charts and a CSV export of the daily table.',
      data: ['Daily aggregates from <code>gigs</code> (created_at, completed_at, status), <code>transfers.commission_paise</code>, <code>payments</code> (booking_fee), <code>gig_events</code> (posted → accepted time)', 'Repeat rate: Partners with 2+ gigs in the range', 'By category: share of completed gigs'],
      behaviour: ['Range buttons recompute every number, chart and table', 'Hover or focus a bar → tooltip with the date and value', 'Export CSV → downloads <code>fetchd-chennai-report-&lt;from&gt;_to_&lt;to&gt;.csv</code> (UTF-8, one row per day plus a total), writes an audit entry'],
      fixture: ['Daily numbers 1–16 Oct are fixtures; commission and fees use the October snapshot (12%, ₹49) so editing Settings doesn’t re-price history'],
      validation: ['None (read-only)'],
      edge: ['Today is partial and its bar is lighter', 'CSV amounts are rupees with 2 decimals (converted from paise at export); dates are IST', 'A range with no gigs would show zeros, not blanks']
    }
  });
  ACT.adCsv = () => {
    const R = +AD.r.range; const r = report(R);
    const head = ['date_ist', 'gigs_posted', 'gigs_completed', 'gigs_cancelled', 'gmv_inr', 'commission_inr', 'booking_fees_inr', 'median_minutes_to_accept'];
    const rows = r.days.map(d => [d.date, d.posted, d.completed, d.cancelled, d.gmv.toFixed(2), d.commission.toFixed(2), d.fees.toFixed(2), d.accept]);
    rows.push(['total', r.posted, r.completed, r.cancelled, r.gmv.toFixed(2), r.commission.toFixed(2), r.fees.toFixed(2), r.accept]);
    const csv = [head, ...rows].map(x => x.map(c => /[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c).join(',')).join('\r\n');
    const name = `fetchd-chennai-report-${r.days[0].date}_to_${r.days[r.days.length - 1].date}.csv`;
    saveFile(name, new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `Downloaded ${name}`);
    audit('report.export', 'reports', name, '', `${rows.length} rows`, '');
  };

  /* =========================================================
     A18 — Admin users and audit log
     ========================================================= */
  screen('a-audit', {
    title: 'Admins and audit', group: 'Admin web', kind: 'wide', phase: 4, ref: 'A18',
    render() {
      const F = AD.a; const areas = [...new Set(ADMIN.audit.map(a => a.table))].sort();
      const list = ADMIN.audit.filter(a => (F.admin === 'all' || a.admin === F.admin) && (F.area === 'all' || a.table === F.area) && has(F.q, a.action, a.target, a.reason, a.admin, a.before, a.after)).slice().reverse();
      return {
        body: shell('a-audit', { title: 'Admins and audit log', sub: 'Who can do what, and every admin action on money or accounts with who and why.', actions: `<button class="btn sm" data-act="adInvite">${icon('person_add')}Invite admin</button>` },
          `<section class="ad-card flush" aria-labelledby="ad-au-h"><div class="ad-ch pad"><h2 id="ad-au-h">Admin users</h2><span class="hint">Roles: ${Object.values(ADMIN.roles).join(' · ')}</span></div>
            <table class="ad-t"><thead><tr><th scope="col">Admin</th><th scope="col">Role</th><th scope="col">2-step login</th><th scope="col">Last sign-in</th><th scope="col">Active</th></tr></thead><tbody>
            ${ADMIN.admins.map(a => { const self = a.id === AD.who; return `<tr class="${a.active ? '' : 'ad-off'}"><th scope="row"><span class="row" style="gap:10px">${av({ ini: a.ini, tone: a.id === 'meera' ? 'creative' : a.id === 'ravi' ? 'tech' : 'everyday' }, 34)}<span class="col"><b>${esc(a.name)}${self ? ' <span class="tag t-info">You</span>' : ''}</b><small>${esc(a.email)}</small></span></span></th>
              <td>${self ? esc(ADMIN.roles[a.role]) : `<label class="sr" for="ad-role-${a.id}">Role for ${esc(a.name)}</label><select class="input ad-in" id="ad-role-${a.id}" style="width:220px" data-model="ui.adm.roleEdit.${a.id}" data-id="${a.id}" data-after="adRoleChange">${Object.entries(ADMIN.roles).map(([k, l]) => `<option value="${k}" ${a.role === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`}</td>
              <td>${a.invite ? tag('Invite sent', 't-warn') : a.mfa ? tag('Authenticator app', 't-ok', 'lock') : tag('Not set up', 't-bad')}</td><td>${a.last ? dt(a.last) : '—'}</td>
              <td>${sw(a.active, 'adAdminActive', a.id, `${a.name} active`, self ? 'You can’t deactivate yourself' : '')}</td></tr>`; }).join('')}</tbody></table></section>
          <section class="ad-card flush" style="margin-top:20px" aria-labelledby="ad-log-h"><div class="ad-ch pad"><h2 id="ad-log-h">Audit log</h2><span class="hint">${list.length} of ${ADMIN.audit.length} entries · append-only, nobody can edit or delete them</span></div>
            <div class="ad-filters pad">${searchBox('ad-a-q', 'ui.adm.a.q', F.q, 'Search action, target, reason or value')}
              ${sel('ad-a-adm', 'Admin', 'ui.adm.a.admin', F.admin, [['all', 'Any admin'], ...ADMIN.admins.map(a => [a.name, a.name])])}
              ${sel('ad-a-area', 'Table', 'ui.adm.a.area', F.area, [['all', 'Any table'], ...areas.map(a => [a, a])])}
              ${F.q || F.admin !== 'all' || F.area !== 'all' ? `<button class="btn sm sec" data-act="adSet" data-arg="a.q=&a.admin=all&a.area=all">Clear</button>` : ''}</div>
            ${list.length ? `<table class="ad-t"><thead><tr><th scope="col">Time (IST)</th><th scope="col">Admin</th><th scope="col">Action</th><th scope="col">Target</th><th scope="col">Before → after</th><th scope="col">Reason</th></tr></thead><tbody>
              ${list.slice(0, F.n).map(a => `<tr><td style="white-space:nowrap">${dt(a.t)}</td><td style="white-space:nowrap">${esc(a.admin)}</td><td><code>${esc(a.action)}</code><small class="muted" style="display:block">${esc(a.table)}</small></td><td>${esc(a.target)}</td><td>${a.before || a.after ? `${a.before ? `<s class="muted">${esc(a.before)}</s> → ` : ''}<b>${esc(a.after)}</b>` : '—'}</td><td>${esc(a.reason) || '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table>${list.length > F.n ? `<div style="padding:12px 20px;border-top:1px solid var(--border)"><button class="btn sm sec" data-act="adAuditMore">Show ${Math.min(25, list.length - F.n)} more of ${list.length - F.n}</button></div>` : ''}`
              : empty('manage_search', 'No entries match', 'Try another word, admin or table.', `<button class="btn sm sec" data-act="adSet" data-arg="a.q=&a.admin=all&a.area=all">Clear filters</button>`)}</section>`)
      };
    },
    spec: {
      lead: 'A18. Admin users with roles, 2-step login status and an active switch; and the searchable, append-only audit log that every admin page writes to.',
      data: ['<code>admin_users</code> (user_id, role super_admin / verification / support / finance, active)', '<code>admin_audit_log</code> (admin_id, action, target_table, target_id, before, after, reason, created_at)'],
      behaviour: ['Role dropdown → changes the role at once (audit entry)', 'Active switch → off asks for a reason; on is immediate', 'Invite admin → @fetchd.in email + role → “Invite sent” row', 'Search and the Admin / Table filters combine; newest first', 'Every action on the other admin pages appears here straight away'],
      fixture: ['5 admins (Joseph D. inactive) and 9 seeded log entries, plus everything you do in this session'],
      validation: ['Invite: a valid @fetchd.in email not already an admin, and a role', 'Deactivate: reason + note'],
      edge: ['You can’t change your own role or deactivate yourself', 'The last active super admin can’t be demoted', 'Log entries have no edit or delete controls (insert-only by RLS)', 'No match → empty state with Clear filters']
    }
  });
  AD.roleEdit = {}; AD.a.n = 25;
  ACT.adAuditMore = () => { AD.a.n += 25; render(false); };
  ACT.adRoleChange = (v, el) => {
    const a = ADMIN.admins.find(x => x.id === el.dataset.id); const before = a.role;
    if (before === 'super_admin' && ADMIN.admins.filter(x => x.role === 'super_admin' && x.active).length <= 1) { toast('Keep at least one active super admin', 'info'); return; }
    a.role = v; a.title = ADMIN.roles[v]; audit('admin.role', 'admin_users', a.email, ADMIN.roles[before], ADMIN.roles[v], ''); toast(`${a.name} is now ${ADMIN.roles[v]}`, 'admin_panel_settings');
  };
  ACT.adAdminActive = (id, el) => {
    const a = ADMIN.admins.find(x => x.id === id);
    if (!a.active) { a.active = true; audit('admin.activate', 'admin_users', a.email, 'inactive', 'active', ''); toast(`${a.name} can sign in again`, 'person'); return; }
    if (a.role === 'super_admin' && ADMIN.admins.filter(x => x.role === 'super_admin' && x.active).length <= 1) { toast('Keep at least one active super admin', 'info'); return; }
    ask({ title: `Deactivate ${a.name}?`, intro: 'They are signed out everywhere and can’t sign in. Their audit entries stay.', ok: 'Deactivate', danger: true, reasons: ['Left the team', 'Role change', 'Security concern', 'Other'],
      onOk: f => { a.active = false; audit('admin.deactivate', 'admin_users', a.email, 'active', 'inactive', `${f.reason}: ${f.note.trim()}`); toast(`${a.name} deactivated`, 'person_off'); } }, el);
  };
  MODALS.invite = () => {
    const f = AD.mf; const em = lc(f.email).trim();
    const err = !em ? 'Enter an email' : !/^[^\s@]+@fetchd\.in$/.test(em) ? 'Use a @fetchd.in email' : ADMIN.admins.some(a => a.email === em) ? 'Already an admin' : '';
    return { title: 'Invite admin', ok: { label: 'Send invite', act: 'adInviteOk', why: err || (!f.role ? 'Choose a role' : '') },
      body: `<div class="field"><label for="ad-i-email">Work email</label><input class="input ad-in" id="ad-i-email" type="text" inputmode="email" spellcheck="false" autocapitalize="off" value="${esc(f.email)}" data-model="ui.adm.mf.email" aria-invalid="${!!(err && f.email)}" placeholder="name@fetchd.in">${err && f.email ? `<span class="err">${icon('error')}${err}</span>` : '<span class="hint">They set a password and an authenticator app on first sign-in</span>'}</div>
        ${sel('ad-i-role', 'Role', 'ui.adm.mf.role', f.role, [['', 'Choose a role'], ...Object.entries(ADMIN.roles)])}
        <ul class="ad-list small body" style="margin-top:10px"><li>${icon('verified_user', '', 'font-size:18px')}<span><b>Verification agent</b>Verification queue and user profiles</span></li><li>${icon('support_agent', '', 'font-size:18px')}<span><b>Support agent</b>Gigs, disputes, SOS, refunds up to ${rs(ADMIN.local.supportRefundCap.value)}</span></li><li>${icon('account_balance', '', 'font-size:18px')}<span><b>Finance</b>Payments, refunds, wallets, second approvals</span></li><li>${icon('shield_person', '', 'font-size:18px')}<span><b>Super admin</b>Everything, including settings and admins</span></li></ul>` };
  };
  ACT.adInvite = (a, el) => openModal('invite', { mf: { email: '', role: '' } }, el);
  ACT.adInviteOk = () => {
    const f = AD.mf; const em = lc(f.email).trim(); const nm = em.split('@')[0].split('.').map(s => s[0].toUpperCase() + s.slice(1)).join(' ');
    ADMIN.admins.push({ id: 'inv' + ADMIN.admins.length, name: nm, ini: nm.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase(), email: em, role: f.role, title: ADMIN.roles[f.role], active: true, mfa: false, invite: true, last: null });
    audit('admin.invite', 'admin_users', em, '', ADMIN.roles[f.role], ''); AD.modal = null; toast(`Invite sent to ${em}`, 'send');
  };
})();
