/* =========================================================
   DEVELOPER HANDOFF — what each screen needs from a real backend.
   Checked against the GigLoop docs in D:\Fetchd\pdf (16 Oct 2026). Two kinds of item:
     doc(text, cite)  verified: the docs say this; cite names the doc and section, e.g.
                      "04-gig-rules §2" (numbered sections), "05-data-model · Money" or
                      "08-integrations · Razorpay" (named sections), "06-screens P6" (screen ID),
                      "07-backlog Phase 3". Table, column, function and bucket names are the docs' own.
     'plain string'   still inferred: the docs do not cover it (usually a prototype default or a
                      data-model gap); confirm before building.
   The explorer shows a "Docs" label with the citation, or the "Inferred" label.
   The prototype itself makes no network calls and stores nothing outside the open tab.
   ========================================================= */
const doc = (text, cite) => ({ text, doc: cite });
const BACKEND = {
  // Onboarding and account
  'welcome': [
    doc('i18n translation files in both apps; English only in v1, built so more languages need no code change (Tamil draft is decision #1)', '03-requirements §1, §9; 07-backlog Phase 1')],
  'login': [
    doc('Supabase Auth phone provider with a Send SMS hook (Edge Function) that sends the OTP through the MSG91 OTP API on a DLT-registered template', '08-integrations · MSG91; 07-backlog Phase 1'),
    doc('Rate limits on the OTP endpoint before go-live', '07-backlog Phase 5'),
    doc('Consent checkbox for terms and privacy at sign-up', '06-screens S2; 03-requirements §9'),
    'Where the accepted terms and privacy version is stored: no consent column or table in 05-data-model'],
  'otp': [
    doc('Verify the 6-digit OTP with Supabase Auth, which issues the session; user ID is auth.users.id', '06-screens S3; 05-data-model · Users'),
    doc('Returning user: profiles row by phone (unique, E.164); active_mode routes to Partner or Rookie', '05-data-model · Users: profiles'),
    'Attempt counter and 15-minute lock: the docs give no OTP lock rule beyond rate limits'],
  'profile': [
    doc('profiles: full_name, optional email, avatar_path; RLS lets the user write only their own row (not status)', '05-data-model · Users, Row-level security'),
    doc('Photo upload to the avatars storage bucket (public read)', '05-data-model · Storage buckets'),
    doc('S4 asks for a city, but profiles has no city column: add one or derive it from addresses', '06-screens S4; 05-data-model · Users')],
  'location': [
    doc('addresses table: label, line1, line2, city, state, pincode, location geography(Point) not null', '05-data-model · Users: addresses; 06-screens P19'),
    doc('Address autocomplete and map with client keys restricted to the app bundle IDs and web domains; server geocoding with a separate IP-restricted key (MAPS_SERVER_API_KEY)', '08-integrations · Maps; 10-env-example'),
    doc('Serviceable area for on-site gigs: settings.launch_city (city name + polygon); remote gigs are open across India (pilot city is decision #2)', '04-gig-rules §7; 03-requirements §1')],
  'account': [
    doc('profiles: active_mode toggle, emergency_contact_name and emergency_contact_phone, optional business_name and gstin; payout account (Rookie) from payout_accounts', '06-screens S12; 05-data-model · Users'),
    doc('Account deletion (DPDP): anonymise profiles, drop KYC personal fields, keep money records for tax', '05-data-model · Data retention; 07-backlog Phase 4'),
    'Deletion blocked while a gig is active or disputed: prototype default (decision #26), not in the docs'],
  'notifications': [
    doc('notifications table: type, title, body, data jsonb, read_at', '05-data-model · Trust, comms and support'),
    doc('devices table: register the expo_push_token at login; send from Edge Functions through Expo push (EXPO_ACCESS_TOKEN) to FCM and APNs; delete the row on an invalid-token receipt', '08-integrations · Push notifications'),
    doc('SMS only for critical events (gig accepted, Rookie on the way, SOS to emergency contact); everything else is push', '08-integrations · MSG91; 07-backlog Phase 4')],
  'help': [
    doc('FAQ, contact support and grievance officer details (IT Rules 2021 grievance process)', '06-screens S14; 03-requirements §9'),
    'FAQ content source and support tickets: no table or service in the docs'],
  // Partner · Home and browse
  'p-home': [
    doc('categories by group (tech, creative, everyday, trades), only where active = true, ordered by sort', '05-data-model · Categories and skills; 06-screens P1'),
    doc('Active gigs strip: gigs by partner_id (indexed) in non-terminal statuses', '05-data-model · Gigs; 04-gig-rules §1'),
    doc('Book again: copy a past gig (gigs.rebooked_from) and offer the same Rookie first', '05-data-model · Gigs; 03-requirements §3; 07-backlog Phase 2'),
    'Task templates and promos: not in 05-data-model'],
  'p-search': [
    doc('Search bar on Home; switched-off categories (categories.active = false) never appear', '06-screens P1; 05-data-model · Categories and skills'),
    'Search across tasks, categories and Rookies, and recent searches per user: no search function or table in the docs'],
  'p-category': [
    doc('categories: allowed_pricing_types, default_pricing_type, work_modes, default_match_mode, suggested_min_paise / suggested_max_paise (typical range), default_visit_fee_paise', '05-data-model · Categories and skills; 06-screens P2'),
    'Task templates and a per-category minimum (decision #8): not in the data model'],
  'p-rookie': [
    doc('Public Rookie fields: bio, rating_avg, rating_count, completed_gigs; approved rookie_skills; badges from kyc_status and background_status', '05-data-model · Users, Row-level security; 06-screens P8, R23'),
    doc('Reviews from ratings, shown only after visible_at; public averages through views', '05-data-model · Row-level security; 04-gig-rules §8'),
    'Past work gallery: no portfolio table in the docs'],
  'p-draft': [
    doc('Gig draft status is only the pre-payment state; drafts older than 30 min are deleted by a pg_cron job', '04-gig-rules §1, §3'),
    'Cart of tasks persisted across devices: no table for it (decision #7 is a prototype mapping)',
    'Category minimum check (decision #8) and a Partner-side "is any Rookie available here" check: not in the docs'],
  'cannot-fulfil': [
    doc('On-site gigs only inside the launch city polygon (settings.launch_city); remote gigs are nationwide', '04-gig-rules §7; 03-requirements §1'),
    'Nearby served areas and a "Notify me" subscription: not in the docs'],
  // Partner · Post and book
  'p-details': [
    doc('gigs.title (max 80), description (max 2000), photo_paths text[], work_mode remote / on_site', '05-data-model · Gigs; 06-screens P3'),
    doc('Gig photos in the gig-media bucket (gig parties only)', '05-data-model · Storage buckets'),
    'Photo count and size limits (decision #9): the docs give none'],
  'p-where': [
    doc('address_id (on-site) with location copied from the address at posting; slot_start / slot_end timestamptz stored UTC, shown in IST; deadline (remote); duration_days 1..7', '05-data-model · Gigs; 06-screens P4; 07-backlog Phase 1'),
    doc('milestones table for multi-day gigs (seq, title, amount_paise, due_date); amounts sum to gig_amount', '05-data-model · Gigs; 04-gig-rules §6'),
    'Slot availability (earliest slot, full slots): no slot capacity in the docs (decision #10 is a prototype default)'],
  'p-price': [
    doc('gigs: pricing_type, gig_amount_paise / hourly_rate_paise + expected_minutes / visit_fee_paise, match_mode, payment_method; cash only on-site and under settings.cash_cap_paise', '05-data-model · Gigs; 06-screens P5; 04-gig-rules §7'),
    doc('booking_fee_paise and commission_bps snapshot from settings at posting; values not decided (decision #4)', '04-gig-rules §6, §7; 05-data-model · Gigs'),
    'Booking fee waived on the first gig (decision #14): no settings key in the docs'],
  'p-review': [
    doc('Edge Function create-order recomputes the amount server-side (04-gig-rules §6) and creates a Razorpay Order: amount in paise, INR, receipt = gig ID, notes with gig ID and purpose; returns order_id + public key', '08-integrations · Razorpay; 07-backlog Phase 3'),
    doc('Razorpay Checkout SDK with the order_id; the gig moves draft to posted only on the payment.captured webhook, never on the client callback', '08-integrations · Razorpay; 04-gig-rules §2'),
    doc('payments row (purpose gig, razorpay_order_id, razorpay_payment_id, status); GST on platform fees still TBD with a CA', '05-data-model · Money; 04-gig-rules §6')],
  'pay-failed': [
    doc('Before a retry, check the order status first so nobody is charged twice', '06-screens · Empty, error and edge states'),
    doc('razorpay-webhook handles payment.failed: verify signature, insert into webhook_events (unique provider + event_id), duplicates return 200', '08-integrations · Razorpay, rules for every integration')],
  'p-waiting': [
    doc('Instant: first eligible Rookie to call accept_gig() wins (SELECT ... FOR UPDATE, status still posted)', '04-gig-rules §4; 07-backlog Phase 2'),
    doc('Choose: gig_applications (note, status applied | picked | declined | withdrawn); apply_to_gig() up to settings.max_applications, pick_applicant(); other applicants notified', '04-gig-rules §4; 05-data-model · Gigs; 06-screens P7, P8'),
    doc('On posted, notify eligible Rookies; a posted gig with nobody assigned at slot_start expires with a full refund and "Post again"', '04-gig-rules §2, §3'),
    '30-minute window for the first instant offer (decision #13): not in the docs'],
  // Partner · After booking
  'p-gig': [
    doc('Every transition through transition_gig(gig_id, to_status, actor_id, payload): guard, update, gig_events row and side effects in one transaction', '04-gig-rules §2; 05-data-model · Gigs: gig_events'),
    doc('Cancellation money per case (cancel_window_hours, cancel_fee_paise); Edge Function refund reverses the transfer, then refunds the Partner', '04-gig-rules §5; 08-integrations · Razorpay')],
  'p-track': [
    doc('Rookie position from location_pings (Supabase Realtime); the Partner may read them only while en_route / in_progress; deleted after 30 days', '05-data-model · Trust, comms and support, Data retention; 03-requirements §9'),
    doc('No paid directions API in v1: straight-line distance and an "Open in Maps" link, so any ETA is an estimate', '08-integrations · Maps'),
    doc('Masked call: Edge Function call-connect checks the caller is a party and the gig is active, then Exotel connects both numbers via the ExoPhone; logged to call_logs', '08-integrations · Exotel')],
  'p-start': [
    doc('4-digit start code stored as gigs.start_otp_hash; otp_attempts max 5, then an Admin unlocks', '04-gig-rules §2; 05-data-model · Gigs; 06-screens P10'),
    doc('Verified code moves the gig to in_progress and starts the hourly timer (time_entries) for hourly gigs', '04-gig-rules §2')],
  'p-working': [
    doc('material_requests (item, amount_paise, photo_path, bill_path, status requested | approved | rejected | purchased | paid, payment_id); each approved request is its own payment, 100% to the Rookie, no commission', '05-data-model · Gigs; 04-gig-rules §6; 06-screens P11'),
    doc('quotes (amount_paise, photo_paths, status sent | accepted | declined); accepted quote charges quote - visit_fee as a quote_balance payment, declined ends with outcome visit_fee_only', '04-gig-rules §6; 05-data-model · Gigs; 06-screens P12'),
    doc('Extra time: time_entries.extra_approved; charged as a new extra_hours payment', '04-gig-rules §6; 06-screens P13'),
    doc('SOS: sos_alerts row with location, SMS to the emergency contact, Admin alert', '05-data-model · Trust, comms and support; 08-integrations · MSG91; 07-backlog Phase 4')],
  'p-done': [
    doc('Completion code check against gigs.completion_otp_hash (on-site skips submitted); or "Confirm done" after the Rookie requests completion', '04-gig-rules §1, §2; 06-screens P15'),
    doc('On completed: release-transfer sets on_hold false; dispute_until = now() + 48 h; rating window opens', '04-gig-rules §2, §6; 08-integrations · Razorpay')],
  'p-delivery': [
    doc('deliverables (round, note, file_paths) in the gig-media bucket', '05-data-model · Gigs, Storage buckets; 06-screens P14'),
    doc('auto_approve_at = now() + 72 h on submit; pg_cron auto-approve job; Request changes while revision_count < max_revisions (2), which clears auto_approve_at', '04-gig-rules §2, §3, §7')],
  'p-cash': [
    doc('cash_confirmations: partner_confirmed_at + partner_location, rookie_confirmed_at + rookie_location; a mismatch moves the gig to disputed', '05-data-model · Money; 04-gig-rules §6; 03-requirements §5')],
  'p-rate': [
    doc('ratings: stars 1..5, up to 3 tags, comment max 500, unique (gig_id, rater_id), ratee_role keeps Partner and Rookie averages apart', '05-data-model · Trust, comms and support; 04-gig-rules §8'),
    doc('Hidden until both rate or 7 days pass (pg_cron reveal job sets visible_at); Rookies below 3.5 after 10 rated gigs are flagged for Admin', '04-gig-rules §3, §8')],
  'p-receipt': [
    doc('Receipt PDF per gig for the Partner (and an earnings statement for the Rookie); GST details use profiles.business_name and gstin', '07-backlog Phase 3; 03-requirements §2, §5; 06-screens P18'),
    'GST at 18% on the booking fee only (decision #15): the docs leave GST on platform fees to a CA'],
  'p-dispute': [
    doc('disputes (reason, description, status, resolution, payout_paise, refund_paise) and dispute_evidence in the dispute-evidence bucket', '05-data-model · Trust, comms and support, Storage buckets; 06-screens S9, S10'),
    doc('Raised within dispute_window_hours (48) of completion; unreleased money freezes; Admin decides within 48 h', '04-gig-rules §2, §7; 03-requirements §6')],
  'p-mygigs': [
    doc('gigs by partner_id (indexed); tabs Active and Past, filter by status', '06-screens P17; 05-data-model · Gigs'),
    'Pagination: not specified'],
  // Rookie · Get verified
  'r-intro': [
    doc('Checks by Rookie type: phone OTP, Aadhaar KYC + selfie, PAN + bank for all; court check for on-site; licence for trades', '03-requirements §6; 06-screens R1'),
    doc('Rookie mode before KYC opens Rookie onboarding; category flags requires_licence and requires_background_check drive the list', '06-screens · Navigation; 05-data-model · Categories and skills')],
  'r-skills': [
    doc('rookie_skills (rookie_id, category_id, status pending until reviewed); R2 marks which need a licence or background check', '05-data-model · Categories and skills; 06-screens R2'),
    'At most 6 skills (decision #30): the docs set no limit'],
  'r-area': [
    doc('rookie_profiles.base_location, service_radius_km (default 5, capped by settings.max_radius_km), works_on_site', '05-data-model · Users; 04-gig-rules §4; 06-screens R3'),
    doc('Radius filtering in Postgres with PostGIS ST_DWithin, not a maps API', '08-integrations · Maps')],
  'r-status': [
    doc('Checklist from rookie_profiles.kyc_status and background_status, payout_accounts.penny_drop_status and rookie_skills.status', '05-data-model · Users; 06-screens R9'),
    doc('Rookie mode unlocks at kyc_status = verified; on-site gigs also need background_status = clear, remote gigs do not (matches decision #29)', '04-gig-rules §4; 03-requirements §6')],
  'r-kyc': [
    doc('Consent screen (what, why, how long), save consent_at; Edge Function kyc-start opens a DigiLocker or offline e-KYC session; result via kyc-webhook or kyc-status', '08-integrations · KYC provider'),
    doc('kyc_records: provider, provider_ref, method, aadhaar_last4, aadhaar_ref_hash (unique, one Aadhaar per Rookie), name_on_id, dob, gender, status; never Aadhaar images, the full number or the raw provider response', '05-data-model · Users; 08-integrations · KYC provider'),
    doc('On account deletion KYC personal fields are dropped', '05-data-model · Data retention'),
    'How long KYC data is kept while the account is open (decision #37): not given in the docs'],
  'r-selfie': [
    doc('Liveness capture in the provider SDK; stores kyc_records.selfie_match_score and liveness_passed', '08-integrations · KYC provider; 05-data-model · Users; 06-screens R5'),
    'Pass and review thresholds (decision #32): no value or settings key in the docs'],
  'r-bank': [
    doc('Edge Functions kyc-pan and kyc-bank; payout_accounts: account_holder_name, ifsc, account_last4, pan_last4, pan_name_match, penny_drop_status', '08-integrations · KYC provider; 05-data-model · Users'),
    doc('After PAN + bank pass, Edge Function rookie-linked-account creates the Razorpay Route linked account, saves razorpay_account_id, sets payouts_enabled on activation', '08-integrations · Razorpay'),
    'Name match threshold of 80% (decision #33): not in the docs'],
  'r-bgcheck': [
    doc('Edge Functions bgv-start and bgv-webhook (AuthBridge, IDfy or OnGrid); background_checks: consent_at, status, report_path in kyc-private, expires_at = 12 months', '08-integrations · Court-records background check; 05-data-model · Users'),
    doc('clear unlocks on-site skills; match_found goes to needs_review for an Admin, never auto-reject; a scheduled job re-runs it after 12 months', '08-integrations · Court-records background check; 04-gig-rules §3')],
  'r-licence': [
    doc('rookie_skills.licence_path, licence_number, licence_expires, status, reviewed_by; files in the kyc-private bucket', '05-data-model · Categories and skills, Storage buckets; 06-screens R8'),
    'Certificates with no expiry (decision #34) and one document for several skills (decision #35): not in the data model'],
  // Rookie · Work
  'r-find': [
    doc('Feed function gigs_for_rookie() applying every eligibility rule with PostGIS distance; Rookies never select gigs directly', '04-gig-rules §4; 05-data-model · Row-level security; 07-backlog Phase 2'),
    doc('Order: on-site by distance then slot_start, remote by created_at desc; filters category, remote / on-site, date, distance; list and map views', '04-gig-rules §4; 06-screens R10'),
    doc('Suspended accounts (profiles.status) and cash gigs past the wallet limit are excluded', '04-gig-rules §4')],
  'r-gig': [
    doc('Area only until accepted, no exact address; Accept calls accept_gig(), Apply calls apply_to_gig() with an optional note', '06-screens R11; 04-gig-rules §4'),
    doc('Overlap check: no other accepted / en_route / in_progress gig in the slot; a Partner cannot take their own gig', '04-gig-rules §4'),
    'Contact-detail blocking in application notes: the docs define it for chat only (04-gig-rules §9)'],
  'r-mygigs': [
    doc('gigs by rookie_id (indexed) and gig_applications for Applied; tabs Upcoming, Active, Past, Applied', '06-screens R12; 05-data-model · Gigs'),
    doc('Cancel more than 12 h before: back to the feed, transfer reversed, logged; later: full refund to the Partner and a strike', '04-gig-rules §2, §5')],
  'r-enroute': [
    doc('accepted to en_route only within 3 h of slot_start; starts live location sharing and notifies the Partner (SMS "Rookie on the way")', '04-gig-rules §2; 08-integrations · MSG91'),
    doc('Background location while en_route, throttled location_pings, stops automatically at in_progress', '07-backlog Phase 4; 05-data-model · Trust, comms and support')],
  'r-startotp': [
    doc('Start code check with attempts left; locked after 5 tries until an Admin unlocks', '04-gig-rules §2; 06-screens R14')],
  'r-working': [
    doc('Hourly timer in time_entries (started_at, stopped_at); billed time rounds up to 15 min, minimum 1 hour; unused prepaid time refunded at completion', '05-data-model · Gigs; 04-gig-rules §6; 06-screens R15'),
    doc('Send quote (quotes), add material (material_requests, bill upload after approval), Request completion sets auto_approve_at = now() + 24 h', '06-screens R16, R17; 04-gig-rules §2'),
    doc('SOS: sos_alerts, SMS to the emergency contact, Admin alert', '07-backlog Phase 4; 05-data-model · Trust, comms and support')],
  'r-submit': [
    doc('deliverables (round, note, file_paths) in gig-media; milestone selector updates milestones.status to submitted', '05-data-model · Gigs; 06-screens R18'),
    doc('Submit needs at least one deliverable; sets auto_approve_at = now() + 72 h', '04-gig-rules §2')],
  'r-doneotp': [
    doc('Completion code check against completion_otp_hash; on-site gigs go straight to completed', '04-gig-rules §1, §2; 06-screens R19')],
  'r-cash': [
    doc('cash_confirmations.rookie_confirmed_at + rookie_location; then commission is debited from the wallet as a wallet_ledger row of type cash_commission', '05-data-model · Money; 04-gig-rules §6')],
  'r-earnings': [
    doc('Held vs released from transfers (status on_hold | released | reversed | failed, commission_paise); settlement to the bank targets the next working day', '05-data-model · Money; 08-integrations · Razorpay'),
    doc('Commission = floor(gig_amount × commission_bps / 10000), 0 for the first free_gigs gigs; earnings statement per gig', '04-gig-rules §6; 07-backlog Phase 3'),
    doc('Instant payout only if Razorpay enables instant settlement to linked accounts; otherwise drop it from v1', '08-integrations · Razorpay'),
    'Instant payout fee of ₹10 (decision #24): not in the docs'],
  'r-wallet': [
    doc('wallet_ledger is the source of truth (signed amount_paise, balance_after_paise, type cash_commission | topup | dispute_recovery | adjustment | payout_offset); rookie_profiles.wallet_balance_paise is a cache', '05-data-model · Money, Users'),
    doc('Top up via create-order with purpose wallet_topup; the webhook writes the ledger credit; cash gigs need balance > -wallet_negative_limit_paise', '08-integrations · Razorpay; 04-gig-rules §4')],
  'r-strikes': [
    doc('strikes (rookie_id, gig_id, reason, expires_at = created_at + 30 days); strike_limit (3) in 30 days sets profiles.status = suspended pending Admin review', '05-data-model · Users; 04-gig-rules §5, §7'),
    doc('Suspended account: read-only access to past gigs and earnings, with an appeal link', '06-screens · Empty, error and edge states'),
    'Appeals storage: no appeals table in the data model (decision #36)'],
  // Shared
  'chat': [
    doc('messages (body, attachment_path, blocked, blocked_reason) on Supabase Realtime; attachments in the chat bucket; offline messages queue and send later', '05-data-model · Trust, comms and support; 03-requirements §9; 06-screens · edge states'),
    doc('Opens at accepted (choose mode: also with applicants, questions only); before accepted, phone numbers, emails, UPI IDs and URLs are blocked with a reason; read-only 7 days after the gig; kept 1 year', '04-gig-rules §9; 05-data-model · Data retention'),
    doc('Masked voice via Exotel call-connect (from accepted until 24 h after the gig); video via 100ms video-token, a room per gig ID. Video is listed as v1 in the docs (decision #17)', '08-integrations · Exotel, 100ms; 03-requirements §7'),
    'Blocking contact details at every stage, not only before accepted (decision #16): prototype default'],
  // States
  'st-error': [
    doc('Sentry in both apps and Edge Functions, with phone numbers, addresses and names scrubbed', '08-integrations · Monitoring'),
    'User-facing error reference codes: not in the docs'],
  'st-permission': [
    doc('Permission denied (location, camera, notifications): explain why and link to settings; Rookie features are mobile-only because they need these', '06-screens · Empty, error and edge states, intro')],
  // Admin web
  'a-login': [
    doc('Admin sign-in by phone OTP, allowed only for users in admin_users (active, role admin_role)', '06-screens A1; 05-data-model · admin_users'),
    'Email + password + TOTP as in the prototype: differs from the docs (decision #3)'],
  'a-dash': [
    doc('Live gigs, today\'s posted / completed, open disputes, SOS alerts, pending verifications, failed payouts', '06-screens A2; 03-requirements §8'),
    'Metrics endpoint or views behind it: not specified'],
  'a-verify': [
    doc('Queue by step with waiting time over kyc_records, background_checks and rookie_skills in pending / needs_review; reviewed_by and review_note on decisions', '06-screens A3, A4; 05-data-model · Users, Categories and skills'),
    doc('Shows name, DOB, last 4, selfie score, court-check result and licences; never Aadhaar images; a court-check match is never auto-rejected', '06-screens A4; 08-integrations · KYC provider, Court-records background check')],
  'a-users': [
    doc('Search by phone, name or ID; Suspend / Ban / Reinstate with reason sets profiles.status (account_status) and writes admin_audit_log', '06-screens A5, A6; 05-data-model · Users, admin_audit_log'),
    doc('Role checks through is_admin(role) in RLS policies, based on admin_users', '05-data-model · Row-level security')],
  'a-gigs': [
    doc('Gig detail: full gig_events timeline, chat, call_logs, OTP attempts, location trail, payments and transfers', '06-screens A7, A8; 03-requirements §8'),
    doc('Admin can force any non-terminal gig to cancelled with a reason (logged in admin_audit_log); Reassign a Rookie', '04-gig-rules §2; 06-screens A8'),
    'Reassign only before work starts, to eligible Rookies (decision #49): not in the docs'],
  'a-disputes': [
    doc('Decide Pay full / Part / Refund: disputes.resolution, payout_paise, refund_paise, decided_by, decision_note; within 48 h', '05-data-model · Trust, comms and support; 06-screens A9, A10; 03-requirements §6'),
    doc('If money was already released, the platform refunds and recovers it from the Rookie wallet (wallet_ledger type dispute_recovery)', '04-gig-rules §6')],
  'a-payments': [
    doc('payments, refunds (razorpay_refund_id, created_by), transfers on hold and failed payouts; refunds via the refund Edge Function; Razorpay refund and transfer webhooks', '06-screens A11; 05-data-model · Money; 08-integrations · Razorpay'),
    doc('Refund limit by role: Support agent refunds up to a limit; the amount is blank (decision #42)', '03-requirements §8; 06-screens A11')],
  'a-wallets': [
    doc('Rookie balances and ledger; manual adjustment is a wallet_ledger row of type adjustment and needs a second Admin\'s approval', '06-screens A12; 03-requirements §8; 05-data-model · Money'),
    'Where the pending second approval is stored: no wallet_adjustments table in the data model (decision #40)'],
  'a-sos': [
    doc('sos_alerts with location, status open | acknowledged | closed, handled_by, notes; Acknowledge / Close; map and contacts', '05-data-model · Trust, comms and support; 06-screens A13'),
    'Live feed transport (Realtime subscription or push to Admins): not specified'],
  'a-moderation': [
    doc('Remove reported reviews, gigs or profiles', '06-screens A14; 03-requirements §8'),
    'Content reports storage: no reports table in the data model (decision #41)'],
  'a-categories': [
    doc('Add / edit categories: pricing types, ranges, work modes, licence and check requirements, active, sort; everyone reads, only Admins write', '06-screens A15; 05-data-model · Categories and skills, Row-level security'),
    'New categories start as hidden drafts (decision #48): not in the docs'],
  'a-settings': [
    doc('settings (key text pk, value jsonb, updated_by, updated_at) with the keys in 04-gig-rules §7, validated; Admin writes logged in admin_audit_log', '04-gig-rules §7; 05-data-model · settings; 06-screens A16'),
    'Keys the prototype adds (otp_max_attempts, first_gig_fee_waiver, support_refund_limit_paise; decision #43 and #42): not in the docs'],
  'a-reports': [
    doc('Gigs, GMV, commission, repeat rate, cancellations, time to accept; CSV export', '06-screens A17; 03-requirements §8'),
    doc('Historic rates come from gigs.commission_bps and booking_fee_paise snapshotted at posting (supports decision #45)', '05-data-model · Gigs'),
    'Whether the CSV is built server-side: not specified'],
  'a-audit': [
    doc('admin_users (role super_admin | verification | support | finance, active) and append-only admin_audit_log (action, target_table, target_id, before, after, reason)', '05-data-model · admin_users, admin_audit_log; 06-screens A18')]
};
/* Screens whose UI changes when a backend sends events. A citation means the docs name the
   mechanism (Supabase Realtime for chat and live location); '' means inferred from the spec text. */
const REALTIME = {
  'chat': '03-requirements §9', 'p-track': '03-requirements §9', 'r-enroute': '03-requirements §9',
  'p-waiting': '', 'p-gig': '', 'p-working': '', 'r-find': '', 'notifications': '', 'a-sos': '', 'a-dash': ''
};
