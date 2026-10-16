# Fetchd prototype · screen inventory and flow map

These are the screens in the single-file prototype. **Ref** is the screen ID in the GigLoop docs (06-screens). **Phase** is the build phase from 07-backlog in which the screen ships:

- **1:** Foundations
- **2:** Core gig loop
- **3:** Payments and trust
- **4:** Comms and admin

The sidebar tags each screen with its phase, and every screen is clickable whatever its phase. Sheets open over the screen that opened them and are never added to the back stack.

How your brief's terms map to Fetchd:

| Your brief | In Fetchd |
|---|---|
| Cart | Gig draft: task templates plus add-ons, with a category minimum |
| Provider | Rookie |
| Required document | Gig photos (Partner) and licence or KYC (Rookie) |
| Patient or customer details | Partner details |
| Reports | Receipt and earnings statement |

## Onboarding and account

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| welcome | Welcome (Hire someone / Earn with gigs) | S1 | App launch | login | 1 |
| login | Phone login, +91 and consent | S2 | welcome | otp | 1 |
| otp | OTP, 6 digits with resend timer | S3 | login | profile [first time] · p-home [returning Partner] · r-find [returning Rookie] | 1 |
| profile | Basic profile (name, email, photo, city) | S4 | otp [first time] | p-home [chose Hire] · r-intro [chose Earn] | 1 |
| location | Location: current location, saved addresses, search by area or pincode | P19 | p-home header · p-where · r-area | Returns to opener | 2 |
| account | Account, with the mode toggle | S12 | Account tab | location · help · r-intro [switch to Rookie before KYC] · r-find [switch, verified] · p-home | 1 |
| notifications | Notifications | S11 | Bell icon | The gig it refers to | 4 |
| help | Help, FAQ and grievance officer | S14 | account | Back | 4 |

## Partner · Home and browse

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| p-home | Home: search, category tiles, promo carousel, featured tasks with Add, active gigs, Book again, sticky draft bar | P1 | Home tab · otp · profile | p-search · p-category · sheet-task · p-rookie · p-draft · p-gig | 2 |
| p-search | Search: recent, popular, section chips, grouped results (tasks, categories, Rookies) | P1 | p-home search bar | sheet-task · p-category · p-rookie | 2 |
| p-category | Category: pricing types, typical range, task list with Add | P2 | p-home tile · p-search | sheet-task · p-draft | 2 |
| sheet-task | Task detail sheet: description, price, duration, what's included, prerequisites, Add to gig | P2 | Any task row | Returns to opener | 2 |
| p-rookie | Rookie profile (provider page): badges, rating, skills, reviews, past work | P8 / R23 | p-search · Book again · applicants | p-draft [Book again] · p-picked [Pick this Rookie] | 2 |
| p-draft | Gig draft (cart): tasks, add-ons, quantity, minimum amount, Continue | P2–P5 | Draft bar · p-category | p-details [valid] · cannot-fulfil [no Rookie covers it] · sheet-min [under minimum] | 2 |

## Partner · Post and book

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| p-details | Details: title, description, gig photos (camera or file, preview, replace or remove), remote / on-site | P3 | p-draft | p-where [photos required for on-site: at least 1] | 2 |
| p-where | Where and when: address, date and time, length 1–7 days, milestones if longer than 1 day | P4 | p-details | location · sheet-slot · p-price | 2 |
| sheet-slot | Date and time sheet | P4 | p-where · p-review | Returns to opener | 2 |
| p-price | Price: pricing type, amount or rate, match mode Instant / Choose, payment Online / Cash | P5 | p-where | p-review [valid] · sheet-cash [cash over cap or remote] | 2 |
| p-review | Review and book: Partner details form, address, slot, payment, consent, price breakdown, "Book · ₹total" | P6 | p-price | sheet-pay · p-rookie-first [Book again for a known Rookie] | 3 |
| sheet-pay | Razorpay checkout (fixture: UPI, card, netbanking) | P6 | p-review | p-waiting [paid] · pay-failed [failed] | 3 |
| pay-failed | Payment failed or pending, with a retry that checks the order first | P6 | sheet-pay | sheet-pay · p-review | 3 |
| cannot-fulfil | No Rookie covers this area or category: change area or date, or notify me | P7 | p-draft · p-waiting [expired] | location · p-where · p-home | 2 |

