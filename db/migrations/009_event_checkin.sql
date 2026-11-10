-- Event check-in (Phase D). The ticket code from 007 becomes a QR code that organizers scan at the
-- door. Who checked a guest in is recorded; walk-ins added at the door are marked as such.

ALTER TABLE event_registrations
  ADD COLUMN checked_in_by VARCHAR(36) NULL AFTER checked_in_at,
  ADD COLUMN walk_in TINYINT(1) NOT NULL DEFAULT 0 AFTER checked_in_by,
  ADD KEY event_registrations_checkin_idx (event_id, checked_in_at),
  ADD CONSTRAINT event_registrations_checked_in_by_fk FOREIGN KEY (checked_in_by) REFERENCES member_accounts (id);
