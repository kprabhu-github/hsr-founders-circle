import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanText, redactContacts, editionTag, mergeRecords, nameKey, normalizeCity, normalizeFunding, normalizeModel, normalizeStage, normalizeTeamSize, parseLabels, recordsFromSheet, recordsFromWorkbook, safeLinkedIn, safeWebsite, slugify } from "./normalize.ts";
import { decodeXml } from "./xlsx.ts";

test("cleaning undoes Excel's date mangling and form junk", () => {
  assert.equal(normalizeTeamSize("45301.0"), "1-10");
  assert.equal(normalizeTeamSize("Nov-50"), "11-50");
  assert.equal(normalizeTeamSize("10-1"), "1-10");
  assert.equal(normalizeTeamSize("20-50 members"), "20-50");
  assert.equal(normalizeTeamSize("50+ members"), "50+");
  assert.equal(normalizeTeamSize("lots"), null);
  assert.equal(cleanText("#NAME?"), null);
  assert.equal(cleanText("  no "), null);
  assert.equal(cleanText("x".repeat(2000))?.length, 1500);
});

test("cleaning normalises cities, stages, models and funding", () => {
  assert.equal(normalizeCity("Bangalore"), "Bengaluru");
  assert.equal(normalizeCity("gurgaon, haryana"), "Gurugram");
  assert.equal(normalizeCity("ahmedabad"), "Ahmedabad");
  assert.equal(normalizeStage("Revenue Making"), "revenue");
  assert.equal(normalizeStage("Pre-MVP"), "pre_mvp");
  assert.equal(normalizeStage("no"), null);
  assert.deepEqual(parseLabels("{'label': 'Healthtech', 'value': 'Healthtech'}"), ["Healthtech"]);
  assert.equal(normalizeModel("{'value': 'B2B', 'label': 'B2B'}, {'label': 'B2C', 'value': 'B2C'}"), "B2B, B2C");
  assert.equal(normalizeModel("B2C, B2B"), "B2C, B2B");
  assert.equal(normalizeFunding("Yes, but currently looking for funding"), "Bootstrapped");
  assert.equal(normalizeFunding("Other (please specify)"), null);
});

test("links: websites must be real sites, LinkedIn must be LinkedIn", () => {
  assert.equal(safeWebsite("breatheesg.com"), "https://breatheesg.com/");
  assert.equal(safeWebsite("https://drive.google.com/file/d/abc"), null);
  assert.equal(safeWebsite("javascript:alert(1)"), null);
  assert.equal(safeLinkedIn("linkedin.com/in/someone"), "https://linkedin.com/in/someone");
  assert.equal(safeLinkedIn("https://evil.example/linkedin.com"), null);
  assert.equal(decodeXml("A &amp; B &#x2014; &lt;x&gt;"), "A & B — <x>");
});

test("names: de-duplicated across years, slugs are URL-safe", () => {
  assert.equal(nameKey("Acme Technologies Pvt. Ltd."), nameKey("ACME"));
  assert.equal(slugify("Café & Co. (Bengaluru)"), "cafe-co-bengaluru");
  assert.equal(editionTag(2025, "Top 100"), "Conquest '25 · Top 100");
  assert.equal(editionTag(2025, "All Registrations"), null);
});

