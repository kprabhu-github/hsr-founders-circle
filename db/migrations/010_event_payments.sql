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
