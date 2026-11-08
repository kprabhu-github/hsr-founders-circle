import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLinkedinUrl, validateMentorApplication, validateMentorshipRequest } from "./mentorship-options.ts";

const goodApplication = {
  expertise: ["sales", "hiring"],
  experienceYears: "12",
  jobTitle: "Co-founder, Acme Labs",
  linkedinUrl: "linkedin.com/in/someone",
  availability: "2_4h_month",
  formats: ["one_to_one", "hot_seat"],
  about: "Built and sold a B2B SaaS company; happy to help with first customers and early hiring.",
  promise: "yes",
};

test("accepts a complete mentor application and normalises the LinkedIn URL", () => {
  const result = validateMentorApplication(goodApplication);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.experienceYears, 12);
    assert.equal(result.data.linkedinUrl, "https://linkedin.com/in/someone");
    assert.deepEqual(result.data.expertise, ["sales", "hiring"]);
  }
});

test("rejects missing, unknown and too many expertise areas", () => {
  for (const expertise of [[], ["astrology"], ["sales", "hiring", "tech", "legal", "finance"]]) {
    const result = validateMentorApplication({ ...goodApplication, expertise });
    assert.equal(result.ok, false);
    if (!result.ok) assert.ok(result.errors.expertise);
  }
});

test("rejects bad experience values", () => {
  for (const experienceYears of ["", "0", "61", "five", "3.5", "-2"]) {
    const result = validateMentorApplication({ ...goodApplication, experienceYears });
    assert.equal(result.ok, false, experienceYears);
  }
});

test("requires the mentor promise and a meaningful description", () => {
  const noPromise = validateMentorApplication({ ...goodApplication, promise: undefined });
  assert.equal(noPromise.ok, false);
  const shortAbout = validateMentorApplication({ ...goodApplication, about: "I can help." });
  assert.equal(shortAbout.ok, false);
  const longAbout = validateMentorApplication({ ...goodApplication, about: "x".repeat(1201) });
  assert.equal(longAbout.ok, false);
});

test("only accepts https LinkedIn links", () => {
  assert.equal(normalizeLinkedinUrl(""), null);
  assert.equal(normalizeLinkedinUrl("https://www.linkedin.com/in/a-b"), "https://www.linkedin.com/in/a-b");
  for (const bad of ["http://linkedin.com/in/x", "https://evil.com/linkedin.com", "javascript:alert(1)", "https://linkedin.com.evil.com/in/x", "https://linkedin.com/"]) {
    assert.equal(normalizeLinkedinUrl(bad), "invalid", bad);
  }
});

test("strips control characters before validating", () => {
  const result = validateMentorApplication({ ...goodApplication, jobTitle: "\u0000\u0007 Co-founder \u001f" });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.data.jobTitle, "Co-founder");
});

const goodRequest = {
  topic: "fundraising",
  companyStage: "early_revenue",
  challenge: "We have 20 paying customers and want to understand whether to raise a seed round now or wait.",
  preferredFormat: "either",
  consent: "yes",
};

test("accepts a complete mentorship request", () => {
  assert.equal(validateMentorshipRequest(goodRequest).ok, true);
});

test("rejects requests with unknown options, short descriptions or no consent", () => {
  for (const change of [{ topic: "magic" }, { companyStage: "unicorn" }, { preferredFormat: "carrier pigeon" }, { challenge: "Help!" }, { consent: "no" }]) {
    assert.equal(validateMentorshipRequest({ ...goodRequest, ...change }).ok, false, JSON.stringify(change));
  }
});
