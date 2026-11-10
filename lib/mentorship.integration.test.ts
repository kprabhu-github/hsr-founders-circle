// Runs against the DB_* database (npm run test:db). Skipped when not configured.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getDb } from "./db.ts";
import { cleanUp } from "./testing/cleanup.ts";
import { upsertGoogleMember } from "./members.ts";
import { createMentorApplication, createMentorshipRequest, findOpenMentorApplication, findOpenMentorshipRequest } from "./mentorship.ts";
import type { MentorApplicationInput, MentorshipRequestInput } from "./mentorship-options.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `mentor-test-${randomUUID()}`;
const memberIds: string[] = [];

const application: MentorApplicationInput = {
  expertise: ["sales", "hiring"],
  experienceYears: 10,
  jobTitle: "Founder, Test Co",
  linkedinUrl: "https://www.linkedin.com/in/test",
  availability: "2_4h_month",
  formats: ["one_to_one"],
  about: "Happy to help founders with their first sales hires and pipeline.",
};

const request: MentorshipRequestInput = {
  topic: "fundraising",
  companyStage: "early_revenue",
  challenge: "Should we raise a seed round now or keep growing on revenue for another year?",
  preferredFormat: "either",
};

describe("mentorship (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  after(async () => {
    const db = getDb();
    await cleanUp(db, async () => {
      if (memberIds.length > 0) {
        const marks = memberIds.map(() => "?").join(",");
        await db.query(`DELETE FROM mentor_applications WHERE member_id IN (${marks})`, memberIds);
        await db.query(`DELETE FROM mentorship_requests WHERE member_id IN (${marks})`, memberIds);
        await db.query(`DELETE FROM member_accounts WHERE id IN (${marks})`, memberIds);
      }
    });
  });

  test("a member can apply to mentor once while an application is open", async () => {
    const memberId = await upsertGoogleMember({ sub: `${RUN}-a`, email: "mentor@example.com", name: "Test Mentor" });
    memberIds.push(memberId);

    assert.equal(await findOpenMentorApplication(memberId), null);
    const first = await createMentorApplication(memberId, application);
    assert.equal(first.status, "created");
    assert.ok(await findOpenMentorApplication(memberId));

    const second = await createMentorApplication(memberId, application);
    assert.equal(second.status, "already_open");

    // Once reviewed, the member can apply again later.
    await getDb().execute("UPDATE mentor_applications SET status = 'declined' WHERE member_id = ?", [memberId]);
    assert.equal(await findOpenMentorApplication(memberId), null);
    assert.equal((await createMentorApplication(memberId, application)).status, "created");
  });

  test("stores what was submitted", async () => {
    const memberId = memberIds[0];
    const [rows] = await getDb().query(
      "SELECT expertise, experience_years, availability, formats FROM mentor_applications WHERE member_id = ? AND status = 'pending'",
      [memberId],
    );
    const row = (rows as Record<string, unknown>[])[0];
    assert.equal(row.expertise, "sales,hiring");
    assert.equal(row.experience_years, 10);
    assert.equal(row.availability, "2_4h_month");
    assert.equal(row.formats, "one_to_one");
  });

  test("a member can have one open mentorship request", async () => {
    const memberId = await upsertGoogleMember({ sub: `${RUN}-b`, email: "founder@example.com", name: "Test Founder" });
    memberIds.push(memberId);

    assert.equal((await createMentorshipRequest(memberId, request)).status, "created");
    assert.ok(await findOpenMentorshipRequest(memberId));
    assert.equal((await createMentorshipRequest(memberId, request)).status, "already_open");
  });

  test("an unknown member id is rejected by the database", async () => {
    await assert.rejects(createMentorshipRequest(randomUUID(), request));
  });
});
