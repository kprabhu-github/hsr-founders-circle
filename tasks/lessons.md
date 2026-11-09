
## 2026-11-09 · Cleaning up test data by pattern
- **Mistake:** after browser-testing Circle Connect with `AUTH_DEV_BYPASS`, I deleted every `dev-bypass-%` account. One of them (Dev Admin + super_admin role) existed before testing, so I removed the user's pre-existing local data. Restored it, but with a new id.
- **Rule:** before any test that writes to a shared/local database, record the ids that already exist (e.g. `SELECT id FROM member_accounts`) and delete only rows created after that snapshot. Never clean up by name/pattern alone.

## 2026-11-10 — Hostinger DB password loop
- A DB password containing `$` breaks on Next.js hosts (env values are `$`-expanded). Always generate DB passwords with `openssl rand -hex 16`, and generate them myself into the local file + clipboard (never displayed) instead of asking the user to type one.
- Diagnose from the server's runtime log error code (ER_ACCESS_DENIED vs ER_NO_SUCH_TABLE) before asking the user to redo steps.
- Screenshots pasted into chat overwrite the clipboard: re-copy secrets after the user sends one.
- When remote DB access is blocked, import a combined migrations SQL file through phpMyAdmin instead of looping on Remote MySQL.
