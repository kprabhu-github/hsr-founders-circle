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
