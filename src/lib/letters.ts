import { getCollection, type CollectionEntry } from "astro:content";

export type Letter = CollectionEntry<"letters">;

export const AUTHOR = "Jesse de Groot";
export const AUTHOR_AVATAR_SM = "/assets/avatars/avatar-02-sm.jpg";
export const AUTHOR_AVATAR = "/assets/avatars/avatar-02.jpg";

/** All letters, newest first. Drafts are only included while running `npm run dev`. */
export async function getLetters(): Promise<Letter[]> {
  const all = await getCollection("letters", ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[’']/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const letterUrl = (l: Letter) => `/letters/${l.id}/`;

export function readMinutes(l: Letter): number {
  if (l.data.readMinutes) return l.data.readMinutes;
  const words = (l.body ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const readLabel = (l: Letter) => `${readMinutes(l)}\u00a0min read`;

export const formatDateShort = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

// Each topic has one pastel and one smiley, used consistently over the whole site (BLOG-STIJL.md 8 and 11).
// Smileys 5, 6 and 7 are built the other way round (saturated circle, light face) and are left out of this mapping.
const TOPICS: Record<string, { tone: string; smiley: number }> = {
  "design thinking": { tone: "geel", smiley: 3 },
  business: { tone: "mint", smiley: 9 },
  mindset: { tone: "blauw", smiley: 2 },
  craft: { tone: "oranje", smiley: 4 },
  lifestyle: { tone: "roze", smiley: 1 },
};
const FALLBACK = [
  { tone: "zand", smiley: 8 },
  { tone: "blauw", smiley: 2 },
  { tone: "mint", smiley: 9 },
];

/** Pastel (`data-tone`) and smiley file for a category. Unknown categories get a stable pick. */
export function topicOf(category: string) {
  const known = TOPICS[category.trim().toLowerCase()];
  const pick = known ?? FALLBACK[[...category].reduce((n, c) => n + c.charCodeAt(0), 0) % FALLBACK.length];
  return { tone: pick.tone, smiley: `/assets/smileys-v2/smiley-v-${pick.smiley}.svg` };
}

/** Lower-cased text used by the filter on the letters page. */
export const searchText = (l: Letter) => `${l.data.category} ${l.data.title} ${l.data.excerpt}`.toLowerCase();

/** Categories ordered by how many letters they hold. */
export function categoriesOf(letters: Letter[]) {
  const counts = new Map<string, number>();
  letters.forEach((l) => counts.set(l.data.category, (counts.get(l.data.category) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
