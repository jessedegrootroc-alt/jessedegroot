import type { APIRoute } from "astro";
import { getLetters, letterUrl, readLabel } from "../lib/letters";
import { products } from "../lib/products";

// Builds /search-index.js for the ⌘K search from your letters and products, so nothing has to be updated by hand.
export const GET: APIRoute = async () => {
  const letters = await getLetters();
  const items = [
    ...letters.map((l, i) => ({
      k: "letter",
      t: l.data.title,
      s: `${l.data.category} · ${readLabel(l)}`,
      u: letterUrl(l),
      x: l.data.excerpt,
      p: i < 3 ? 1 : 0,
    })),
    ...products.map((p, i) => ({
      k: "resource",
      t: p.title,
      s: p.category,
      u: p.action === "form" ? `/resources/#${p.id}` : p.href,
      x: p.text,
      p: i === 0 || p.id === "starter-kit" ? 1 : 0,
    })),
    { k: "page", t: "All letters", s: "Browse every letter by topic", u: "/letters/", x: "", p: 0 },
    { k: "page", t: "About Jesse de Groot", s: "My story and what I believe", u: "/about/", x: "", p: 1 },
    { k: "page", t: "Privacy policy", s: "How we handle your data", u: "/privacy/", x: "", p: 0 },
    { k: "page", t: "Terms of service", s: "The rules of the road", u: "/terms/", x: "", p: 0 },
  ];
  return new Response(`window.WJ_INDEX = ${JSON.stringify(items)};\n`, {
    headers: { "Content-Type": "application/javascript; charset=utf-8" },
  });
};
