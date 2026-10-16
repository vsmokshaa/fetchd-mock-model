# Screen flows

There are three views of the flow. They agree with each other but have different levels of detail.

1. **Live, clickable:** the *Screen flow* reference page (`#/ref-flow`). It has 7 lanes, [guard] conditions and sheets drawn as overlays. Click any box to open that screen. Its edges come from `FLOW` in `src/80-ref.js`, and every screen's spec panel lists them under *Next in the flow* and *Comes from in the flow*.
2. **Approved list:** [screen-inventory.md](screen-inventory.md), with entry points and exits for each screen.
3. **Overview diagram:** the diagram below, copied from the inventory. GitHub renders Mermaid diagrams.

## Main journeys

| Journey | Start | Route (shared link) |
|---|---|---|
| Sign up and choose a mode | Welcome | `#/welcome` → `#/login` → `#/otp` (code 123456) → `#/profile` |
| Partner books a gig | Home | `#/p-home` → `#/p-category` → `#/p-draft` → `#/p-details` → `#/p-where` → `#/p-price` → `#/p-review` → pay sheet → `#/p-waiting` |
| Partner's gig after booking | Gig | `#/p-gig` → `#/p-track` → `#/p-start` → `#/p-working` → `#/p-done` → `#/p-rate` → `#/p-receipt` |
| Remote delivery | Gig | `#/p-gig` → `#/p-delivery` → `#/p-rate` (or `#/p-dispute`) |
| Rookie gets verified | Intro | `#/r-intro` → `#/r-skills` → `#/r-area` → `#/r-status` → `#/r-kyc`, `#/r-selfie`, `#/r-bank`, `#/r-bgcheck`, `#/r-licence` |
| Rookie works a gig | Find gigs | `#/r-find` → `#/r-gig` → `#/r-mygigs` → `#/r-enroute` → `#/r-startotp` → `#/r-working` → `#/r-doneotp` → `#/r-earnings` |
| Admin | Sign-in | `#/a-login` (code 246810) → `#/a-dash`, then the sidebar |
| States | Reference | `#/ref-states` opens each state live |

The dashed **Prototype control** boxes on gig screens play the other side, such as a Rookie accepting or a Partner paying, so one person can walk through a whole journey.

## Overview diagram (from the inventory)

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

