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
}

export const products = data.items as Product[];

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
