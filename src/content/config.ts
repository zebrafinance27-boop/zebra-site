import { defineCollection, z } from "astro:content";

const blog = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    // כותרת לגוגל (Meta Title). אם ריקה: "כותרת המאמר | זברה"
    seoTitle: z.string().optional(),
    description: z.string(),
    pubDate: z.coerce.date(),
    // תאריך עדכון אחרון (לא חובה). אם קיים, מוצג במקום תאריך הפרסום
    updatedDate: z.coerce.date().optional(),
    // תמונה לכרטיס המאמר (לא חובה)
    cover: z.string().optional(),
    // באילו עמודי הלוואה המאמר יופיע. אפשר כמה:
    // car = כנגד רכב, business = בעלי עסקים, any = לכל מטרה, property = כנגד נכס
    categories: z.array(z.enum(["car", "business", "any", "property"])).default([]),
    // תקציר קצר לכרטיס המאמר. אם אין, מוצג ה-description
    excerpt: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// המלצות לקוחות — לכל המלצה קובץ. מוצגת באתר רק אם approved=true.
const testimonials = defineCollection({
  type: "content",
  schema: z.object({
    name: z.string().default("לקוח/ה"),
    city: z.string().optional().default(""),
    rating: z.coerce.number().min(1).max(5).default(5),
    approved: z.boolean().default(false),
    date: z.coerce.date().optional(),
  }),
});

export const collections = { blog, testimonials };
