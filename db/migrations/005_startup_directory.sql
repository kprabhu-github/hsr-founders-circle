-- Startup directory (a Premium member feature) and membership plans.
-- Data comes from Conquest application exports, imported under the founders' written consent
-- (recorded per import batch). Only company facts plus founder names and LinkedIn are stored:
-- emails, phone numbers, gender, revenue, burn, valuations, pitch decks and demo links are
-- never imported. Premium is tracked separately from founder verification and admin roles.

CREATE TABLE startup_import_batches (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  source_label VARCHAR(120) NOT NULL,          -- e.g. "Conquest '25"
  file_name VARCHAR(255) NOT NULL,
  file_sha256 CHAR(64) NOT NULL,
  consent_basis TEXT NOT NULL,                 -- what the written consent covers, and where it's kept
  rows_read INT UNSIGNED NOT NULL DEFAULT 0,
  startups_created INT UNSIGNED NOT NULL DEFAULT 0,
  startups_updated INT UNSIGNED NOT NULL DEFAULT 0,
  rows_skipped INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY startup_import_batches_sha_idx (file_sha256)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE startups (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(140) NOT NULL,
  name VARCHAR(200) NOT NULL,
  name_key VARCHAR(200) NOT NULL,              -- normalised name, for de-duplicating across years
  website_url VARCHAR(400) NULL,
  city VARCHAR(80) NULL,
  sector VARCHAR(80) NULL,
  business_model VARCHAR(80) NULL,
  stage ENUM('ideation', 'pre_mvp', 'mvp', 'beta', 'revenue', 'growth', 'expansion') NULL,
  team_size VARCHAR(20) NULL,
  funding_status VARCHAR(60) NULL,
  description TEXT NULL,
  problem TEXT NULL,
  target_customer TEXT NULL,
  usps TEXT NULL,
  editions JSON NOT NULL,                      -- ["Conquest '25 · Top 100", ...]
  latest_year SMALLINT UNSIGNED NOT NULL,
  status ENUM('listed', 'hidden') NOT NULL DEFAULT 'listed',
  hidden_reason VARCHAR(300) NULL,
  last_batch_id VARCHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY startups_slug_uq (slug),
  UNIQUE KEY startups_name_key_uq (name_key),
  KEY startups_filters_idx (status, sector, city, stage),
  KEY startups_year_idx (status, latest_year),
  CONSTRAINT startups_batch_fk FOREIGN KEY (last_batch_id) REFERENCES startup_import_batches (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE startup_founders (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  startup_id VARCHAR(36) NOT NULL,
  position TINYINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  linkedin_url VARCHAR(400) NULL,
  UNIQUE KEY startup_founders_pos_uq (startup_id, position),
  CONSTRAINT startup_founders_startup_fk FOREIGN KEY (startup_id) REFERENCES startups (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- "This is my startup: please remove or correct it." Reviewed by admins.
CREATE TABLE startup_change_requests (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  startup_id VARCHAR(36) NOT NULL,
  member_id VARCHAR(36) NOT NULL,
  kind ENUM('remove', 'correct') NOT NULL,
  note VARCHAR(1000) NOT NULL DEFAULT '',
  status ENUM('open', 'done', 'rejected') NOT NULL DEFAULT 'open',
  resolved_by VARCHAR(36) NULL,
  resolved_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  open_key VARCHAR(80) AS (IF(status = 'open', CONCAT(startup_id, ':', member_id), NULL)) STORED,
  UNIQUE KEY startup_change_requests_open_uq (open_key),
  KEY startup_change_requests_status_idx (status, created_at),
  CONSTRAINT startup_change_requests_startup_fk FOREIGN KEY (startup_id) REFERENCES startups (id),
  CONSTRAINT startup_change_requests_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT startup_change_requests_resolver_fk FOREIGN KEY (resolved_by) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Membership plans. A plan never makes anyone a verified founder or an admin.
CREATE TABLE member_plans (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  plan ENUM('premium') NOT NULL,
  source ENUM('admin', 'payment') NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NULL,                       -- NULL = no end date
  granted_by VARCHAR(36) NULL,
  note VARCHAR(300) NOT NULL DEFAULT '',
  revoked_at DATETIME NULL,
  revoked_by VARCHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY member_plans_member_idx (member_id, plan, revoked_at),
  CONSTRAINT member_plans_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT member_plans_granted_by_fk FOREIGN KEY (granted_by) REFERENCES member_accounts (id),
  CONSTRAINT member_plans_revoked_by_fk FOREIGN KEY (revoked_by) REFERENCES member_accounts (id),
  CONSTRAINT member_plans_dates CHECK (ends_at IS NULL OR ends_at > starts_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
