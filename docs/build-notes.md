# Fetchd prototype: build notes for Phases 4 and 5

The prototype is one HTML file: [fetchd-prototype.html](fetchd-prototype.html). It works offline except for the Google fonts and icons. It has 72 screens (66 app and admin screens plus 3 reference pages), 34 sheets and 49 numbered decisions. The sources are in `src/`.

## Phase 4: after booking, live gigs and the role-specific screens

**What was built**
- **Partner (11 screens):** gig detail, live tracking, start code, work in progress (material, quote and extra-time requests), finish code, remote delivery review with 2 rounds of changes, cash confirmation, rating, receipt (a real PDF download), dispute, and My gigs.
- **Rookie, getting verified (9 screens):** intro, skills, work area, the verification checklist, Aadhaar KYC (only the last 4 digits are kept), selfie check, PAN and bank with a ₹1 penny drop, background check, and licences.
- **Rookie, working (12 screens):** gig preview and booked gig, My gigs, on my way, start and finish codes, working, submit remote work, collect cash, earnings with instant payout, wallet top-up, and strikes with appeals.
- **Shared:** masked chat, masked voice and video calls, SOS, notifications, and Help with FAQ search and the grievance officer.
- **Admin web (14 pages):** sign-in, dashboard, verification queue, users, gigs, disputes with split decisions, payments and refunds, wallets with a second approval, live SOS, moderation, categories, settings, reports with CSV export, and admins with the audit log.

**What is real in the browser**
- Validation:
  - card numbers (Luhn check and expiry)
  - Aadhaar (Verhoeff checksum), PAN, IFSC, GSTIN and UPI formats
  - minimum lengths on change requests, disputes and appeals
- Contact blocking: chat and applications stop phone numbers, emails and links before they are sent.
- Files people pick: photos, bills, licences and submitted work all show a real preview.
- Downloads: the receipt is a real PDF, Admin reports export a real CSV, and the decisions list downloads as Markdown.
- Phone links: the 112 call link, mailto links and Google Maps directions all open for real.
- Admin and app share data:
  - A changed setting, such as the booking fee, shows up in phone prices.
  - A category switched off disappears from browse, search and Rookie skills.
  - An SOS pressed in the app appears in Admin › SOS alerts.
- Rules enforced as you tap: start and finish codes lock after 5 tries, "I'm on my way" opens only 3 hours before the start, overlapping gigs are blocked, a late Rookie cancellation adds a strike, and a cash amount mismatch opens a dispute.

**What is fixture**
- All people, gigs, chats, payouts, admin queues and reports are sample data.
- OTPs are fixed for testing: `123456` for KYC and `246810` for admin sign-in.
- Payment, KYC, penny drop, background check, calls and the selfie match are simulated, with no provider behind them.
- The dashed **Prototype control** boxes play the other person or skip time. They are not part of the app.
- The Tamil copy is a draft and covers only the Welcome screen.

## Phase 5: states and reference pages

**What was built**
- **States page:** loading, empty, error, offline, cannot fulfil, payment failed, permission denied, locked code and suspended. Each one opens live in the phone.
- **New screens:** an error screen (server error, timed out, gig gone) and a permission screen (camera, location, notifications).
- **Offline mode:** shows a banner on every phone screen. Buttons that need the server explain why they can't act instead of acting. Retry brings the app back online.
- **Screen flow:** an SVG map in 7 lanes. Conditions are in [brackets], sheets are drawn as overlays, and there is a legend. Click any box to open that screen.
- **Decisions and open questions:** 49 numbered items you can filter and search. Each screen's build spec links to its items.

**What is real:** the gallery picker on the permission screen, the Markdown download, the search and filters, and the offline blocking.

**What is fixture:** error ref codes, and the 2.5 s loading time on the States page.

## Open: needs an answer from you or the team

The numbers below match the Decisions page.
- **#1 Languages.** The docs say English only, but you asked for English and Tamil.
- **#2 Pilot city.** The prototype assumes Chennai.
- **#3 Admin sign-in.** The docs say phone OTP; the prototype uses email, password and an authenticator code.
- **#4 Business numbers.** The booking fee, commission, cash cap, fees and limits are all samples. The platform fee is still to be agreed.
- **#17 Video calls.** Is video in v1?
- **Data model gaps:** one document covering several trade skills, a table for appeals, a wallet adjustments table, and a content reports table.
- **Policy:** how long KYC data is kept, and the support agent's refund limit.
