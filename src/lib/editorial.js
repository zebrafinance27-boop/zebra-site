// כלי עזר לאזור המאמרים: איסוף פריטים (מאמרים + מדריכים), תמונות שער וזמן קריאה.
import { getCollection } from "astro:content";
import { BLOG_CATEGORIES } from "../data/blogCategories.js";
import { ART, FEATURED_SLUG } from "../data/articleArt.js";

// תמונות שער: src/assets/covers/<slug>.(webp|png|jpg|avif). אם אין קובץ, מוצגת מסגרת מותגית.
const coverFiles = import.meta.glob("/src/assets/covers/*.{webp,png,jpg,jpeg,avif}", { eager: true });
const covers = Object.fromEntries(
  Object.entries(coverFiles).map(([p, m]) => [p.split("/").pop().replace(/\.[^.]+$/, ""), m.default])
);
export const coverFor = (slug) => covers[slug] || null;

// זמן קריאה: עברית ~180 מילים בדקה
export const readMinutes = (text = "") => {
  const words = text
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`|\-]+/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / 180));
};

export const fmtDate = (d) => d.toLocaleDateString("he-IL", { year: "numeric", month: "long", day: "numeric" });

// כל הפריטים בעמוד המאמרים, מהחדש לישן
export async function getEditorialItems() {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  const guideMods = Object.values(import.meta.glob("../pages/guide/*.md", { eager: true }));
  const guides = guideMods
    .filter((g) => g.frontmatter && g.frontmatter.slug)
    .map((g) => {
      const f = g.frontmatter;
      return {
        slug: f.slug,
        href: `/guide/${f.slug}/`,
        title: f.breadcrumb || f.title,
        text: f.description,
        date: new Date(f.updatedDate || f.pubDate),
        tag: "מדריך",
        cats: [],
        minutes: readMinutes(g.rawContent ? g.rawContent() : ""),
        isGuide: true,
        more: "לקריאת המדריך",
      };
    });
  const items = [
    ...guides,
    ...posts.map((p) => ({
      slug: p.slug,
      href: `/blog/${p.slug}/`,
      title: p.data.title,
      text: p.data.excerpt || p.data.description,
      date: p.data.pubDate,
      tag: p.data.categories[0] && BLOG_CATEGORIES[p.data.categories[0]].label,
      cats: p.data.categories,
      minutes: readMinutes(p.body),
      isGuide: false,
      more: "לקריאת המאמר",
    })),
  ].sort((a, b) => b.date.valueOf() - a.date.valueOf());
  return items.map((it) => ({ ...it, art: ART[it.slug] || null, cover: coverFor(it.slug), featured: it.slug === FEATURED_SLUG }));
}
