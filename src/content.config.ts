import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Every file in src/content/letters/ is one letter (blog post).
// You normally create and edit them in the CMS at /admin/, but plain Markdown files work too.
const letters = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/letters" }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    category: z.string(),
    date: z.coerce.date(),
    // Optional: leave empty and the read time is calculated from the text.
    readMinutes: z.number().optional(),
    // The checklist in the "In this letter" box at the top.
    takeaways: z.array(z.string()).default([]),
    // Optional: a photo or illustration (16:9) shown above the text and on the card.
    image: z.string().optional(),
    // Drafts are visible while running locally, but never published.
    draft: z.boolean().default(false),
  }),
});

export const collections = { letters };
