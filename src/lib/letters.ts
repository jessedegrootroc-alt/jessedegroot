import { getCollection, type CollectionEntry } from "astro:content";

export type Letter = CollectionEntry<"letters">;

export const AUTHOR = "Jesse de Groot";
export const AUTHOR_AVATAR_SM = "/assets/jesse/jesse-avatar-160.webp";
export const AUTHOR_AVATAR = "/assets/jesse/jesse-uitsnede-800.webp";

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

export const formatDayMonth = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

// The five themes of the Koe Letter (thedankoe.com): each has one pastel and one smiley, used consistently over the whole site.
// Smileys 5, 6 and 7 are built the other way round (saturated circle, light face) and are left out of this mapping.
const TOPICS: Record<string, { tone: string; smiley: number }> = {
  entrepreneurship: { tone: "mint", smiley: 9 },
  lifestyle: { tone: "roze", smiley: 1 },
  "mental mastery": { tone: "lila", smiley: 2 },
  philosophy: { tone: "geel", smiley: 3 },
  "self-improvement": { tone: "oranje", smiley: 4 },
};
const FALLBACK = [
  { tone: "zand", smiley: 8 },
  { tone: "lila", smiley: 2 },
  { tone: "mint", smiley: 9 },
];

const FACE: Record<string, string> = { mint: "#4A9A90", roze: "#ED789F", lila: "#693469", geel: "#A57E40", oranje: "#EC756A", zand: "#A57E40", blauw: "#8E92CB" };

// Short fingerprint of the thumbnail's words and colour: the address changes when they change, so browsers never show an old thumbnail.
export const fingerprint = (s: string) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
export const thumbWords = (l: Letter) => l.data.thumb || l.data.title.split(/\s+/).slice(0, 2).join(" ");

/** Thumbnail for a letter: the uploaded image, or the generated one at /thumbs/<slug>.png */
export const thumbUrl = (l: Letter) => l.data.image || `/thumbs/${l.id}.png?v=${fingerprint(thumbWords(l) + topicOf(l.data.category).tone)}`;

/** Pastel (`data-tone`) and smiley file for a category. Unknown categories get a stable pick. */
export function topicOf(category: string) {
  const known = TOPICS[category.trim().toLowerCase()];
  const pick = known ?? FALLBACK[[...category].reduce((n, c) => n + c.charCodeAt(0), 0) % FALLBACK.length];
  return { tone: pick.tone, face: FACE[pick.tone], smiley: `/assets/smileys-v2/smiley-v-${pick.smiley}.svg` };
}

/** Intro text for each theme page (/themes/<slug>/). Unknown categories get a generic intro. */
const THEME_COPY: Record<string, { title: string; lead: string }> = {
  entrepreneurship: { title: "Build something of your own.", lead: "Turn what you know into a one-person business: finding an idea, shipping it and getting paid for it, without a team or a pile of money." },
  lifestyle: { title: "Design the days you want to live.", lead: "Work less, create more and organise your time, energy and surroundings around what actually matters to you." },
  "mental mastery": { title: "Think clearer, focus deeper.", lead: "The mental models, habits and focus practices behind a calm, sharp mind." },
  philosophy: { title: "Big questions, practical answers.", lead: "Old ideas on meaning, purpose and the good life, translated into things you can use this week." },
  "self-improvement": { title: "Become a little better, every week.", lead: "Small, honest steps to build better habits, grow your skills and keep going when motivation fades." },
};

/** The page for one theme: its address, title and intro. */
export function themeOf(category: string) {
  const copy = THEME_COPY[category.trim().toLowerCase()];
  return {
    url: `/themes/${slugify(category)}/`,
    title: copy?.title ?? `Letters about ${category.toLowerCase()}.`,
    lead: copy?.lead ?? `Everything I’ve written about ${category.toLowerCase()}, newest first.`,
  };
}

/** Lower-cased text used by the filter on the letters page. */
export const searchText = (l: Letter) => `${l.data.category} ${l.data.title} ${l.data.excerpt}`.toLowerCase();

/** Categories ordered by how many letters they hold. */
export function categoriesOf(letters: Letter[]) {
  const counts = new Map<string, number>();
  letters.forEach((l) => counts.set(l.data.category, (counts.get(l.data.category) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
