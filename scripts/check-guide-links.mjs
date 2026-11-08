// Checks every official link in the government support guide and the funding directory still loads.
// Usage: npm run check:guide-links
// Some sites block automated requests or serve incomplete TLS chains (e.g. eitbt.karnataka.gov.in);
// anything that fails here should be
// opened in a normal browser before removing it. Update GUIDE_LAST_CHECKED afterwards.
import { ALL_GUIDE_URLS, GUIDE_LAST_CHECKED } from "../lib/government-support.ts";
import { DIRECTORY_LAST_CHECKED, FUNDERS } from "../lib/funding/directory.ts";

const FUNDER_URLS = FUNDERS.flatMap((f) => [f.websiteUrl, f.applyUrl, f.sourceUrl]).filter(Boolean);

const BROWSER_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const TIMEOUT_MS = 25_000;

async function check(url) {
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": BROWSER_UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const looksLikeErrorPage = /errorpage|page-not-found|404/i.test(res.url) && res.url !== url;
    return { url, ok: res.ok && !looksLikeErrorPage, status: res.status, finalUrl: res.url };
  } catch (error) {
    return { url, ok: false, status: 0, finalUrl: "", error: error instanceof Error ? error.message : String(error) };
  }
}

const results = await Promise.all([...new Set([...ALL_GUIDE_URLS, ...FUNDER_URLS])].map(check));
for (const r of results) {
  console.log(`${r.ok ? "OK  " : "FAIL"} ${String(r.status).padStart(3)}  ${r.url}${r.error ? `  (${r.error})` : ""}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} links OK. Guide last checked ${GUIDE_LAST_CHECKED}; funding directory last checked ${DIRECTORY_LAST_CHECKED}.`);
if (failed.length > 0) process.exitCode = 1;
