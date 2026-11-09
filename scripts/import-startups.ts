// Imports Conquest startup exports into the Premium startup directory.
//
//   npm run db:import-startups -- --dry-run "<file1.xlsx>" "<file2.xlsx>"
//   npm run db:import-startups -- --consent "Written consent from founders to list company details,
//       founder names and LinkedIn for HSR Founders Circle members; signed copies in <location>" "<files…>"
//
// Only company facts, founder names and LinkedIn are read. Emails, phone numbers, gender,
// revenue, burn, valuation, pitch decks and demo links are never imported.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readWorkbook } from "../lib/startups/xlsx.ts";
import { recordsFromWorkbook, type StartupRecord } from "../lib/startups/normalize.ts";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const consentAt = args.indexOf("--consent");
const consent = consentAt >= 0 ? args[consentAt + 1] ?? "" : "";
const files = args.filter((a, i) => !a.startsWith("--") && i !== consentAt + 1);

function pct(n: number, d: number) { return d ? `${Math.round((n / d) * 100)}%` : "—"; }

function report(label: string, records: StartupRecord[]) {
  const has = (k: keyof StartupRecord) => records.filter((r) => (Array.isArray(r[k]) ? (r[k] as unknown[]).length : r[k])).length;
  console.log(`  ${label}: ${records.length} startups · website ${pct(has("websiteUrl"), records.length)} · city ${pct(has("city"), records.length)} · sector ${pct(has("sector"), records.length)} · stage ${pct(has("stage"), records.length)} · founders ${pct(has("founders"), records.length)}`);
}

async function main() {
  if (files.length === 0) throw new Error("Pass one or more .xlsx files.");
  if (!dryRun && consent.trim().length < 20) throw new Error('Real imports need --consent "<what founders agreed to, and where the written consent is kept>".');

  const parsed = [];
  for (const file of files) {
    const buf = await readFile(file);
    const wb = recordsFromWorkbook(readWorkbook(buf));
    if (!wb.layout) { console.log(`- ${path.basename(file)}: no startup sheet recognised, skipped`); continue; }
    parsed.push({ file, sha: createHash("sha256").update(buf).digest("hex"), ...wb });
    console.log(`- ${path.basename(file)} (${wb.layout}): ${wb.rowsRead} rows read, ${wb.skipped} incomplete skipped`);
    report("clean", wb.records);
  }
  const union = new Set(parsed.flatMap((p) => p.records.map((r) => r.nameKey)));
  console.log(`\nUnique startups across files: ${union.size}`);
  if (dryRun) { console.log("Dry run: nothing was written."); return; }

  const { importRecords } = await import("../lib/startups/store.ts");
  const { getDb } = await import("../lib/db.ts");
  try {
    // Oldest file first, so newer years override older details.
    for (const p of parsed.sort((a, b) => (a.records[0]?.year ?? 0) - (b.records[0]?.year ?? 0))) {
      const label = `Conquest '${String(p.records[0]?.year ?? "").slice(2)}`;
      const r = await importRecords(p.records, { sourceLabel: label, fileName: path.basename(p.file), fileSha256: p.sha, consentBasis: consent, rowsRead: p.rowsRead, skipped: p.skipped });
      console.log(`Imported ${label}: ${r.created} created, ${r.updated} updated (batch ${r.batchId})`);
    }
  } finally {
    await getDb().end();
  }
}

main().catch((error) => {
  console.error(`Import failed: ${(error as Error).message}`);
  process.exitCode = 1;
});
