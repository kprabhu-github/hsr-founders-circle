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