## Partner · After booking

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| p-waiting | Finding a Rookie (Instant) or applicant list (Choose) | P7 | sheet-pay | p-rookie (applicant) · p-gig [accepted] · cannot-fulfil [no one in time] | 2 |
| p-gig | Gig detail: status bar and actions by status | S5 | p-waiting · My gigs | p-track · p-start · p-working · p-done · p-delivery · chat | 2 |
| p-track | Rookie on the way: map, ETA, call, chat | P9 | p-gig [en route] | p-start [arrived] · chat · sheet-call | 4 |
| p-start | Arrived: shows the start code | P10 | p-track | p-working [Rookie entered the code] | 2 |
| p-working | In progress: material, quote and extra-time requests as sheets | P11–P13 | p-start | sheet-material · sheet-quote · sheet-extra · p-done · sheet-sos | 2 |
| p-done | Completion code or Confirm done | P15 | p-working [Rookie requested completion] | p-rate · p-cash [cash gig] · p-dispute | 2 |
| p-delivery | Review delivery (remote): files, note, Approve / Request changes / Dispute | P14 | p-gig [submitted] | p-rate · p-dispute | 2 |
| p-cash | "I paid ₹X in cash" | P16 | p-done [cash gig] | p-rate | 3 |
| p-rate | Rate the Rookie | S8 | p-done · p-delivery · p-cash | p-receipt | 2 |
| p-receipt | Receipt, itemised with GST, download | P18 | p-rate · My gigs | p-home | 3 |
| p-dispute | Raise a dispute, then dispute status | S9 / S10 | p-done · p-delivery | p-gig | 4 |
| p-mygigs | My gigs: Active and Past, filter by status | P17 | My gigs tab | p-gig · p-receipt | 2 |

## Rookie

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| r-intro | Rookie intro: what's needed, time estimate | R1 | profile · account [before KYC] | r-skills | 2 |
| r-skills | Pick skills (multi-select; Continue disabled until 1 is picked) | R2 | r-intro | r-area | 2 |
| r-area | Work area: remote only or on-site, map, radius | R3 | r-skills | location · r-status | 2 |
| r-status | Verification status checklist; Start earning when complete | R9 | r-area · any step | r-kyc · r-selfie · r-bank · r-bgcheck · r-licence · r-find [all done] | 2 |
| r-kyc | Aadhaar KYC: consent, provider flow, result (last 4 digits only) | R4 | r-status | r-status | 3 |
| r-selfie | Selfie liveness check | R5 | r-status | r-status | 3 |
| r-bank | PAN and bank, penny-drop name match | R6 | r-status | r-status | 3 |
| r-bgcheck | Background check consent and status | R7 | r-status [has on-site skills] | r-status | 3 |
| r-licence | Licence upload (camera or file, preview, replace or remove, number, expiry) | R8 | r-status [has trade skills] | r-status | 3 |
| r-find | Find gigs: feed, filters sheet, list / map | R10 | Find gigs tab | r-gig · sheet-filters | 2 |
| r-gig | Gig preview: area only, Accept (Instant) or Apply with note (Choose) | R11 | r-find | r-mygigs [booked or applied] · sheet-clash [dates overlap] | 2 |
| r-mygigs | My gigs: Upcoming, Active, Past, Applied | R12 | My gigs tab | r-enroute · r-working · r-cash | 2 |
| r-enroute | On my way: live location, maps link, I've arrived | R13 | r-mygigs | r-startotp | 4 |
| r-startotp | Enter the start code, with attempts left | R14 | r-enroute | r-working [correct] · locked state [5 wrong] | 2 |
| r-working | Working: timer, extra time, add material, send quote, request completion | R15–R17 | r-startotp | sheets · r-doneotp · r-submit [remote] · sheet-sos | 2 |
| r-submit | Submit work (remote): files, note, milestone | R18 | r-working | r-mygigs | 2 |
| r-doneotp | Enter the completion code | R19 | r-working | r-earnings · r-cash [cash gig] | 2 |
| r-cash | "I received ₹X in cash" | R20 | r-doneotp | r-earnings | 3 |
| r-earnings | Earnings: week and month, held, released, payouts | R21 | Earnings tab | r-wallet | 3 |
| r-wallet | Wallet: cash commission ledger and top-up | R22 | r-earnings | r-earnings | 3 |
| r-strikes | Strikes and standing, with appeal | R24 | account | help | 2 |

## Shared

| ID | Name | Ref | Entry points | Exits | Phase |
|---|---|---|---|---|---|
| chat | Chat with masked call and video; banner when a message is blocked | S6 | Messages tab · p-rookie · gig screens | sheet-call | 4 |
| sheet-call | Call or video (masked) | S7 | chat · p-track | Returns to opener | 4 |
| sheet-sos | SOS: confirm, share location, call contact, alert admin | S13 | p-working · r-working · r-enroute | Returns to opener | 4 |

## Other sheets (overlays, never in the back stack)

| ID | What it does | Opened from | Phase |
|---|---|---|---|
| sheet-min | Explains the minimum gig amount and suggests add-ons to reach it | p-draft | 2 |
| sheet-cash | Explains why cash isn't allowed (remote gig, or over the [₹cash cap]) | p-price | 3 |
| sheet-filters | Feed filters | r-find | 2 |
| sheet-clash | You're already booked on these dates | r-gig | 2 |
| sheet-material / sheet-quote / sheet-extra | Approve or decline a material cost, a quote or extra time | p-working | 2 |
| sheet-pick | Confirms the pick ("money already held") | p-rookie | 2 |

