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
