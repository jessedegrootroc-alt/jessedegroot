import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { rehypeFigures } from "./src/lib/rehype-figures.mjs";
import { subscribeDevApi } from "./server/dev-middleware.mjs";

// Set SITE_URL (see .env.example) to your real domain before you deploy.
// Share links, link previews, the sitemap and the RSS feed all use it.
const site = process.env.SITE_URL || "https://example.com";

export default defineConfig({
  site,
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  integrations: [
    // Personal and system pages stay out of the sitemap.
    sitemap({ filter: (page) => !/\/(saved|admin|email)\/?$/.test(page) && !page.includes("/404") }),
  ],
  // Images in letters become <figure> with a caption, real dimensions and lazy loading.
  markdown: { rehypePlugins: [rehypeFigures] },
  // /api/subscribe while developing; online it is served by netlify/functions or api/ (see docs/EMAIL-SETUP.md).
  vite: { plugins: [subscribeDevApi()] },
});
