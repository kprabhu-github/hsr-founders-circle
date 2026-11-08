-- Mentorship: members can apply to mentor, and ask for a mentor.
-- Organizers review both by hand; matching is done by people, not an algorithm.
-- One open application / request per member at a time (closed rows are kept as history).

CREATE TABLE mentor_applications (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  expertise VARCHAR(400) NOT NULL,           -- comma-separated keys from lib/mentorship.ts
  experience_years TINYINT UNSIGNED NOT NULL,
  job_title VARCHAR(160) NOT NULL,
  linkedin_url VARCHAR(300) NULL,
  availability ENUM('1h_month', '2_4h_month', '4h_plus_month') NOT NULL,
  formats VARCHAR(200) NOT NULL,             -- comma-separated keys from lib/mentorship.ts
  about TEXT NOT NULL,
  status ENUM('pending', 'approved', 'declined', 'withdrawn') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  open_key VARCHAR(36) AS (IF(status = 'pending', member_id, NULL)) STORED,
  UNIQUE KEY mentor_applications_one_open_uq (open_key),
  KEY mentor_applications_member_idx (member_id),
  KEY mentor_applications_status_idx (status),
  CONSTRAINT mentor_applications_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE mentorship_requests (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  topic VARCHAR(40) NOT NULL,                -- key from lib/mentorship.ts
  company_stage VARCHAR(40) NOT NULL,        -- key from lib/mentorship.ts
  challenge TEXT NOT NULL,
  preferred_format VARCHAR(40) NOT NULL,     -- key from lib/mentorship.ts
  status ENUM('pending', 'matched', 'closed') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  open_key VARCHAR(36) AS (IF(status = 'pending', member_id, NULL)) STORED,
  UNIQUE KEY mentorship_requests_one_open_uq (open_key),
  KEY mentorship_requests_member_idx (member_id),
  KEY mentorship_requests_status_idx (status),
  CONSTRAINT mentorship_requests_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
