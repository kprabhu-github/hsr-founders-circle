-- Resource submissions from members: story suggestions (Startup News), story pitches
-- (Blogs), speaker nominations (Speakers) and investor-readiness requests (Investors).
-- Organizers review every one by hand before anything is published or introduced.

CREATE TABLE resource_submissions (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  member_id VARCHAR(36) NOT NULL,
  kind ENUM('news', 'blog', 'speaker', 'investor') NOT NULL,
  title VARCHAR(160) NOT NULL,
  details TEXT NOT NULL,
  link_url VARCHAR(500) NULL,
  status ENUM('pending', 'accepted', 'declined', 'closed') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY resource_submissions_member_kind_idx (member_id, kind, status),
  KEY resource_submissions_status_idx (status, kind),
  CONSTRAINT resource_submissions_member_fk FOREIGN KEY (member_id) REFERENCES member_accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
