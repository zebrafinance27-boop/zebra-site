// /llms.txt — נבנה מחדש בכל build, כך שמאמרים חדשים נכנסים אליו אוטומטית.
// החלקים הקבועים (כותרת, תקציר, מוצרים עיקריים, מידע נוסף) מועתקים כמו שהם.
// רשימות המאמרים נבנות מ-src/content/blog, מחולקות לפי הקטגוריה הראשונה של כל מאמר, מהחדש לישן.
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const SITE = "https://zebra-finance.co.il";

const HEADER = `# זברה פיננסים (Zebra) - תיווך וייעוץ הלוואות

> זברה היא חברת תיווך וייעוץ הלוואות מחיפה, שפועלת כ-3 שנים ועובדת מול כ-30 גופי מימון. היא מלווה לקוחות פרטיים ובעלי עסקים (עוסק מורשה ועוסק פטור) בכל הארץ. זברה אינה הגוף המלווה: היא בודקת את הנתונים של הלקוח ומגישה את הבקשה לגופי המימון המתאימים. התהליך מתבצע כולו מרחוק. בלי תשלום מראש: שכר הטרחה משולם בסוף התהליך, לאחר קבלת הכסף, בהתאם להסכם ההתקשרות. טלפון ו-WhatsApp: 054-599-5519. סלוגן: "עובדים בשבילך, לא בשביל הבנק".

## מוצרים עיקריים

- [הלוואה בשעבוד רכב](https://zebra-finance.co.il/loans/neged-rechev/): לרכב פרטי משנת 2012 ומעלה שרשום על שם הלקוח. עד 500,000 ש"ח ועד 100% משווי הרכב, בכפוף לנתוני הלקוח והרכב, ועד 100 תשלומים. תשובה ראשונית בתוך דקות, ובמקרים רבים כסף תוך 24 שעות. הרכב נשאר אצל הלקוח. מסמכים: ת"ז, רישיון רכב ואישור ניהול חשבון. מתאים גם כשהאשראי נפגע, או כשבהלוואה רגילה דורשים ערב.
- [הלוואה לכל מטרה](https://zebra-finance.co.il/loans/kol-matara/): עד 200,000 ש"ח, עד 120 תשלומים, בלי ערבים ובלי בטחונות. הכסף מגיע תוך עד 2 ימי עסקים מהאישור.
- [הלוואות לבעלי עסקים](https://zebra-finance.co.il/loans/baaley-asakim/): מסלול מהיר לעוסק מורשה עד 150,000 ש"ח. נדרשים ת"ז וספח בלבד, בלי ערב ובלי שעבוד, והכסף מגיע בדרך כלל תוך 24 עד 48 שעות מהאישור. יש גם מסלולים לעסק חדש ולעוסק פטור.
- [הלוואה כנגד נכס](https://zebra-finance.co.il/loans/neged-nechas/): מ-200,000 ש"ח, כמשכנתא ראשונה או שנייה. עד 85% משווי דירת מגורים, ועד 75% משווי נכס מסחרי, קרקע או מגרש. בכפוף לשמאות, לנתוני הלקוח ולאישור הגוף המממן. מתאים גם למי שהבנק סירב לו. כולל משכנתא הפוכה מגיל 55 והלוואה בשעבוד דירת ההורים.`;

const FOOTER = `## מידע נוסף

- [מאחורי הקלעים של האשראי: מה גופי המימון בודקים](https://zebra-finance.co.il/guide/credit-behind-the-scenes/)
- [עלינו](https://zebra-finance.co.il/about/)
- [המלצות לקוחות](https://zebra-finance.co.il/reviews/)
- [כל המאמרים](https://zebra-finance.co.il/blog/)`;

// סדר הקטגוריות וכותרות הסעיפים, כמו בקובץ המקורי
const SECTIONS: { key: string; title: string }[] = [
  { key: "car", title: "מדריכים: רכב" },
  { key: "any", title: "מדריכים: הלוואה לכל מטרה" },
  { key: "business", title: "מדריכים: בעלי עסקים" },
  { key: "property", title: "מדריכים: נכס" },
];
// מאמר בלי קטגוריה
const FALLBACK_TITLE = "מדריכים ומאמרים";

export const GET: APIRoute = async () => {
  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) =>
      b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.slug.localeCompare(b.slug)
  );

  const line = (p: (typeof posts)[number]) => `- [${p.data.title}](${SITE}/blog/${p.slug}/)`;
  const primary = (p: (typeof posts)[number]) => p.data.categories[0];

  const blocks: string[] = [HEADER];
  for (const s of SECTIONS) {
    const items = posts.filter((p) => primary(p) === s.key);
    if (items.length) blocks.push(`## ${s.title}\n\n${items.map(line).join("\n")}`);
  }
  const rest = posts.filter((p) => !SECTIONS.some((s) => s.key === primary(p)));
  if (rest.length) blocks.push(`## ${FALLBACK_TITLE}\n\n${rest.map(line).join("\n")}`);
  blocks.push(FOOTER);

  return new Response(blocks.join("\n\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
