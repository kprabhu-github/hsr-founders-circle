-- Circle Connect: customer-growth assessments, opt-in helpers, consent-first introductions.
-- Introductions are never sent without the recipient's acceptance; contact details are only
-- shown after the recipient agrees to share them. Every state change is written to
-- audit_events by server code (lib/circle-connect/data.ts). No triggers or routines.
-- UUIDs are VARCHAR(36); all DATETIMEs are UTC (the pool runs with timezone 'Z').

-- Operators: scoped like other roles through member_roles.scope_chapter_id.
INSERT INTO roles (slug, label) VALUES
  ('connect_lead', 'Circle Connect Program Lead'),
  ('connect_matchmaker', 'Circle Connect Matchmaker');

-- One customer-growth profile (the founder's case) per member.
CREATE TABLE growth_profiles (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  chapter_id VARCHAR(36) NULL,                 -- copied from the member at submit, for scoping
  schema_version SMALLINT UNSIGNED NOT NULL,
  answers JSON NOT NULL,
  status ENUM('draft', 'submitted', 'needs_update', 'archived') NOT NULL DEFAULT 'draft',
  readiness ENUM('needs_clarity', 'ready_for_guidance', 'introduction_ready') NULL,
  readiness_reasons JSON NULL,
  readiness_overridden_by VARCHAR(36) NULL,
  readiness_override_reason VARCHAR(500) NULL,
  triage_status ENUM('new', 'needs_info', 'qualified', 'referred', 'closed') NOT NULL DEFAULT 'new',
  assigned_to VARCHAR(36) NULL,
  next_action_at DATETIME NULL,
  operator_note TEXT NULL,                     -- operators only, never shown to the member
  submitted_at DATETIME NULL,
  version INT UNSIGNED NOT NULL DEFAULT 0,     -- number of submissions
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY growth_profiles_member_uq (member_id),
  KEY growth_profiles_queue_idx (status, triage_status, submitted_at),
  KEY growth_profiles_chapter_idx (chapter_id),
  KEY growth_profiles_assigned_idx (assigned_to),
  CONSTRAINT growth_profiles_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT growth_profiles_chapter_fk FOREIGN KEY (chapter_id) REFERENCES chapters (id),
  CONSTRAINT growth_profiles_assigned_fk FOREIGN KEY (assigned_to) REFERENCES member_accounts (id),
  CONSTRAINT growth_profiles_override_fk FOREIGN KEY (readiness_overridden_by) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every submission is kept, so earlier answers and decisions are never silently overwritten.
CREATE TABLE growth_assessment_versions (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  profile_id VARCHAR(36) NOT NULL,
  version INT UNSIGNED NOT NULL,
  schema_version SMALLINT UNSIGNED NOT NULL,
  answers JSON NOT NULL,
  readiness ENUM('needs_clarity', 'ready_for_guidance', 'introduction_ready') NOT NULL,
  readiness_reasons JSON NOT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY growth_assessment_versions_uq (profile_id, version),
  CONSTRAINT growth_assessment_versions_profile_fk FOREIGN KEY (profile_id) REFERENCES growth_profiles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Who is willing to receive introduction requests, for which purposes. Off by default.
CREATE TABLE connect_preferences (
  member_id VARCHAR(36) NOT NULL PRIMARY KEY,
  as_buyer TINYINT(1) NOT NULL DEFAULT 0,
  as_connector TINYINT(1) NOT NULL DEFAULT 0,
  as_mentor TINYINT(1) NOT NULL DEFAULT 0,
  as_partner TINYINT(1) NOT NULL DEFAULT 0,
  industries VARCHAR(400) NOT NULL DEFAULT '',  -- comma-separated keys from lib/circle-connect/assessment.ts
  help_note VARCHAR(300) NOT NULL DEFAULT '',   -- shown (without name) when an operator suggests this helper
  monthly_cap TINYINT UNSIGNED NOT NULL DEFAULT 2,
  paused_at DATETIME NULL,
  policy_version VARCHAR(20) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT connect_preferences_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Operator suggestions for a founder. Founders see them without the helper's name.
CREATE TABLE connect_match_candidates (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  profile_id VARCHAR(36) NOT NULL,
  candidate_id VARCHAR(36) NOT NULL,
  purpose ENUM('buyer', 'connector', 'mentor', 'partner') NOT NULL,
  tier ENUM('high', 'possible', 'not_suitable') NOT NULL,
  reasons JSON NOT NULL,
  status ENUM('suggested', 'requested', 'dismissed') NOT NULL DEFAULT 'suggested',
  suggested_by VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY connect_match_candidates_uq (profile_id, candidate_id, purpose),
  KEY connect_match_candidates_candidate_idx (candidate_id),
  CONSTRAINT connect_match_candidates_profile_fk FOREIGN KEY (profile_id) REFERENCES growth_profiles (id),
  CONSTRAINT connect_match_candidates_candidate_fk FOREIGN KEY (candidate_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_match_candidates_by_fk FOREIGN KEY (suggested_by) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE connect_intro_requests (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  founder_id VARCHAR(36) NOT NULL,
  recipient_id VARCHAR(36) NOT NULL,
  candidate_id VARCHAR(36) NULL,               -- the suggestion it came from
  chapter_id VARCHAR(36) NULL,
  purpose ENUM('buyer', 'connector', 'mentor', 'partner') NOT NULL,
  goal VARCHAR(300) NOT NULL,
  why_this_person VARCHAR(500) NOT NULL,
  note VARCHAR(500) NOT NULL DEFAULT '',
  invitation_text TEXT NULL,                   -- approved by an operator before it reaches the recipient
  status ENUM('draft', 'submitted', 'under_review', 'awaiting_recipient', 'clarification_requested',
              'accepted', 'declined', 'expired', 'withdrawn', 'intro_sent',
              'conversation_scheduled', 'conversation_completed', 'closed') NOT NULL DEFAULT 'submitted',
  owner_id VARCHAR(36) NULL,
  clarification_question VARCHAR(500) NULL,
  clarification_answer VARCHAR(500) NULL,
  decline_note VARCHAR(500) NULL,              -- private to the recipient and operators
  closed_reason VARCHAR(300) NULL,
  invited_at DATETIME NULL,
  expires_at DATETIME NULL,
  decided_at DATETIME NULL,
  contact_shared_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- At most one open introduction per founder/recipient pair.
  open_pair_key VARCHAR(80) AS (
    IF(status IN ('draft', 'submitted', 'under_review', 'awaiting_recipient', 'clarification_requested',
                  'accepted', 'intro_sent', 'conversation_scheduled'),
       CONCAT(founder_id, ':', recipient_id), NULL)
  ) STORED,
  UNIQUE KEY connect_intro_open_pair_uq (open_pair_key),
  KEY connect_intro_founder_idx (founder_id, status),
  KEY connect_intro_recipient_idx (recipient_id, status, invited_at),
  KEY connect_intro_status_idx (status, expires_at),
  CONSTRAINT connect_intro_founder_fk FOREIGN KEY (founder_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_intro_recipient_fk FOREIGN KEY (recipient_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_intro_candidate_fk FOREIGN KEY (candidate_id) REFERENCES connect_match_candidates (id),
  CONSTRAINT connect_intro_owner_fk FOREIGN KEY (owner_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_intro_chapter_fk FOREIGN KEY (chapter_id) REFERENCES chapters (id),
  CONSTRAINT connect_intro_not_self CHECK (founder_id <> recipient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Voluntary follow-up, one per party per introduction. Missing feedback is simply absent.
CREATE TABLE connect_outcomes (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  intro_id VARCHAR(36) NOT NULL,
  member_id VARCHAR(36) NOT NULL,
  relevant ENUM('yes', 'no', 'not_sure') NULL,
  spoke ENUM('yes', 'no', 'pending') NULL,
  helpful TINYINT UNSIGNED NULL,               -- 1–5
  next_step ENUM('follow_up', 'not_now', 'closed') NULL,
  opportunity ENUM('yes', 'no', 'too_early') NULL,
  sale_reported TINYINT(1) NULL,               -- self-reported, never verified
  comment VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY connect_outcomes_uq (intro_id, member_id),
  CONSTRAINT connect_outcomes_intro_fk FOREIGN KEY (intro_id) REFERENCES connect_intro_requests (id),
  CONSTRAINT connect_outcomes_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_outcomes_helpful_range CHECK (helpful IS NULL OR helpful BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- "Don't send me requests from this member."
CREATE TABLE connect_blocks (
  blocker_id VARCHAR(36) NOT NULL,
  blocked_id VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocker_id, blocked_id),
  KEY connect_blocks_blocked_idx (blocked_id),
  CONSTRAINT connect_blocks_blocker_fk FOREIGN KEY (blocker_id) REFERENCES member_accounts (id),
  CONSTRAINT connect_blocks_blocked_fk FOREIGN KEY (blocked_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Consent ledger: every grant and withdrawal, with the policy version shown at the time.
CREATE TABLE consent_log (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  purpose VARCHAR(40) NOT NULL,
  granted TINYINT(1) NOT NULL,
  policy_version VARCHAR(20) NOT NULL,
  context_id VARCHAR(36) NULL,                 -- e.g. the introduction it applies to
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY consent_log_member_idx (member_id, purpose, created_at),
  CONSTRAINT consent_log_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_events (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  actor_id VARCHAR(36) NULL,                   -- NULL for system actions such as expiry
  action VARCHAR(60) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id VARCHAR(36) NOT NULL,
  detail JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY audit_events_entity_idx (entity_type, entity_id, created_at),
  KEY audit_events_actor_idx (actor_id, created_at),
  CONSTRAINT audit_events_actor_fk FOREIGN KEY (actor_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
