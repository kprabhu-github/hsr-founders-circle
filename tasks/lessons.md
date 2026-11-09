
## 2026-11-09 · Cleaning up test data by pattern
- **Mistake:** after browser-testing Circle Connect with `AUTH_DEV_BYPASS`, I deleted every `dev-bypass-%` account. One of them (Dev Admin + super_admin role) existed before testing, so I removed the user's pre-existing local data. Restored it, but with a new id.
- **Rule:** before any test that writes to a shared/local database, record the ids that already exist (e.g. `SELECT id FROM member_accounts`) and delete only rows created after that snapshot. Never clean up by name/pattern alone.
