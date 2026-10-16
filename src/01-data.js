/* =========================================================
   DATA — every fixture in the prototype lives here. Edit freely.
   Money is in whole rupees here for readability (the real app stores paise).
   Values marked sample:true stand in for [bracketed] settings that are not decided yet.
   ========================================================= */
const DATA = {
  city: 'Chennai',
  settings: {
    bookingFee: { value: 49, sample: true, label: 'Booking fee' },
    commissionPct: { value: 12, sample: true, label: 'Commission' },
    freeGigs: { value: 5, sample: true, label: 'Commission-free gigs for new Rookies' },
    cashCap: { value: 2000, sample: true, label: 'Cash cap' },
    cancelWindowHours: { value: 2, sample: true, label: 'Free cancellation window' },
    cancelFee: { value: 99, sample: true, label: 'Late cancellation fee' },
    rookieCancelHours: { value: 12, sample: true, label: 'Rookie penalty-free cancel window' },
    walletLimit: { value: 500, sample: true, label: 'Wallet negative limit' },
    maxRadiusKm: { value: 5, sample: true, label: 'On-site matching radius' },
    autoApproveRemoteH: { value: 72, sample: true, label: 'Remote auto-approve' },
    autoApproveOnsiteH: { value: 24, sample: true, label: 'On-site auto-complete' },
    maxRevisions: { value: 2, sample: true, label: 'Change rounds' },
    disputeWindowH: { value: 48, sample: true, label: 'Dispute window' },
    maxApplications: { value: 10, sample: true, label: 'Applications per gig' },
    strikeLimit: { value: 3, sample: true, label: 'Strikes before suspension' },
    otpAttempts: { value: 5, sample: false, label: 'Code attempts' },
    firstGigFeeWaiver: { value: true, sample: true, label: 'First gig booking fee waived (promo)' }
  },
  testOtp: '123456',
  returningPhone: '9840012345',
  groups: [
    { id: 'everyday', name: 'Everyday', color: 'var(--everyday)', ink: 'var(--everyday-ink)' },
    { id: 'trades', name: 'Skilled trades', color: 'var(--trades)', ink: 'var(--trades-ink)' },
    { id: 'tech', name: 'Tech', color: 'var(--tech)', ink: 'var(--tech-ink)' },
    { id: 'creative', name: 'Creative', color: 'var(--creative)', ink: 'var(--creative-ink)' }
  ],
  categories: [
    { id: 'cleaning', name: 'Cleaning', group: 'everyday', icon: 'cleaning_services', pricing: ['fixed', 'hourly'], range: [500, 3000], min: 500, mode: 'instant', where: ['onsite'], needs: ['Background check'] },
    { id: 'carwash', name: 'Car wash', group: 'everyday', icon: 'local_car_wash', pricing: ['fixed'], range: [300, 1500], min: 300, mode: 'instant', where: ['onsite'], needs: ['Background check'] },
    { id: 'moving', name: 'Moving help', group: 'everyday', icon: 'local_shipping', pricing: ['fixed', 'hourly'], range: [400, 2500], min: 400, mode: 'instant', where: ['onsite'], needs: ['Background check'] },
    { id: 'errands', name: 'Errands', group: 'everyday', icon: 'directions_run', pricing: ['hourly', 'fixed'], range: [200, 1000], min: 200, mode: 'instant', where: ['onsite'], needs: ['Background check'] },
    { id: 'electrical', name: 'Electrician', group: 'trades', icon: 'electrical_services', pricing: ['inspect', 'fixed'], range: [300, 5000], min: 300, mode: 'instant', where: ['onsite'], needs: ['Licence', 'Background check'] },
    { id: 'plumbing', name: 'Plumber', group: 'trades', icon: 'plumbing', pricing: ['inspect', 'fixed'], range: [300, 4000], min: 300, mode: 'instant', where: ['onsite'], needs: ['Licence', 'Background check'] },
    { id: 'appliance', name: 'Appliance repair', group: 'trades', icon: 'kitchen', pricing: ['inspect'], range: [300, 4000], min: 300, mode: 'instant', where: ['onsite'], needs: ['Background check'] },
    { id: 'ac', name: 'AC service', group: 'trades', icon: 'ac_unit', pricing: ['fixed', 'inspect'], range: [499, 3500], min: 499, mode: 'instant', where: ['onsite'], needs: ['Licence', 'Background check'] },
    { id: 'websites', name: 'Websites', group: 'tech', icon: 'language', pricing: ['fixed'], range: [1500, 25000], min: 1500, mode: 'choose', where: ['remote'], needs: [] },
    { id: 'techhelp', name: 'Phone & PC help', group: 'tech', icon: 'devices', pricing: ['fixed', 'hourly'], range: [300, 2000], min: 300, mode: 'instant', where: ['onsite', 'remote'], needs: ['Background check (on-site)'] },
    { id: 'design', name: 'Logo & design', group: 'creative', icon: 'palette', pricing: ['fixed'], range: [500, 10000], min: 500, mode: 'choose', where: ['remote'], needs: [] },
    { id: 'photo', name: 'Photography', group: 'creative', icon: 'photo_camera', pricing: ['fixed', 'hourly'], range: [1500, 12000], min: 1500, mode: 'choose', where: ['onsite'], needs: ['Background check'] }
  ],
  /* Task templates: the "items" a Partner adds to a gig draft. mrp = struck-through original price when a promo applies. */
  tasks: [
    { id: 't-deep2', cat: 'cleaning', name: 'Deep clean · 2BHK', desc: 'Kitchen degreasing, 2 bathrooms, 2 bedrooms, hall and balcony. Fans and windows included.', price: 1799, mrp: 2199, duration: '6–7 h', type: 'fixed', popular: true, includes: ['Kitchen tiles, chimney outside and sink', 'Bathroom descaling', 'Fans, switchboards and windows'], prereq: ['Water and power on during the gig', 'Rookie brings supplies and vacuum'], addons: [{ id: 'a-fridge', name: 'Inside fridge', price: 249 }, { id: 'a-balc', name: 'Extra balcony', price: 199 }, { id: 'a-sofa', name: 'Sofa shampoo (3 seats)', price: 599 }] },
    { id: 't-bath', cat: 'cleaning', name: 'Bathroom deep clean', desc: 'Descaling, tiles, fittings and exhaust fan for one bathroom.', price: 499, duration: '1.5 h', type: 'fixed', popular: true, includes: ['Hard-water stain removal', 'Fittings and mirror'], prereq: ['Bathroom free for 2 hours'], addons: [{ id: 'a-bath2', name: 'Second bathroom', price: 449 }] },
    { id: 't-kitchen', cat: 'cleaning', name: 'Kitchen degrease', desc: 'Chimney outside, hob, tiles, cabinets outside and sink.', price: 899, duration: '3 h', type: 'fixed', includes: ['Hob and chimney exterior', 'Wall tiles up to 6 ft'], prereq: ['Empty the counters before the Rookie arrives'], addons: [{ id: 'a-chim', name: 'Chimney filter soak', price: 199 }] },
    { id: 't-wash', cat: 'carwash', name: 'Car wash & polish', desc: 'Foam wash, tyre shine, interior vacuum and dashboard polish at your parking spot.', price: 549, mrp: 699, duration: '1 h', type: 'fixed', popular: true, includes: ['Exterior foam wash', 'Interior vacuum'], prereq: ['Water tap within 15 m of the car'], addons: [{ id: 'a-car2', name: 'Second car', price: 449 }, { id: 'a-wax', name: 'Wax coat', price: 249 }] },
    { id: 't-bike', cat: 'carwash', name: 'Bike wash', desc: 'Foam wash, chain lube and polish for one two-wheeler.', price: 199, duration: '30 min', type: 'fixed', includes: ['Chain lube'], prereq: ['Water tap nearby'], addons: [{ id: 'a-bike2', name: 'Another bike', price: 179 }] },
    { id: 't-shift', cat: 'moving', name: 'Shifting help · 2 people', desc: 'Two Rookies to pack, carry and arrange furniture within the same building or nearby.', price: 1199, duration: '3 h', type: 'fixed', includes: ['2 Rookies', 'Packing tape and stretch wrap'], prereq: ['Vehicle not included', 'Lift booked if your building needs it'], addons: [{ id: 'a-hr', name: 'Extra hour', price: 349 }] },
    { id: 't-errand', cat: 'errands', name: 'Errand runner · per hour', desc: 'Bank queue, bill payments, pick-ups and drop-offs within 5 km.', price: 249, duration: 'per hour', type: 'hourly', includes: ['Minimum 1 hour, then billed per 15 min'], prereq: ['Purchases paid by you, not the Rookie'], addons: [] },
    { id: 't-fan', cat: 'electrical', name: 'Ceiling fan install', desc: 'Install or replace one ceiling fan, including the regulator connection.', price: 349, duration: '45 min', type: 'fixed', popular: true, includes: ['Mounting and wiring', 'Test run'], prereq: ['Fan and down-rod ready', 'Ladder available or Rookie brings one'], addons: [{ id: 'a-fan2', name: 'Each extra fan', price: 299 }, { id: 'a-reg', name: 'Regulator swap', price: 99 }] },
    { id: 't-inspect-e', cat: 'electrical', name: 'Electrical inspection visit', desc: 'An electrician checks the fault and sends a quote. The visit fee counts towards the final price.', price: 199, duration: '30 min visit', type: 'inspect', includes: ['Fault diagnosis', 'Written quote in the app'], prereq: ['Main switch reachable'], addons: [] },
    { id: 't-tap', cat: 'plumbing', name: 'Leaking tap fix', desc: 'Washer or cartridge replacement for one tap.', price: 299, duration: '30 min', type: 'fixed', includes: ['Washer replacement'], prereq: ['Main valve accessible'], addons: [{ id: 'a-tap2', name: 'Each extra tap', price: 199 }] },
    { id: 't-inspect-p', cat: 'plumbing', name: 'Plumbing inspection visit', desc: 'For blockages and leaks you cannot see. Visit fee counts towards the quote.', price: 199, duration: '30 min visit', type: 'inspect', includes: ['Leak or blockage check', 'Quote in the app'], prereq: [], addons: [] },
    { id: 't-ac', cat: 'ac', name: 'Split AC service', desc: 'Jet wash of filters and coil, drain line check and gas pressure check.', price: 549, mrp: 799, duration: '1 h', type: 'fixed', popular: true, includes: ['Indoor + outdoor unit clean', 'Gas pressure check'], prereq: ['Outdoor unit reachable safely'], addons: [{ id: 'a-ac2', name: 'Each extra AC', price: 449 }] },
    { id: 't-wm', cat: 'appliance', name: 'Washing machine repair visit', desc: 'Diagnosis for any brand. Visit fee counts towards the repair quote.', price: 249, duration: '45 min visit', type: 'inspect', includes: ['Diagnosis', 'Quote with parts'], prereq: ['Machine unplugged and accessible'], addons: [] },
    { id: 't-phone', cat: 'techhelp', name: 'New phone setup', desc: 'Move contacts, photos and WhatsApp, set up UPI and Google account backups.', price: 399, duration: '1 h', type: 'fixed', includes: ['Data transfer', 'Backup setup'], prereq: ['Both phones charged above 50%'], addons: [{ id: 'a-print', name: 'Printer setup', price: 249 }] },
    { id: 't-wifi', cat: 'techhelp', name: 'Wi-Fi & router setup', desc: 'Router placement, mesh pairing and parental controls.', price: 499, duration: '1 h', type: 'fixed', includes: ['Speed test before and after'], prereq: ['Broadband already active'], addons: [] },
    { id: 't-site', cat: 'websites', name: 'Small business website', desc: '5-page website with WhatsApp button, Google Maps and contact form.', price: 6999, duration: '5 days', type: 'fixed', includes: ['5 pages', 'Mobile friendly', '1 month of fixes'], prereq: ['You share logo, photos and text'], addons: [{ id: 'a-shop', name: 'Online payments (Razorpay)', price: 1999 }, { id: 'a-ta', name: 'Tamil version', price: 1499 }] },
    { id: 't-logo', cat: 'design', name: 'Logo design', desc: '3 logo concepts, then 2 rounds of changes on your pick.', price: 1499, mrp: 1999, duration: '3 days', type: 'fixed', popular: true, includes: ['3 concepts', 'PNG, SVG and PDF files'], prereq: ['Business name and a short brief'], addons: [{ id: 'a-card', name: 'Visiting card', price: 499 }, { id: 'a-social', name: 'Social media kit', price: 799 }] },
    { id: 't-posts', cat: 'design', name: 'Festival social posts · 10', desc: 'Ten branded posts for Instagram and WhatsApp status, in English or Tamil.', price: 1999, duration: '2 days', type: 'fixed', includes: ['10 posts', 'Editable files'], prereq: ['Logo and brand colours'], addons: [] },
    { id: 't-event', cat: 'photo', name: 'Event photography · 3 h', desc: 'Birthday, house-warming or small function. 150+ edited photos.', price: 4999, duration: '3 h + 2 days edit', type: 'fixed', includes: ['150+ edited photos', 'Online gallery'], prereq: ['Venue address and timing'], addons: [{ id: 'a-reel', name: 'Highlight reel (60 s)', price: 1499 }] }
  ],
  rookies: [
    { id: 'rk-arun', name: 'Arun Kumar', ini: 'AK', tone: 'trades', area: 'Velachery', km: 1.2, rating: 4.8, gigs: 32, since: 'Jun 2026', cats: ['electrical', 'ac', 'appliance', 'techhelp'], badges: ['ID verified', 'Background checked', 'Licensed electrician'], langs: ['Tamil', 'English'], bio: 'Licensed electrician for 6 years. I carry my own tools and always test before I leave.', reviews: [{ by: 'Priya R.', stars: 5, text: 'Fixed 3 fans in an hour and cleaned up after.' }, { by: 'Kumar Stores', stars: 5, text: 'Explained the wiring issue clearly. Fair quote.' }], work: ['Fan installs', 'Inverter wiring', 'AC service'], response: 'Usually accepts in 4 min' },
    { id: 'rk-selvi', name: 'Selvi M.', ini: 'SM', tone: 'everyday', area: 'Adyar', km: 2.6, rating: 4.9, gigs: 58, since: 'May 2026', cats: ['cleaning', 'moving'], badges: ['ID verified', 'Background checked'], langs: ['Tamil'], bio: 'Deep cleaning is my speciality. I bring eco-friendly supplies and a vacuum.', reviews: [{ by: 'Meena S.', stars: 5, text: 'Kitchen looks brand new.' }, { by: 'Ravi T.', stars: 4, text: 'Very thorough, took a bit longer than planned.' }], work: ['2BHK deep cleans', 'Move-in cleaning'], response: 'Usually accepts in 6 min' },
    { id: 'rk-karthik', name: 'Karthik V.', ini: 'KV', tone: 'everyday', area: 'Velachery', km: 0.8, rating: 4.7, gigs: 41, since: 'Jul 2026', cats: ['carwash', 'errands', 'moving'], badges: ['ID verified', 'Background checked'], langs: ['Tamil', 'English'], bio: 'College student. Car and bike washes on weekends, errands on weekdays.', reviews: [{ by: 'Anitha V.', stars: 5, text: 'Car shines. On time.' }], work: ['Car wash', 'Errands'], response: 'Usually accepts in 3 min' },
    { id: 'rk-divya', name: 'Divya S.', ini: 'DS', tone: 'tech', area: 'Remote · Coimbatore', km: null, rating: 4.9, gigs: 27, since: 'Jun 2026', cats: ['websites', 'design', 'techhelp'], badges: ['ID verified', 'Portfolio reviewed'], langs: ['Tamil', 'English'], bio: 'Web designer. Shopify, WordPress and simple static sites for small shops.', reviews: [{ by: 'Lakshmi Textiles', stars: 5, text: 'Our store was live in 4 days.' }], work: ['Shop websites', 'Logos'], response: 'Replies in about 1 h' },
    { id: 'rk-nisha', name: 'Nisha P.', ini: 'NP', tone: 'creative', area: 'Anna Nagar', km: 7.4, rating: 4.8, gigs: 19, since: 'Aug 2026', cats: ['photo', 'design'], badges: ['ID verified', 'Background checked', 'Portfolio reviewed'], langs: ['Tamil', 'English', 'Hindi'], bio: 'Event and product photographer. Natural light, quick edits.', reviews: [{ by: 'Sundar M.', stars: 5, text: 'Lovely house-warming photos.' }], work: ['Events', 'Product shoots'], response: 'Replies in about 30 min' },
    { id: 'rk-farhan', name: 'Farhan A.', ini: 'FA', tone: 'creative', area: 'Remote · Bengaluru', km: null, rating: 4.6, gigs: 9, since: 'Sep 2026', cats: ['design', 'websites'], badges: ['ID verified', 'Portfolio reviewed'], langs: ['English', 'Hindi', 'Urdu'], bio: 'Brand designer. Clean, modern logos and packaging for food brands.', reviews: [{ by: 'Chai Point Adyar', stars: 5, text: 'Got exactly the look we wanted.' }, { by: 'Ravi T.', stars: 4, text: 'Good work, a day late on round two.' }], work: ['Food logos', 'Menu cards'], response: 'Replies in about 2 h' },
    { id: 'rk-murugan', name: 'Murugan K.', ini: 'MK', tone: 'trades', area: 'Guindy', km: 4.1, rating: 4.5, gigs: 12, since: 'Sep 2026', cats: ['plumbing', 'appliance'], badges: ['ID verified', 'Background checked', 'Licensed plumber'], langs: ['Tamil'], bio: 'Plumber and washing machine technician.', reviews: [{ by: 'Meena S.', stars: 4, text: 'Fixed the leak quickly.' }], work: ['Leaks', 'Blockages', 'Washing machines'], response: 'Usually accepts in 8 min' }
  ],
  /* Which areas have verified Rookies for which categories. A draft whose category isn't covered at the chosen area hits "cannot fulfil". */
  coverage: {
    'Velachery': ['cleaning', 'carwash', 'moving', 'errands', 'electrical', 'plumbing', 'appliance', 'ac', 'techhelp', 'photo'],
    'Adyar': ['cleaning', 'carwash', 'moving', 'electrical', 'plumbing', 'ac', 'techhelp'],
    'Mylapore': ['cleaning', 'carwash', 'electrical', 'ac', 'techhelp'],
    'T. Nagar': ['cleaning', 'carwash', 'errands', 'electrical', 'plumbing', 'ac', 'photo'],
    'Anna Nagar': ['cleaning', 'electrical', 'plumbing', 'photo'],
    'Tambaram': ['cleaning', 'carwash'],
    'Coimbatore': []
  },
  areas: [
    { name: 'Velachery', pin: '600042' }, { name: 'Adyar', pin: '600020' }, { name: 'Mylapore', pin: '600004' },
    { name: 'T. Nagar', pin: '600017' }, { name: 'Anna Nagar', pin: '600040' }, { name: 'Tambaram', pin: '600045' },
    { name: 'Coimbatore', pin: '641002', outside: true }
  ],
  addresses: [
    { id: 'ad-home', label: 'Home', line: 'Flat 3B, Lotus Apartments, 14 2nd Main Rd', area: 'Velachery', pin: '600042' },
    { id: 'ad-parents', label: 'Parents', line: '22 Kalakshetra Rd, Thiruvanmiyur side', area: 'Adyar', pin: '600020' }
  ],
  promos: [
    { id: 'pr-first', kick: 'New on Fetchd', title: 'First gig, no booking fee', sub: 'Paid gigs are held safely until the work is done.', bg: 'linear-gradient(135deg,#1B2430 0%,#2E3F55 100%)', ink: '#F7F5EF', icon: 'verified_user' },
    { id: 'pr-ac', kick: 'Before the monsoon', title: 'AC service from ₹549', sub: 'Was ₹799. Licensed technicians near you.', bg: 'linear-gradient(135deg,#F2994A 0%,#F7C78E 100%)', ink: '#1B2430', icon: 'ac_unit', cat: 'ac' },
    { id: 'pr-logo', kick: 'For small shops', title: 'Logo in 3 days, ₹1,499', sub: 'Three concepts and two change rounds.', bg: 'linear-gradient(135deg,#FDE2EC 0%,#F9B9CF 100%)', ink: '#5B0F2E', icon: 'palette', cat: 'design' }
  ],
  slots: ['8:00 am', '10:00 am', '12:00 pm', '2:00 pm', '4:00 pm', '6:00 pm'],
  recentSearches: ['deep clean', 'fan install', 'logo'],
  popularSearches: ['AC service', 'Car wash', 'Tap leak', 'Website', 'Shifting help', 'Phone setup'],
  /* The Partner's existing gigs (for the Active gigs strip and My gigs) */
  partnerGigs: [
    { id: 'g-fans', title: 'Wire 3 ceiling fans', rookie: 'rk-arun', status: 'accepted', match: 'instant', when: 'Sat 17 Oct · 10:00 am', slotIdx: 1, amount: 1047, paid: 1096, cat: 'electrical', where: 'onsite', payment: 'online', area: 'Velachery', items: [{ taskId: 't-fan', qty: 3, addons: [] }], desc: 'Three new Crompton fans in the hall and 2 bedrooms. Down-rods and fans are ready; old fans are already removed.', photoCount: 2, startCode: '4821', doneCode: '7390', events: [['Thu 15 Oct, 6:12 pm', 'Paid ₹1,096, held safely'], ['Thu 15 Oct, 6:15 pm', 'Arun K. accepted']] },
    { id: 'g-logo', title: "Logo for Amma's Tiffin Centre", rookie: null, status: 'posted', match: 'choose', when: 'Due Thu 22 Oct', amount: 1499, cat: 'design', where: 'remote', payment: 'online', postedAt: 0, paid: 1548 },
    { id: 'g-site', title: 'Shop website for Lakshmi Textiles', rookie: 'rk-divya', status: 'submitted', match: 'choose', when: 'Due Sun 18 Oct', amount: 6999, paid: 7048, cat: 'websites', where: 'remote', payment: 'online', items: [{ taskId: 't-site', qty: 1, addons: [] }], desc: '5 pages: home, sarees, kurtis, about, contact. WhatsApp button and Google Maps for the Mylapore shop.', revisions: 0, deliveredH: 3, delivery: { note: 'All 5 pages are live on the preview link. Saree and kurti pages use your photos; prices are editable from the admin. Tell me any changes.', files: [['lakshmi-home.png', '1.2 MB'], ['lakshmi-sarees.png', '980 KB'], ['preview link', 'lakshmitextiles.fetchd.site']] }, events: [['Mon 12 Oct, 11:02 am', 'Paid ₹7,048, held safely'], ['Mon 12 Oct, 4:40 pm', 'You picked Divya S.'], ['Fri 16 Oct, 6:41 am', 'Divya delivered the work']] },
    { id: 'g-bath', title: 'Bathroom deep clean', rookie: 'rk-selvi', status: 'completed', match: 'instant', when: 'Sat 3 Oct · 10:00 am', amount: 499, paid: 49, cat: 'cleaning', where: 'onsite', payment: 'cash', area: 'Velachery', items: [{ taskId: 't-bath', qty: 1, addons: [] }], rated: 5, events: [['Sat 3 Oct, 11:46 am', 'Completed · ₹499 paid in cash']] },
    { id: 'g-ac', title: 'Split AC service', rookie: 'rk-arun', status: 'completed', match: 'instant', when: 'Sun 27 Sep · 12:00 pm', amount: 549, paid: 598, cat: 'ac', where: 'onsite', payment: 'online', area: 'Velachery', items: [{ taskId: 't-ac', qty: 1, addons: [] }], rated: 5, events: [['Sun 27 Sep, 1:05 pm', 'Completed · ₹549 released to Arun']] }
  ],
  /* Choose mode: the note each applicant sends with their application */
  applyNotes: {
    'rk-divya': 'I have done logos for two tiffin shops in Coimbatore. I can share 3 concepts by Monday, in English and Tamil lettering.',
    'rk-nisha': 'I would love to do a hand-drawn banana-leaf style. Happy to shoot photos of your dishes later too.',
    'rk-farhan': 'Clean, modern logo that works on your board, menu and WhatsApp. 3 concepts in 2 days.',
    'rk-arun': 'Free this weekend and close by. I bring my own tools.', 'rk-selvi': 'I can come with supplies and a vacuum.', 'rk-karthik': 'Near you, can do it this week.', 'rk-murugan': 'Experienced, can come early.'
  },
  pastRookies: ['rk-selvi', 'rk-karthik'],
  rookieFeed: [
    { id: 'f1', title: 'Fan regulator swap × 3', cat: 'electrical', area: 'Velachery', km: 1.2, when: 'Sat 17 Oct · 8:00 am', dayIdx: 1, slot: '8:00 am', durH: 1, price: 297, mode: 'instant', pay: 'cash', where: 'onsite', partner: 'Kavitha N.', prating: 4.7, desc: 'Old regulators buzz. New Anchor step regulators are bought and ready.', type: 'fixed' },
    { id: 'f2', title: 'Ceiling fan install × 2', cat: 'electrical', area: 'Velachery', km: 0.9, when: 'Sat 17 Oct · 10:00 am', dayIdx: 1, slot: '10:00 am', durH: 1.5, price: 648, mode: 'instant', pay: 'online', where: 'onsite', partner: 'Rahul S.', prating: 4.8, desc: 'Two Havells fans for a new flat. Hooks are in the ceiling; need wiring to the regulator.', type: 'fixed' },
    { id: 'f3', title: 'Slow laptop clean-up', cat: 'techhelp', area: 'Remote', km: null, when: 'Due in 2 days', dayIdx: 2, price: 499, mode: 'choose', pay: 'online', where: 'remote', partner: 'Fathima B.', prating: 5.0, desc: 'Windows laptop takes 5 minutes to start. Remove junk, update drivers, set up backups. Over a screen-share call.', type: 'fixed' },
    { id: 'f4', title: 'Split AC service', cat: 'ac', area: 'Adyar', km: 3.1, when: 'Sun 18 Oct · 12:00 pm', dayIdx: 2, slot: '12:00 pm', durH: 1, price: 549, mode: 'instant', pay: 'online', where: 'onsite', partner: 'Sundar M.', prating: 4.6, desc: '1.5 ton LG split AC in the bedroom, not cooling well. Ladder available.', type: 'fixed' },
    { id: 'f5', title: 'Inverter wiring check', cat: 'electrical', area: 'Guindy', km: 4.2, when: 'Today · 4:00 pm', dayIdx: 0, slot: '4:00 pm', durH: 1, price: 199, mode: 'instant', pay: 'online', where: 'onsite', inspect: true, partner: 'Joseph D.', prating: 4.9, desc: 'Inverter beeps and some sockets lose power during cuts. Check and quote.', type: 'inspect' },
    { id: 'f6', title: 'Office Wi-Fi and printer setup', cat: 'techhelp', area: 'T. Nagar', km: 4.6, when: 'Mon 19 Oct · 10:00 am', dayIdx: 3, slot: '10:00 am', durH: 2, price: 1200, mode: 'choose', pay: 'online', where: 'onsite', partner: 'Sri Balaji Traders', prating: 4.5, desc: 'Small office, 6 laptops. New mesh router and a network printer to set up.', type: 'fixed' }
  ],
  /* Chat threads. Keys: a Rookie id (Partner side), 'partner:<name>' (Rookie side), or 'support' */
  chats: {
    'rk-arun': { gig: 'g-fans', msgs: [['them', 'Vanakkam! I have the Crompton fans list. Are the down-rods 12 inch?', 'Thu 6:20 pm'], ['me', 'Yes, all three are 12 inch. Fans are in the hall.', 'Thu 6:24 pm'], ['them', 'Super. I will bring a ladder. See you Saturday 10 am.', 'Thu 6:25 pm']] },
    'rk-divya': { gig: 'g-site', msgs: [['me', 'Sharing the logo and saree photos here.', 'Mon 4:50 pm'], ['them', 'Got them, thank you. I will use the maroon from your board for the buttons.', 'Mon 5:02 pm'], ['them', 'The site is ready for review. Preview link is in the delivery.', 'Fri 6:41 am']] },
    'rk-selvi': { gig: 'g-bath', msgs: [['them', 'Done madam, please check the bathroom.', 'Sat 3 Oct'], ['me', 'Looks great, thank you Selvi!', 'Sat 3 Oct']] },
    'partner:Priya R.': { gig: 'rg-fans', msgs: [['me', 'Vanakkam! I have the Crompton fans list. Are the down-rods 12 inch?', 'Thu 6:20 pm'], ['them', 'Yes, all three are 12 inch. Fans are in the hall.', 'Thu 6:24 pm'], ['me', 'Super. I will bring a ladder. See you Saturday 10 am.', 'Thu 6:25 pm']] },
    'partner:Meena S.': { gig: 'rg-fan2', msgs: [['them', 'Thank you Arun, both fans are working well.', 'Mon 12 Oct']] },
    'support': { msgs: [['them', 'Hi, this is Fetchd support. How can we help? A person replies within 10 minutes, 8 am to 10 pm.', 'Now']] }
  },
  chatReplies: ['Okay, noted.', 'Sure, I will check and tell you.', 'Thank you!', 'On the way, reaching in 10 minutes.', 'Can you share a photo?'],
  notifications: [
    { id: 'n1', mode: 'partner', icon: 'inventory_2', title: 'Divya delivered your website', body: 'Review it within 72 h or it is approved automatically.', at: '6:41 am', unread: true, go: 'p-delivery', gig: 'g-site' },
    { id: 'n2', mode: 'partner', icon: 'event', title: 'Reminder: Arun comes tomorrow at 10 am', body: 'Wire 3 ceiling fans · keep the fans and down-rods ready.', at: 'Yesterday', unread: true, go: 'p-gig', gig: 'g-fans' },
    { id: 'n3', mode: 'partner', icon: 'how_to_reg', title: '3 Rookies applied for your logo gig', body: 'Compare their profiles and pick one.', at: 'Yesterday', unread: false, go: 'p-waiting', gig: 'g-logo' },
    { id: 'n4', mode: 'partner', icon: 'local_offer', title: 'AC service from ₹549 this week', body: 'Was ₹799. Licensed technicians near Velachery.', at: 'Tue', unread: false, go: 'p-category', catset: 'ac' },
    { id: 'n5', mode: 'rookie', icon: 'bolt', title: 'New gig 0.9 km away · ₹648', body: 'Ceiling fan install × 2, Sat 17 Oct 10:00 am. First to accept gets it.', at: '9:30 am', unread: true, go: 'r-gig', feed: 'f2' },
    { id: 'n6', mode: 'rookie', icon: 'event', title: 'Tomorrow 10 am: Wire 3 ceiling fans', body: 'Tap "On my way" when you leave. Priya R., Velachery.', at: 'Yesterday', unread: true, go: 'r-gig', rg: 'rg-fans' },
    { id: 'n7', mode: 'rookie', icon: 'account_balance', title: '₹484 sent to your bank', body: 'Split AC service · HDFC ···· 4821.', at: '28 Sep', unread: false, go: 'r-earnings' }
  ],
  faq: [
    { q: 'When is my money released to the Rookie?', a: 'Online payments are held by Fetchd until you give the completion code or tap Confirm done. Remote work is released when you approve it, or automatically 72 hours after delivery.', tag: 'Payments' },
    { q: 'How do I cancel a gig?', a: 'Open the gig and tap ⋯. Cancelling more than 2 hours before the start is free. Closer to the start, or once the Rookie is on the way, a ₹99 fee goes to the Rookie.', tag: 'Gigs' },
    { q: 'Why can\'t I share my phone number in chat?', a: 'To keep both sides safe, numbers, emails and links are hidden in chat. Use the Call button: it connects you through a masked number.', tag: 'Safety' },
    { q: 'What does the start code do?', a: 'It proves the Rookie is at your door. Work, the timer and the payment only start once they enter it. Never share it over a call.', tag: 'Gigs' },
    { q: 'How are Rookies verified?', a: 'Every Rookie passes Aadhaar KYC, a selfie check and a bank name match. On-site Rookies also pass a background check, and trades need an approved licence.', tag: 'Safety' },
    { q: 'I was charged but my gig is not posted', a: 'If your bank took the money, the gig posts as soon as the payment confirms, or the money returns in 5–7 working days. You are never charged twice.', tag: 'Payments' },
    { q: 'How do strikes work for Rookies?', a: 'Cancelling within 12 hours of a gig or not showing up gives a strike. 3 strikes in 30 days pauses the account until support reviews it. You can appeal each strike.', tag: 'Rookies' }
  ],
  /* The demo Rookie's own gigs (Arun). Statuses follow gig-rules §1 */
  rookieGigs: [
    { id: 'rg-fans', title: 'Wire 3 ceiling fans', cat: 'electrical', partner: 'Priya R.', prating: 4.9, area: 'Velachery', address: 'Flat 3B, Lotus Apartments, 14 2nd Main Rd, Velachery 600042', when: 'Sat 17 Oct · 10:00 am', dayIdx: 1, slot: '10:00 am', durH: 2.5, amount: 1047, pay: 'online', where: 'onsite', type: 'fixed', status: 'accepted', startCode: '4821', doneCode: '7390', desc: 'Three new Crompton fans in the hall and 2 bedrooms. Down-rods and fans are ready; old fans are already removed.' },
    { id: 'rg-fan2', title: 'Ceiling fan install × 2', cat: 'electrical', partner: 'Meena S.', prating: 4.8, area: 'Velachery', address: '9 Vijaya Nagar 3rd St, Velachery', when: 'Mon 12 Oct · 4:00 pm', amount: 648, pay: 'cash', where: 'onsite', type: 'fixed', status: 'completed', rated: 5 },
    { id: 'rg-ac', title: 'Split AC service', cat: 'ac', partner: 'Priya R.', prating: 4.9, area: 'Velachery', address: 'Flat 3B, Lotus Apartments, Velachery', when: 'Sun 27 Sep · 12:00 pm', amount: 549, pay: 'online', where: 'onsite', type: 'fixed', status: 'completed', rated: 5 }
  ],
  walletLedger: [
    ['Mon 12 Oct, 5:20 pm', 'Commission on cash gig · Ceiling fan install × 2', -77],
    ['Tue 13 Oct, 8:05 am', 'Top-up by UPI', 200]
  ],
  payouts: [
    ['Mon 28 Sep', 'Split AC service', 484, 'Settled to HDFC ···· 4821'],
    ['Mon 21 Sep', 'MCB replacement', 1056, 'Settled to HDFC ···· 4821'],
    ['Mon 14 Sep', 'Ceiling fan install', 308, 'Settled to HDFC ···· 4821']
  ],
};
