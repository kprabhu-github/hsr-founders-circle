-- HSR Founders Circle: members, roles and chapters (MySQL 8 / MariaDB 10.6+).
-- Signing in with Google creates a member in status 'application'. It never makes
-- anyone a verified founder, a Premium member or an admin — those are separate decisions.
-- No triggers or stored routines: Hostinger shared hosting may not grant those privileges.
-- Access rules live in server code (lib/members.ts, lib/auth/session.ts).
-- IDs are VARCHAR(36) UUIDs, not CHAR(36): MariaDB refuses CHAR columns inside the
-- stored generated column below (their value depends on the PAD_CHAR_TO_FULL_LENGTH mode).

CREATE TABLE chapters (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(120) NOT NULL,
  state VARCHAR(120) NULL,
  status ENUM('planned', 'active', 'paused', 'archived') NOT NULL DEFAULT 'planned',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY chapters_slug_uq (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_accounts (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  google_sub VARCHAR(255) NOT NULL,
  email_normalized VARCHAR(320) NOT NULL,
  full_name VARCHAR(120) NOT NULL DEFAULT '',
  avatar_url VARCHAR(2048) NULL,
  status ENUM('application', 'active', 'waitlisted', 'suspended', 'deleted') NOT NULL DEFAULT 'application',
  primary_chapter_id VARCHAR(36) NULL,
  last_sign_in_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY member_accounts_google_sub_uq (google_sub),
  -- Not unique on purpose: duplicates are reviewed by admins, never auto-merged.
  KEY member_accounts_email_idx (email_normalized),
  KEY member_accounts_chapter_idx (primary_chapter_id),
  CONSTRAINT member_accounts_chapter_fk FOREIGN KEY (primary_chapter_id) REFERENCES chapters (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE roles (
  slug VARCHAR(40) NOT NULL PRIMARY KEY,
  label VARCHAR(80) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_roles (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  role_slug VARCHAR(40) NOT NULL,
  scope_chapter_id VARCHAR(36) NULL,
  assigned_by VARCHAR(36) NULL,
  assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  -- One active grant per member/role/scope; revoked rows are kept for the audit trail.
  active_key VARCHAR(160) AS (
    IF(revoked_at IS NULL, CONCAT(member_id, ':', role_slug, ':', COALESCE(scope_chapter_id, '*')), NULL)
  ) STORED,
  UNIQUE KEY member_roles_active_uq (active_key),
  KEY member_roles_member_idx (member_id),
  KEY member_roles_role_idx (role_slug),
  KEY member_roles_scope_idx (scope_chapter_id),
  KEY member_roles_assigned_by_idx (assigned_by),
  -- No ON DELETE CASCADE: MySQL forbids cascades on columns used by a stored generated
  -- column, and members are closed with status 'deleted' rather than removed (keeps role history).
  CONSTRAINT member_roles_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT member_roles_role_fk FOREIGN KEY (role_slug) REFERENCES roles (slug),
  CONSTRAINT member_roles_scope_fk FOREIGN KEY (scope_chapter_id) REFERENCES chapters (id),
  CONSTRAINT member_roles_assigned_by_fk FOREIGN KEY (assigned_by) REFERENCES member_accounts (id),
  -- Super Admin is always global.
  CONSTRAINT member_roles_super_admin_global CHECK (role_slug <> 'super_admin' OR scope_chapter_id IS NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO roles (slug, label) VALUES
  ('super_admin', 'Super Admin'),
  ('chapter_admin', 'Chapter Admin'),
  ('organizer', 'Event Organizer');

INSERT INTO chapters (id, slug, name, city, state, status)
VALUES (UUID(), 'hsr-layout', 'HSR Layout', 'Bengaluru', 'Karnataka', 'active');
