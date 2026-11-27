import data from "../data/products.json";

export interface Product {
  id: string;
  category: string;
  tag?: string;
  meta?: string;
  title: string;
  text: string;
  bullets: string[];
  cta: string;
  href: string;
  cover: "featured-diamond" | "bag" | "diamond" | "oval";
  action: "link" | "form";
  formSuccess?: string;
  /** true = not shown on the site (kept so you can switch it back on). */
  hidden?: boolean;
  /** Your own thumbnail (landscape picture). Without it a typographic one is generated from `thumb`. */
  image?: string;
  /** The few words on the generated thumbnail. */
  thumb?: string;
}

import { fingerprint } from "./letters";

// Products marked `hidden` are kept in the data but not shown anywhere on the site.
export const products = (data.items as Product[]).filter((p) => !p.hidden);

// Products use the same pastel + smiley system as the letters.
const LOOK = {
  "featured-diamond": { tone: "roze", smiley: 8 },
  bag: { tone: "geel", smiley: 3 },
  diamond: { tone: "mint", smiley: 9 },
  oval: { tone: "blauw", smiley: 2 },
} as const;
export const productLook = (p: Product) => {
  const l = LOOK[p.cover] ?? LOOK.bag;
  return { tone: l.tone, smiley: `/assets/smileys-v2/smiley-v-${l.smiley}.svg` };
};

/** Thumbnail of a product: the uploaded image, or the generated one at /thumbs/products/<id>.png */
export const productThumb = (p: Product) => p.image || `/thumbs/products/${p.id}.png?v=${fingerprint((p.thumb || p.title.split(/\s+/).slice(0, 2).join(" ")) + productLook(p).tone)}`;
