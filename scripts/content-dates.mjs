// קורא את תאריכי הפרסום/העדכון מקבצי ה-markdown של הבלוג והמדריכים.
// משמש גם את ה-sitemap (lastmod) וגם את IndexNow.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const SITE = "https://zebra-finance.co.il";

function frontmatter(file) {
  const m = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*?)\s*$/);
    if (kv) out[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const day = (v) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

// מחזיר [{ url, date }] — date = updatedDate אם קיים, אחרת pubDate
export function contentPages(root = process.cwd()) {
  const pages = [];
  const blogDir = join(root, "src/content/blog");
  for (const f of readdirSync(blogDir).filter((n) => n.endsWith(".md"))) {
    const fm = frontmatter(join(blogDir, f));
    if (fm.draft === "true") continue;
    const date = day(fm.updatedDate) || day(fm.pubDate);
    if (date) pages.push({ url: `${SITE}/blog/${f.replace(/\.md$/, "")}/`, date });
  }
  const guideDir = join(root, "src/pages/guide");
  for (const f of readdirSync(guideDir).filter((n) => n.endsWith(".md"))) {
    const fm = frontmatter(join(guideDir, f));
    const date = day(fm.updatedDate) || day(fm.pubDate);
    const slug = fm.slug || f.replace(/\.md$/, "");
    if (date) pages.push({ url: `${SITE}/guide/${slug}/`, date });
  }
  return pages;
}