## Admin (web frame)

| ID | Name | Ref | Phase |
|---|---|---|---|
| a-login | Admin login | A1 | 4 |
| a-dash | Dashboard | A2 | 4 |
| a-verify | Verification queue and detail | A3–A4 | 4 |
| a-users | Users and user detail | A5–A6 | 4 |
| a-gigs | Gigs and gig timeline | A7–A8 | 4 |
| a-disputes | Disputes and decision | A9–A10 | 4 |
| a-payments | Payments, refunds, failed payouts | A11 | 4 |
| a-wallets | Wallets (adjustment needs a second admin) | A12 | 4 |
| a-sos | SOS alerts | A13 | 4 |
| a-moderation | Content moderation | A14 | 4 |
| a-categories | Categories | A15 | 4 |
| a-settings | Settings | A16 | 4 |
| a-reports | Reports with CSV export | A17 | 4 |
| a-audit | Admin users and audit log | A18 | 4 |

All admin screens are reached from the admin sidebar.

## Reference

| ID | Name |
|---|---|
| ref-flow | Screen flow (SVG) |
| ref-decisions | Decisions and open questions |
| ref-states | States: loading, empty, error, offline, cannot fulfil, permission denied, suspended |

## Flow map

```mermaid
flowchart LR
  welcome --> login --> otp
  otp -->|first time| profile
  otp -->|returning Partner| pHome
  otp -->|returning Rookie| rFind
  profile -->|Hire| pHome
  profile -->|Earn| rIntro

  subgraph Partner
    pHome[p-home] --> pSearch[p-search] & pCat[p-category]
    pSearch & pCat -.sheet.-> task((sheet-task))
    pHome --> pRookie[p-rookie]
    task --> pDraft[p-draft]
    pDraft -->|under minimum| min((sheet-min))
    pDraft -->|no Rookie covers area| cant[cannot-fulfil]
    pDraft -->|valid| pDet[p-details]
    pDet -->|on-site needs 1 photo| pWhere[p-where]
    pWhere -.-> loc((location)) & slot((sheet-slot))
    pWhere --> pPrice[p-price]
    pPrice -->|cash over cap or remote| cashS((sheet-cash))
    pPrice --> pReview[p-review]
    pReview -->|form + slot + consent valid| pay((sheet-pay))
    pay -->|failed| fail[pay-failed]
    pay -->|paid| wait[p-waiting]
    wait -->|Choose| pRookie
    pRookie -->|Pick| gig[p-gig]
    wait -->|Instant accepted| gig
    wait -->|expired| cant
    gig -->|on-site| track[p-track] --> start[p-start] --> work[p-working] --> done[p-done]
    gig -->|remote, submitted| deliv[p-delivery]
    done -->|cash gig| pcash[p-cash]
    done & deliv & pcash --> rate[p-rate] --> receipt[p-receipt]
    done & deliv -.dispute.-> disp[p-dispute]
  end

  subgraph Rookie
    rIntro[r-intro] --> skills[r-skills] -->|1+ skill| area[r-area] --> status[r-status]
    status --> kyc[r-kyc] & selfie[r-selfie] & bank[r-bank]
    status -->|has on-site skill| bg[r-bgcheck]
    status -->|has trade skill| lic[r-licence]
    status -->|all steps done| rFind[r-find]
    rFind --> rGig[r-gig]
    rGig -->|dates overlap| clash((sheet-clash))
    rGig -->|Instant: accept / Choose: apply| rMy[r-mygigs]
    rMy --> enr[r-enroute] --> sotp[r-startotp] -->|code correct| rWork[r-working]
    rWork -->|remote| sub[r-submit]
    rWork -->|on-site| dotp[r-doneotp]
    dotp -->|cash gig| rcash[r-cash]
    dotp & rcash --> earn[r-earnings] --> wal[r-wallet]
  end
```

## Defaults I picked, to log as open questions

1. **Gig draft as the cart.** One gig per draft, built from task templates with add-ons. The docs have no multi-task cart.
2. **Minimum gig amount per category.** This is the typical range minimum from Settings, still a [bracketed] value.
3. **Gig photos.** At least 1 is required for on-site gigs, optional for remote. The docs don't say.
4. **Promo carousel.** There is no promo in the docs, so it shows a first-gig booking-fee waiver. The value is [₹__].
5. **Languages.** English, with a Tamil toggle on Welcome. The docs say English only in v1; you asked for Tamil.
6. **City.** Chennai, used for fixtures.
7. **Admin.** It opens in a browser frame, not the phone.
