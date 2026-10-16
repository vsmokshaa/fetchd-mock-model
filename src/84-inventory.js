/* =========================================================
   GENERATED from docs/screen-inventory.md by scripts/gen-inventory.mjs. Do not edit by hand.
   Documented entry points and exits per screen, shown in the spec panel as "Source: inventory".
   ========================================================= */
const INVENTORY = {
 "welcome": {
  "section": "Onboarding and account",
  "name": "Welcome (Hire someone / Earn with gigs)",
  "ref": "S1",
  "entries": "App launch",
  "exits": "login",
  "phase": "1"
 },
 "login": {
  "section": "Onboarding and account",
  "name": "Phone login, +91 and consent",
  "ref": "S2",
  "entries": "welcome",
  "exits": "otp",
  "phase": "1"
 },
 "otp": {
  "section": "Onboarding and account",
  "name": "OTP, 6 digits with resend timer",
  "ref": "S3",
  "entries": "login",
  "exits": "profile [first time] · p-home [returning Partner] · r-find [returning Rookie]",
  "phase": "1"
 },
 "profile": {
  "section": "Onboarding and account",
  "name": "Basic profile (name, email, photo, city)",
  "ref": "S4",
  "entries": "otp [first time]",
  "exits": "p-home [chose Hire] · r-intro [chose Earn]",
  "phase": "1"
 },
 "location": {
  "section": "Onboarding and account",
  "name": "Location: current location, saved addresses, search by area or pincode",
  "ref": "P19",
  "entries": "p-home header · p-where · r-area",
  "exits": "Returns to opener",
  "phase": "2"
 },
 "account": {
  "section": "Onboarding and account",
  "name": "Account, with the mode toggle",
  "ref": "S12",
  "entries": "Account tab",
  "exits": "location · help · r-intro [switch to Rookie before KYC] · r-find [switch, verified] · p-home",
  "phase": "1"
 },
 "notifications": {
  "section": "Onboarding and account",
  "name": "Notifications",
  "ref": "S11",
  "entries": "Bell icon",
  "exits": "The gig it refers to",
  "phase": "4"
 },
 "help": {
  "section": "Onboarding and account",
  "name": "Help, FAQ and grievance officer",
  "ref": "S14",
  "entries": "account",
  "exits": "Back",
  "phase": "4"
 },
 "p-home": {
  "section": "Partner · Home and browse",
  "name": "Home: search, category tiles, promo carousel, featured tasks with Add, active gigs, Book again, sticky draft bar",
  "ref": "P1",
  "entries": "Home tab · otp · profile",
  "exits": "p-search · p-category · sheet-task · p-rookie · p-draft · p-gig",
  "phase": "2"
 },
 "p-search": {
  "section": "Partner · Home and browse",
  "name": "Search: recent, popular, section chips, grouped results (tasks, categories, Rookies)",
  "ref": "P1",
  "entries": "p-home search bar",
  "exits": "sheet-task · p-category · p-rookie",
  "phase": "2"
 },
 "p-category": {
  "section": "Partner · Home and browse",
  "name": "Category: pricing types, typical range, task list with Add",
  "ref": "P2",
  "entries": "p-home tile · p-search",
  "exits": "sheet-task · p-draft",
  "phase": "2"
 },
 "sheet-task": {
  "section": "Partner · Home and browse",
  "name": "Task detail sheet: description, price, duration, what's included, prerequisites, Add to gig",
  "ref": "P2",
  "entries": "Any task row",
  "exits": "Returns to opener",
  "phase": "2"
 },
 "p-rookie": {
  "section": "Partner · Home and browse",
  "name": "Rookie profile (provider page): badges, rating, skills, reviews, past work",
  "ref": "P8 / R23",
  "entries": "p-search · Book again · applicants",
  "exits": "p-draft [Book again] · p-picked [Pick this Rookie]",
  "phase": "2"
 },
 "p-draft": {
  "section": "Partner · Home and browse",
  "name": "Gig draft (cart): tasks, add-ons, quantity, minimum amount, Continue",
  "ref": "P2–P5",
  "entries": "Draft bar · p-category",
  "exits": "p-details [valid] · cannot-fulfil [no Rookie covers it] · sheet-min [under minimum]",
  "phase": "2"
 },
 "p-details": {
  "section": "Partner · Post and book",
  "name": "Details: title, description, gig photos (camera or file, preview, replace or remove), remote / on-site",
  "ref": "P3",
  "entries": "p-draft",
  "exits": "p-where [photos required for on-site: at least 1]",
  "phase": "2"
 },
 "p-where": {
  "section": "Partner · Post and book",
  "name": "Where and when: address, date and time, length 1–7 days, milestones if longer than 1 day",
  "ref": "P4",
  "entries": "p-details",
  "exits": "location · sheet-slot · p-price",
  "phase": "2"
 },
 "sheet-slot": {
  "section": "Partner · Post and book",
  "name": "Date and time sheet",
  "ref": "P4",
  "entries": "p-where · p-review",
  "exits": "Returns to opener",
  "phase": "2"
 },
 "p-price": {
  "section": "Partner · Post and book",
  "name": "Price: pricing type, amount or rate, match mode Instant / Choose, payment Online / Cash",
  "ref": "P5",
  "entries": "p-where",
  "exits": "p-review [valid] · sheet-cash [cash over cap or remote]",
  "phase": "2"
 },
 "p-review": {
  "section": "Partner · Post and book",
  "name": "Review and book: Partner details form, address, slot, payment, consent, price breakdown, \"Book · ₹total\"",
  "ref": "P6",
  "entries": "p-price",
  "exits": "sheet-pay · p-rookie-first [Book again for a known Rookie]",
  "phase": "3"
 },
 "sheet-pay": {
  "section": "Partner · Post and book",
  "name": "Razorpay checkout (fixture: UPI, card, netbanking)",
  "ref": "P6",
  "entries": "p-review",
  "exits": "p-waiting [paid] · pay-failed [failed]",
  "phase": "3"
 },
 "pay-failed": {
  "section": "Partner · Post and book",
  "name": "Payment failed or pending, with a retry that checks the order first",
  "ref": "P6",
  "entries": "sheet-pay",
  "exits": "sheet-pay · p-review",
  "phase": "3"
 },
 "cannot-fulfil": {
  "section": "Partner · Post and book",
  "name": "No Rookie covers this area or category: change area or date, or notify me",
  "ref": "P7",
  "entries": "p-draft · p-waiting [expired]",
  "exits": "location · p-where · p-home",
  "phase": "2"
 },
 "p-waiting": {
  "section": "Partner · After booking",
  "name": "Finding a Rookie (Instant) or applicant list (Choose)",
  "ref": "P7",
  "entries": "sheet-pay",
  "exits": "p-rookie (applicant) · p-gig [accepted] · cannot-fulfil [no one in time]",
  "phase": "2"
 },
 "p-gig": {
  "section": "Partner · After booking",
  "name": "Gig detail: status bar and actions by status",
  "ref": "S5",
  "entries": "p-waiting · My gigs",
  "exits": "p-track · p-start · p-working · p-done · p-delivery · chat",
  "phase": "2"
 },
 "p-track": {
  "section": "Partner · After booking",
  "name": "Rookie on the way: map, ETA, call, chat",
  "ref": "P9",
  "entries": "p-gig [en route]",
  "exits": "p-start [arrived] · chat · sheet-call",
  "phase": "4"
 },
 "p-start": {
  "section": "Partner · After booking",
  "name": "Arrived: shows the start code",
  "ref": "P10",
  "entries": "p-track",
  "exits": "p-working [Rookie entered the code]",
  "phase": "2"
 },
 "p-working": {
  "section": "Partner · After booking",
  "name": "In progress: material, quote and extra-time requests as sheets",
  "ref": "P11–P13",
  "entries": "p-start",
  "exits": "sheet-material · sheet-quote · sheet-extra · p-done · sheet-sos",
  "phase": "2"
 },
 "p-done": {
  "section": "Partner · After booking",
  "name": "Completion code or Confirm done",
  "ref": "P15",
  "entries": "p-working [Rookie requested completion]",
  "exits": "p-rate · p-cash [cash gig] · p-dispute",
  "phase": "2"
 },
 "p-delivery": {
  "section": "Partner · After booking",
  "name": "Review delivery (remote): files, note, Approve / Request changes / Dispute",
  "ref": "P14",
  "entries": "p-gig [submitted]",
  "exits": "p-rate · p-dispute",
  "phase": "2"
 },
 "p-cash": {
  "section": "Partner · After booking",
  "name": "\"I paid ₹X in cash\"",
  "ref": "P16",
  "entries": "p-done [cash gig]",
  "exits": "p-rate",
  "phase": "3"
 },
 "p-rate": {
  "section": "Partner · After booking",
  "name": "Rate the Rookie",
  "ref": "S8",
  "entries": "p-done · p-delivery · p-cash",
  "exits": "p-receipt",
  "phase": "2"
 },
 "p-receipt": {
  "section": "Partner · After booking",
  "name": "Receipt, itemised with GST, download",
  "ref": "P18",
  "entries": "p-rate · My gigs",
  "exits": "p-home",
  "phase": "3"
 },
 "p-dispute": {
  "section": "Partner · After booking",
  "name": "Raise a dispute, then dispute status",
  "ref": "S9 / S10",
  "entries": "p-done · p-delivery",
  "exits": "p-gig",
  "phase": "4"
 },
 "p-mygigs": {
  "section": "Partner · After booking",
  "name": "My gigs: Active and Past, filter by status",
  "ref": "P17",
  "entries": "My gigs tab",
  "exits": "p-gig · p-receipt",
  "phase": "2"
 },
 "r-intro": {
  "section": "Rookie",
  "name": "Rookie intro: what's needed, time estimate",
  "ref": "R1",
  "entries": "profile · account [before KYC]",
  "exits": "r-skills",
  "phase": "2"
 },
 "r-skills": {
  "section": "Rookie",
  "name": "Pick skills (multi-select; Continue disabled until 1 is picked)",
  "ref": "R2",
  "entries": "r-intro",
  "exits": "r-area",
  "phase": "2"
 },
 "r-area": {
  "section": "Rookie",
  "name": "Work area: remote only or on-site, map, radius",
  "ref": "R3",
  "entries": "r-skills",
  "exits": "location · r-status",
  "phase": "2"
 },
 "r-status": {
  "section": "Rookie",
  "name": "Verification status checklist; Start earning when complete",
  "ref": "R9",
  "entries": "r-area · any step",
  "exits": "r-kyc · r-selfie · r-bank · r-bgcheck · r-licence · r-find [all done]",
  "phase": "2"
 },
 "r-kyc": {
  "section": "Rookie",
  "name": "Aadhaar KYC: consent, provider flow, result (last 4 digits only)",
  "ref": "R4",
  "entries": "r-status",
  "exits": "r-status",
  "phase": "3"
 },
 "r-selfie": {
  "section": "Rookie",
  "name": "Selfie liveness check",
  "ref": "R5",
  "entries": "r-status",
  "exits": "r-status",
  "phase": "3"
 },
 "r-bank": {
  "section": "Rookie",
  "name": "PAN and bank, penny-drop name match",
  "ref": "R6",
  "entries": "r-status",
  "exits": "r-status",
  "phase": "3"
 },
 "r-bgcheck": {
  "section": "Rookie",
  "name": "Background check consent and status",
  "ref": "R7",
  "entries": "r-status [has on-site skills]",
  "exits": "r-status",
  "phase": "3"
 },
 "r-licence": {
  "section": "Rookie",
  "name": "Licence upload (camera or file, preview, replace or remove, number, expiry)",
  "ref": "R8",
  "entries": "r-status [has trade skills]",
  "exits": "r-status",
  "phase": "3"
 },
 "r-find": {
  "section": "Rookie",
  "name": "Find gigs: feed, filters sheet, list / map",
  "ref": "R10",
  "entries": "Find gigs tab",
  "exits": "r-gig · sheet-filters",
  "phase": "2"
 },
 "r-gig": {
  "section": "Rookie",
  "name": "Gig preview: area only, Accept (Instant) or Apply with note (Choose)",
  "ref": "R11",
  "entries": "r-find",
  "exits": "r-mygigs [booked or applied] · sheet-clash [dates overlap]",
  "phase": "2"
 },
 "r-mygigs": {
  "section": "Rookie",
  "name": "My gigs: Upcoming, Active, Past, Applied",
  "ref": "R12",
  "entries": "My gigs tab",
  "exits": "r-enroute · r-working · r-cash",
  "phase": "2"
 },
 "r-enroute": {
  "section": "Rookie",
  "name": "On my way: live location, maps link, I've arrived",
  "ref": "R13",
  "entries": "r-mygigs",
  "exits": "r-startotp",
  "phase": "4"
 },
 "r-startotp": {
  "section": "Rookie",
  "name": "Enter the start code, with attempts left",
  "ref": "R14",
  "entries": "r-enroute",
  "exits": "r-working [correct] · locked state [5 wrong]",
  "phase": "2"
 },
 "r-working": {
  "section": "Rookie",
  "name": "Working: timer, extra time, add material, send quote, request completion",
  "ref": "R15–R17",
  "entries": "r-startotp",
  "exits": "sheets · r-doneotp · r-submit [remote] · sheet-sos",
  "phase": "2"
 },
 "r-submit": {
  "section": "Rookie",
  "name": "Submit work (remote): files, note, milestone",
  "ref": "R18",
  "entries": "r-working",
  "exits": "r-mygigs",
  "phase": "2"
 },
 "r-doneotp": {
  "section": "Rookie",
  "name": "Enter the completion code",
  "ref": "R19",
  "entries": "r-working",
  "exits": "r-earnings · r-cash [cash gig]",
  "phase": "2"
 },
 "r-cash": {
  "section": "Rookie",
  "name": "\"I received ₹X in cash\"",
  "ref": "R20",
  "entries": "r-doneotp",
  "exits": "r-earnings",
  "phase": "3"
 },
 "r-earnings": {
  "section": "Rookie",
  "name": "Earnings: week and month, held, released, payouts",
  "ref": "R21",
  "entries": "Earnings tab",
  "exits": "r-wallet",
  "phase": "3"
 },
 "r-wallet": {
  "section": "Rookie",
  "name": "Wallet: cash commission ledger and top-up",
  "ref": "R22",
  "entries": "r-earnings",
  "exits": "r-earnings",
  "phase": "3"
 },
 "r-strikes": {
  "section": "Rookie",
  "name": "Strikes and standing, with appeal",
  "ref": "R24",
  "entries": "account",
  "exits": "help",
  "phase": "2"
 },
 "chat": {
  "section": "Shared",
  "name": "Chat with masked call and video; banner when a message is blocked",
  "ref": "S6",
  "entries": "Messages tab · p-rookie · gig screens",
  "exits": "sheet-call",
  "phase": "4"
 },
 "sheet-call": {
  "section": "Shared",
  "name": "Call or video (masked)",
  "ref": "S7",
  "entries": "chat · p-track",
  "exits": "Returns to opener",
  "phase": "4"
 },
 "sheet-sos": {
  "section": "Shared",
  "name": "SOS: confirm, share location, call contact, alert admin",
  "ref": "S13",
  "entries": "p-working · r-working · r-enroute",
  "exits": "Returns to opener",
  "phase": "4"
 },
 "sheet-min": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Explains the minimum gig amount and suggests add-ons to reach it",
  "entries": "p-draft",
  "phase": "2"
 },
 "sheet-cash": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Explains why cash isn't allowed (remote gig, or over the [₹cash cap])",
  "entries": "p-price",
  "phase": "3"
 },
 "sheet-filters": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Feed filters",
  "entries": "r-find",
  "phase": "2"
 },
 "sheet-clash": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "You're already booked on these dates",
  "entries": "r-gig",
  "phase": "2"
 },
 "sheet-material": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Approve or decline a material cost, a quote or extra time",
  "entries": "p-working",
  "phase": "2"
 },
 "sheet-quote": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Approve or decline a material cost, a quote or extra time",
  "entries": "p-working",
  "phase": "2"
 },
 "sheet-extra": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Approve or decline a material cost, a quote or extra time",
  "entries": "p-working",
  "phase": "2"
 },
 "sheet-pick": {
  "section": "Other sheets (overlays, never in the back stack)",
  "name": "Confirms the pick (\"money already held\")",
  "entries": "p-rookie",
  "phase": "2"
 },
 "a-login": {
  "section": "Admin (web frame)",
  "name": "Admin login",
  "ref": "A1",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-dash": {
  "section": "Admin (web frame)",
  "name": "Dashboard",
  "ref": "A2",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-verify": {
  "section": "Admin (web frame)",
  "name": "Verification queue and detail",
  "ref": "A3–A4",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-users": {
  "section": "Admin (web frame)",
  "name": "Users and user detail",
  "ref": "A5–A6",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-gigs": {
  "section": "Admin (web frame)",
  "name": "Gigs and gig timeline",
  "ref": "A7–A8",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-disputes": {
  "section": "Admin (web frame)",
  "name": "Disputes and decision",
  "ref": "A9–A10",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-payments": {
  "section": "Admin (web frame)",
  "name": "Payments, refunds, failed payouts",
  "ref": "A11",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-wallets": {
  "section": "Admin (web frame)",
  "name": "Wallets (adjustment needs a second admin)",
  "ref": "A12",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-sos": {
  "section": "Admin (web frame)",
  "name": "SOS alerts",
  "ref": "A13",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-moderation": {
  "section": "Admin (web frame)",
  "name": "Content moderation",
  "ref": "A14",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-categories": {
  "section": "Admin (web frame)",
  "name": "Categories",
  "ref": "A15",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-settings": {
  "section": "Admin (web frame)",
  "name": "Settings",
  "ref": "A16",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-reports": {
  "section": "Admin (web frame)",
  "name": "Reports with CSV export",
  "ref": "A17",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "a-audit": {
  "section": "Admin (web frame)",
  "name": "Admin users and audit log",
  "ref": "A18",
  "phase": "4",
  "entries": "Admin sidebar"
 },
 "ref-flow": {
  "section": "Reference",
  "name": "Screen flow (SVG)"
 },
 "ref-decisions": {
  "section": "Reference",
  "name": "Decisions and open questions"
 },
 "ref-states": {
  "section": "Reference",
  "name": "States: loading, empty, error, offline, cannot fulfil, permission denied, suspended"
 }
};
