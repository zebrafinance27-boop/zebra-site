import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { contentPages } from "./scripts/content-dates.mjs";

// lastmod רק לעמודי בלוג ומדריכים, לפי updatedDate / pubDate. שאר העמודים בלי lastmod.
const lastmodByUrl = new Map(contentPages().map((p) => [p.url, p.date]));

export default defineConfig({
  site: "https://zebra-finance.co.il",
  integrations: [
    sitemap({
      serialize(item) {
        const date = lastmodByUrl.get(item.url);
        if (date) item.lastmod = date;
        return item;
      },
    }),
  ],
});
