// IndexNow: הודעה ל-Bing (ולמנועים שותפים) על עמודים חדשים/מעודכנים.
//   node scripts/indexnow.mjs           -> אחרי build: רק ב-production, רק עמודים מ-3 הימים האחרונים
//   node scripts/indexnow.mjs --all     -> חד-פעמי: כל כתובות ה-sitemap
// כישלון אף פעם לא מפיל את ה-build (תמיד יוצא עם קוד 0, פרט ל---all שמחזיר 1 בכישלון).
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { contentPages, SITE } from "./content-dates.mjs";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const DAYS = 3;
const all = process.argv.includes("--all");
const log = (m) => console.log(`[indexnow] ${m}`);

async function main() {
  const keyFile = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!keyFile) return log("לא נמצא קובץ מפתח ב-public, מדלג.");
  const key = keyFile.replace(".txt", "");

  let urlList;
  if (all) {
    const xml = readFileSync("dist/sitemap-0.xml", "utf8");
    urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  } else {
    if (process.env.CONTEXT !== "production") return log(`CONTEXT=${process.env.CONTEXT || "(לא מוגדר)"}, לא production, מדלג.`);
    const cutoff = Date.now() - DAYS * 24 * 3600 * 1000;
    urlList = contentPages().filter((p) => new Date(p.date).getTime() >= cutoff).map((p) => p.url);
    if (!urlList.length) return log(`אין עמודים חדשים/מעודכנים ב-${DAYS} הימים האחרונים, לא נשלח כלום.`);
  }

  const body = { host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList };
  log(`שולח ${urlList.length} כתובות...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const ok = res.status === 200 || res.status === 202;
  log(`תשובה: HTTP ${res.status} ${ok ? "(הצלחה)" : "(כישלון)"} ${(await res.text()).slice(0, 200)}`);
  if (!ok) process.exitCode = 1;
}

try {
  await main();
} catch (e) {
  log(`שגיאה: ${e.message}`);
  process.exitCode = 1;
}
if (!all) process.exitCode = 0; // לעולם לא להפיל build
