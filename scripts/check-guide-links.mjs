// Checks every official link in the government support guide still loads.
// Usage: npm run check:guide-links
// Some government sites block automated requests; anything that fails here should be
// opened in a normal browser before removing it. Update GUIDE_LAST_CHECKED afterwards.
import { ALL_GUIDE_URLS, GUIDE_LAST_CHECKED } from "../lib/government-support.ts";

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

const results = await Promise.all([...new Set(ALL_GUIDE_URLS)].map(check));
for (const r of results) {
  console.log(`${r.ok ? "OK  " : "FAIL"} ${String(r.status).padStart(3)}  ${r.url}${r.error ? `  (${r.error})` : ""}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} links OK. Guide says "last checked ${GUIDE_LAST_CHECKED}".`);
if (failed.length > 0) process.exitCode = 1;
