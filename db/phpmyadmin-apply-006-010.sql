-- Founder Circle: apply event migrations 006 to 010 in phpMyAdmin (Hostinger).
-- 1. Open phpMyAdmin for database u630199661_..., click the SQL tab.
-- 2. First run:  SELECT filename FROM schema_migrations ORDER BY filename;
--    It should list 001 to 005 and none of 006 to 010. If any of 006 to 010 is listed, stop and tell Claude.
-- 3. Paste this whole file and click Go. It records each migration in schema_migrations.

-- ===================== 006_events.sql =====================
-- Native Circle events (Phase A: events, hosts, publishing). Registration, email, check-in and
-- paid tickets come in later migrations.
-- Dates and times are Bengaluru local time (Asia/Kolkata has no daylight saving), stored as a
-- local date plus start/end times so the calendar never shifts with the server's time zone.
-- Only Super Admins, Chapter Admins and Organizers manage events, scoped to their chapter.

CREATE TABLE events (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  chapter_id VARCHAR(36) NULL,                 -- NULL: a network-wide event, managed by global roles only
  slug VARCHAR(140) NOT NULL,
  title VARCHAR(160) NOT NULL,
  category ENUM('breakfast', 'hot-seat', 'after-hours', 'workshop') NOT NULL,
  summary VARCHAR(300) NOT NULL,
  description TEXT NULL,
  cover_image VARCHAR(300) NULL,               -- reserved for uploads; Phase A uses a generated cover
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NULL,
  time_zone VARCHAR(40) NOT NULL DEFAULT 'Asia/Kolkata',
  area VARCHAR(120) NOT NULL,                  -- neighbourhood, always public
  venue_name VARCHAR(160) NULL,
  venue_address VARCHAR(300) NULL,
  maps_url VARCHAR(500) NULL,
  address_visibility ENUM('public', 'confirmed') NOT NULL DEFAULT 'confirmed',
  capacity INT UNSIGNED NULL,
  registration_mode ENUM('closed', 'external', 'open', 'approval') NOT NULL DEFAULT 'closed',
  rsvp_url VARCHAR(500) NULL,                  -- only for registration_mode = 'external'
  visibility ENUM('public', 'members') NOT NULL DEFAULT 'public',
  status ENUM('draft', 'published', 'cancelled') NOT NULL DEFAULT 'draft',
  sequence INT UNSIGNED NOT NULL DEFAULT 0,    -- bumped on every change, so calendar apps update
  published_at DATETIME NULL,
  cancelled_at DATETIME NULL,
  created_by VARCHAR(36) NOT NULL,
  updated_by VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY events_slug_uq (slug),
  KEY events_listing_idx (status, event_date),
  KEY events_chapter_idx (chapter_id, event_date),
  CONSTRAINT events_chapter_fk FOREIGN KEY (chapter_id) REFERENCES chapters (id),
  CONSTRAINT events_created_by_fk FOREIGN KEY (created_by) REFERENCES member_accounts (id),
  CONSTRAINT events_updated_by_fk FOREIGN KEY (updated_by) REFERENCES member_accounts (id),
  CONSTRAINT events_capacity_ck CHECK (capacity IS NULL OR capacity BETWEEN 1 AND 5000)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Host names shown on the event page, in order. Free text so guest speakers without an account
-- can be listed; member_id links a host to their account when they have one.
CREATE TABLE event_hosts (
  event_id VARCHAR(36) NOT NULL,
  position TINYINT UNSIGNED NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  member_id VARCHAR(36) NULL,
  PRIMARY KEY (event_id, position),
  CONSTRAINT event_hosts_event_fk FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  CONSTRAINT event_hosts_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO schema_migrations (filename) VALUES ('006_events.sql');

-- ===================== 007_event_registrations.sql =====================
-- Event registration (Phase B): optional questions per event, and one registration per member
-- per event. Capacity is enforced by locking the event row (SELECT ... FOR UPDATE) while seats
-- are counted, so two people can never take the last seat.
-- Answers are visible only to that event's organizers. Ticket codes are for check-in (Phase D)
-- and are never shown on public pages.

CREATE TABLE event_questions (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  position TINYINT UNSIGNED NOT NULL,
  label VARCHAR(200) NOT NULL,
  kind ENUM('short', 'long', 'choice', 'checkbox') NOT NULL,
  options JSON NULL,                           -- choices for kind = 'choice'
  required TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY event_questions_event_idx (event_id, position),
  CONSTRAINT event_questions_event_fk FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE event_registrations (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  member_id VARCHAR(36) NOT NULL,
  -- pending: waiting for an organizer (approval events); confirmed: has a seat;
  -- waitlisted: accepted but the event is full, moves up in order when a seat frees;
  -- declined: turned down or removed by an organizer; cancelled: the guest cancelled.
  status ENUM('pending', 'confirmed', 'waitlisted', 'declined', 'cancelled') NOT NULL,
  answers JSON NULL,
  ticket_code CHAR(10) NOT NULL,
  waitlisted_at DATETIME(6) NULL,              -- queue order for the waitlist (microseconds, so same-second sign-ups keep their order)
  decided_by VARCHAR(36) NULL,                 -- organizer who approved, declined or removed
  decided_at DATETIME NULL,
  cancelled_at DATETIME NULL,
  checked_in_at DATETIME NULL,                 -- Phase D
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY event_registrations_member_uq (event_id, member_id),
  UNIQUE KEY event_registrations_ticket_uq (ticket_code),
  KEY event_registrations_status_idx (event_id, status, waitlisted_at),
  KEY event_registrations_member_idx (member_id, created_at),
  CONSTRAINT event_registrations_event_fk FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  CONSTRAINT event_registrations_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT event_registrations_decided_by_fk FOREIGN KEY (decided_by) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO schema_migrations (filename) VALUES ('007_event_registrations.sql');

-- ===================== 008_event_email.sql =====================
-- Event email (Phase C). Messages are written to an outbox in the same transaction as the change
-- that causes them (a registration, a waitlist move, a cancellation), then sent by a worker. So an
-- email goes out only if the change was saved, and a unique key stops anything being sent twice.
-- Bodies are cleared 30 days after sending; the row (who, what, when) stays for the audit trail.

CREATE TABLE email_outbox (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  dedupe_key VARCHAR(190) NOT NULL,            -- also sent to Resend as the Idempotency-Key
  member_id VARCHAR(36) NOT NULL,
  to_email VARCHAR(320) NOT NULL,
  template VARCHAR(40) NOT NULL,
  event_id VARCHAR(36) NULL,
  subject VARCHAR(250) NOT NULL,
  body_text MEDIUMTEXT NULL,
  body_html MEDIUMTEXT NULL,
  attachment_ics MEDIUMTEXT NULL,
  list_unsubscribe VARCHAR(500) NULL,          -- set for non-essential mail (reminders, announcements)
  status ENUM('queued', 'sending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'queued',
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  last_error VARCHAR(500) NULL,
  provider_id VARCHAR(100) NULL,
  claim_token VARCHAR(36) NULL,
  send_after DATETIME NOT NULL,
  expires_at DATETIME NULL,                    -- e.g. a reminder is pointless once the event starts
  claimed_at DATETIME NULL,
  sent_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  UNIQUE KEY email_outbox_dedupe_uq (dedupe_key),
  KEY email_outbox_queue_idx (status, send_after),
  KEY email_outbox_claim_idx (claim_token),
  KEY email_outbox_member_idx (member_id, created_at),
  KEY email_outbox_event_idx (event_id),
  CONSTRAINT email_outbox_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Per-member email choices. Service messages about a registration (confirmed, waitlisted, moved up,
-- declined, event changed or cancelled) always go out. Reminders are on unless switched off.
CREATE TABLE member_email_preferences (
  member_id VARCHAR(36) NOT NULL PRIMARY KEY,
  event_reminders TINYINT(1) NOT NULL DEFAULT 1,
  updated_at DATETIME NOT NULL,
  CONSTRAINT member_email_preferences_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Organizer announcements go only to guests who ticked "email me updates" when registering.
ALTER TABLE event_registrations
  ADD COLUMN updates_opt_in TINYINT(1) NOT NULL DEFAULT 0 AFTER answers;

-- Announcements are drafted by one organizer and must be approved by a different one before sending.
CREATE TABLE event_announcements (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  subject VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  audience ENUM('confirmed', 'confirmed_waitlisted') NOT NULL DEFAULT 'confirmed',
  status ENUM('draft', 'sent', 'discarded') NOT NULL DEFAULT 'draft',
  created_by VARCHAR(36) NOT NULL,
  approved_by VARCHAR(36) NULL,
  sent_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  sent_at DATETIME NULL,
  KEY event_announcements_event_idx (event_id, created_at),
  CONSTRAINT event_announcements_event_fk FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  CONSTRAINT event_announcements_created_by_fk FOREIGN KEY (created_by) REFERENCES member_accounts (id),
  CONSTRAINT event_announcements_approved_by_fk FOREIGN KEY (approved_by) REFERENCES member_accounts (id),
  CONSTRAINT event_announcements_two_people_ck CHECK (approved_by IS NULL OR approved_by <> created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO schema_migrations (filename) VALUES ('008_event_email.sql');

-- ===================== 009_event_checkin.sql =====================
-- Event check-in (Phase D). The ticket code from 007 becomes a QR code that organizers scan at the
-- door. Who checked a guest in is recorded; walk-ins added at the door are marked as such.

ALTER TABLE event_registrations
  ADD COLUMN checked_in_by VARCHAR(36) NULL AFTER checked_in_at,
  ADD COLUMN walk_in TINYINT(1) NOT NULL DEFAULT 0 AFTER checked_in_by,
  ADD KEY event_registrations_checkin_idx (event_id, checked_in_at),
  ADD CONSTRAINT event_registrations_checked_in_by_fk FOREIGN KEY (checked_in_by) REFERENCES member_accounts (id);

INSERT INTO schema_migrations (filename) VALUES ('009_event_checkin.sql');

-- ===================== 010_event_payments.sql =====================
-- Paid event tickets through Razorpay (Phase E).
-- A paid place is held for a short time while the guest pays ('awaiting_payment'); it becomes
-- 'confirmed' only after our server has verified the payment with Razorpay (checkout signature,
-- then the payment fetched from Razorpay as captured, or a signed webhook). Paying never grants a
-- role or founder verification.
--
-- Orders are requests to pay; event_payments records every captured payment Razorpay tells us
-- about, keyed by Razorpay's payment id. Each payment either confirms a seat ('applied'), is kept
-- because the guest cancelled outside the refund window ('forfeited'), or is refunded. So no
-- captured money can go unrecorded, and a payment can be refunded at most once.

ALTER TABLE events
  ADD COLUMN price_paise INT UNSIGNED NULL AFTER capacity,             -- NULL: free
  ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'INR' AFTER price_paise,
  ADD COLUMN refund_cutoff_hours SMALLINT UNSIGNED NULL AFTER currency, -- guest cancels at least this long before the start: full refund; NULL: none
  ADD CONSTRAINT events_price_ck CHECK (price_paise IS NULL OR price_paise BETWEEN 100 AND 10000000);

ALTER TABLE event_registrations
  MODIFY COLUMN status ENUM('pending', 'awaiting_payment', 'confirmed', 'waitlisted', 'declined', 'cancelled') NOT NULL,
  ADD COLUMN hold_expires_at DATETIME NULL AFTER waitlisted_at,  -- for 'awaiting_payment': the seat is released after this
  ADD KEY event_registrations_hold_idx (status, hold_expires_at);

CREATE TABLE event_orders (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  receipt VARCHAR(40) NOT NULL,                -- our reference, sent to Razorpay; used to recognise our orders
  registration_id VARCHAR(36) NOT NULL,
  event_id VARCHAR(36) NOT NULL,
  member_id VARCHAR(36) NOT NULL,
  amount_paise INT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL,
  razorpay_order_id VARCHAR(40) NULL,
  -- creating: our row exists, Razorpay call in flight; created: open for payment; attempted: a
  -- payment was seen but not captured yet; paid: a payment confirmed the seat; abandoned: no
  -- longer wanted (hold ended, cancelled); failed: Razorpay refused to create it.
  status ENUM('creating', 'created', 'attempted', 'paid', 'abandoned', 'failed') NOT NULL DEFAULT 'creating',
  last_error VARCHAR(500) NULL,
  reconciled_at DATETIME NULL,                 -- last time we asked Razorpay for this order's payments
  created_at DATETIME NOT NULL,
  paid_at DATETIME NULL,
  UNIQUE KEY event_orders_receipt_uq (receipt),
  UNIQUE KEY event_orders_rzp_order_uq (razorpay_order_id),
  KEY event_orders_registration_idx (registration_id, created_at),
  KEY event_orders_reconcile_idx (status, created_at),
  CONSTRAINT event_orders_registration_fk FOREIGN KEY (registration_id) REFERENCES event_registrations (id),
  CONSTRAINT event_orders_event_fk FOREIGN KEY (event_id) REFERENCES events (id),
  CONSTRAINT event_orders_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE event_payments (
  razorpay_payment_id VARCHAR(40) NOT NULL PRIMARY KEY,
  order_id VARCHAR(36) NOT NULL,
  registration_id VARCHAR(36) NOT NULL,
  event_id VARCHAR(36) NOT NULL,
  member_id VARCHAR(36) NOT NULL,
  amount_paise INT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL,
  -- applied: confirmed a seat; forfeited: kept (guest cancelled outside the refund window);
  -- refund_pending: to be refunded; refund_sent: Razorpay accepted the refund, not final yet;
  -- refunded: Razorpay processed it; refund_failed: gave up retrying, needs a person.
  status ENUM('applied', 'forfeited', 'refund_pending', 'refund_sent', 'refunded', 'refund_failed') NOT NULL,
  refund_reason VARCHAR(40) NULL,              -- guest_cancelled, removed, event_cancelled, late_payment, duplicate_payment, amount_mismatch
  razorpay_refund_id VARCHAR(40) NULL,
  refund_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  next_attempt_at DATETIME NULL,
  claim_token VARCHAR(36) NULL,
  claimed_at DATETIME NULL,
  last_error VARCHAR(500) NULL,
  created_at DATETIME NOT NULL,
  refund_requested_at DATETIME NULL,
  refunded_at DATETIME NULL,
  KEY event_payments_order_idx (order_id),
  KEY event_payments_registration_idx (registration_id, status),
  KEY event_payments_event_idx (event_id, status),
  KEY event_payments_refund_queue_idx (status, next_attempt_at),
  CONSTRAINT event_payments_order_fk FOREIGN KEY (order_id) REFERENCES event_orders (id),
  CONSTRAINT event_payments_registration_fk FOREIGN KEY (registration_id) REFERENCES event_registrations (id),
  CONSTRAINT event_payments_event_fk FOREIGN KEY (event_id) REFERENCES events (id),
  CONSTRAINT event_payments_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE webhook_events (
  provider VARCHAR(20) NOT NULL,
  event_id VARCHAR(64) NOT NULL,               -- x-razorpay-event-id
  event_type VARCHAR(60) NOT NULL,
  received_at DATETIME NOT NULL,
  processed_at DATETIME NULL,
  outcome VARCHAR(200) NULL,
  PRIMARY KEY (provider, event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO schema_migrations (filename) VALUES ('010_event_payments.sql');

