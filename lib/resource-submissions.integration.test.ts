// Runs against the DB_* database (npm run test:db). Skipped when not configured.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getDb } from "./db.ts";
import { upsertGoogleMember } from "./members.ts";
import { countOpenSubmissions, createSubmission } from "./resource-submissions.ts";
import type { SubmissionInput } from "./resource-submissions-options.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `submission-test-${randomUUID()}`;
let memberId = "";

const pitch: SubmissionInput = {
  kind: "blog",
  title: "How we found our first ten customers",
  details: "Three months of conversations with shop owners before anyone paid, and what changed our pitch.",
  linkUrl: null,
};

describe("resource submissions (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  after(async () => {
    if (memberId) {
      await getDb().execute("DELETE FROM resource_submissions WHERE member_id = ?", [memberId]);
      await getDb().execute("DELETE FROM member_accounts WHERE id = ?", [memberId]);
    }
    await getDb().end();
  });

  test("allows up to three open submissions of a kind, then asks the member to wait", async () => {
    memberId = await upsertGoogleMember({ sub: RUN, email: "writer@example.com", name: "Test Writer" });
    for (let i = 0; i < 3; i++) assert.equal((await createSubmission(memberId, pitch)).status, "created");
    assert.equal(await countOpenSubmissions(memberId, "blog"), 3);
    assert.equal((await createSubmission(memberId, pitch)).status, "too_many_open");
  });

  test("limits are per kind, and reviewed submissions free up a slot", async () => {
    assert.equal((await createSubmission(memberId, { ...pitch, kind: "speaker" })).status, "created");
    await getDb().execute("UPDATE resource_submissions SET status = 'accepted' WHERE member_id = ? AND kind = 'blog' LIMIT 1", [memberId]);
    assert.equal((await createSubmission(memberId, pitch)).status, "created");
  });
});