const SHEET_26 = {
  name: "All Registrations",
  rows: [
    ["Startup Name", "Founder 1- Name", "Founder 1- Email", "Founder 1- Linkedin", "Founder 2- Name", "Founder 2- Email", "Founder 2- Phone", "Founder 2- Gender", "Sector", "Team Size", "Location", "Stage", "Business Model", "Problem Statement", "Problem Solution", "USPs", "Pitch Deck", "Funding Status", "MRR", "Monthly Burn"],
    ["Acme", "Asha", "asha@example.com", "linkedin.com/in/asha", "Ravi", "ravi@example.com", "9876543210", "Male", "Fintech", "1-10 members", "Bangalore", "MVP", "B2B", "Slow reconciliations", "Automated ledger for SMEs", "Fast", "https://drive.google.com/x", "Bootstrapped", "500000", "200000"],
    ["Half done", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ],
};

test("2026 layout: only allowed fields are extracted; contacts, gender and financials never are", () => {
  const r = recordsFromSheet(SHEET_26);
  assert.equal(r.layout, "conquest26");
  assert.equal(r.records.length, 1);
  assert.equal(r.skipped, 1, "incomplete registrations are skipped");
  const rec = r.records[0];
  assert.equal(rec.city, "Bengaluru");
  assert.equal(rec.teamSize, "1-10");
  assert.equal(rec.description, "Automated ledger for SMEs");
  assert.deepEqual(rec.founders, [{ name: "Asha", linkedinUrl: "https://linkedin.com/in/asha" }, { name: "Ravi", linkedinUrl: null }]);
  const json = JSON.stringify(rec);
  for (const secret of ["asha@example.com", "9876543210", "Male", "500000", "200000", "drive.google.com"]) assert.ok(!json.includes(secret), secret);
});

test("2025 layout: two-row header and repeated LinkedIn columns are read by position", () => {
  const sheet = {
    name: "Top 100",
    rows: [
      ["", "", "General Info", "", "", "", "Founder Details", "", "", "", "", "", "Description", "", "", "", ""],
      ["S. No.", "Startup Name", "Website", "City", "Stage", "Founder 1", "LinkedIn", "Email", "Founder 2", "LinkedIn", "Email", "Industry", "Business Model", "Problem Statement", "Solution", "USPs", "Monthly Burn (USD)"],
      ["1", "Beta Labs", "betalabs.in", "Pune", "Growth", "Meera", "linkedin.com/in/meera", "m@x.com", "Sam", "linkedin.com/in/sam", "s@x.com", "AI", "B2B, B2B2C", "Manual QA", "AI testing agent", "Speed", "9000"],
    ],
  };
  const r = recordsFromWorkbook([sheet]);
  assert.equal(r.layout, "conquest25");
  const rec = r.records[0];
  assert.deepEqual(rec.founders.map((f) => f.linkedinUrl), ["https://linkedin.com/in/meera", "https://linkedin.com/in/sam"]);
  assert.equal(rec.stage, "growth");
  assert.deepEqual(rec.editions, ["Conquest '25", "Conquest '25 · Top 100"]);
  assert.ok(!JSON.stringify(rec).includes("m@x.com") && !JSON.stringify(rec).includes("9000"));
});

test("merging: newer years fill and override, tags are combined", () => {
  const base = recordsFromSheet(SHEET_26).records[0];
  const older = { ...base, year: 2024, city: "Pune", editions: ["Conquest '24"], stage: null };
  const newer = { ...base, year: 2026, editions: ["Conquest '26 · Top 50"], stage: "growth" as const };
  const [m] = mergeRecords([newer, older]);
  assert.equal(m.city, "Bengaluru");
  assert.equal(m.stage, "growth");
  assert.equal(m.year, 2026);
  assert.deepEqual(m.editions, ["Conquest '24", "Conquest '26 · Top 50"]);
});

test("contact details typed into answers are removed, money and years are not", () => {
  assert.equal(redactContacts("Call 98765 43210 or +91-9876543210, mail a.b@x.co"), "Call [phone removed] or [phone removed], mail [email removed]");
  assert.equal(redactContacts("TAM ₹ 9,80,00,000 by 2030; 7000000000 is not a mobile"), "TAM ₹ 9,80,00,000 by 2030; 7000000000 is not a mobile".replace("7000000000", "[phone removed]"));
  assert.equal(redactContacts("Raised 50 lakh in 2024"), "Raised 50 lakh in 2024");
  assert.equal(cleanText("Reach us at hi@acme.in"), "Reach us at [email removed]");
});
