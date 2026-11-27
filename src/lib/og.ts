// Builds the share image (1200 × 630 PNG) shown when a link is sent in WhatsApp, LinkedIn, iMessage, Slack, X…
// Social apps do not show SVG, so every letter gets a real PNG, generated at build time in the Webjoy house style.
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const font = (w: number) => fs.readFileSync(path.join(root, "src/assets/fonts", `satoshi-${w}.ttf`));
const dataUri = (file: string, mime: string) => `data:${mime};base64,${fs.readFileSync(path.join(root, "public", file)).toString("base64")}`;

type Node = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, children?: any, extra: Record<string, any> = {}): Node => ({
  type,
  props: { style: { display: "flex", ...style }, children, ...extra },
});

export interface OgOptions {
  title: string;
  label: string;            // e.g. "Design thinking"
  tone?: string;            // pastel behind the label, e.g. "#FFE7A3"
  smiley?: number;          // 1–9, see public/assets/smileys-v2
  host: string;             // e.g. "webjoy.com"
}

const PASTEL: Record<string, string> = { blauw: "#CFE0FF", geel: "#FFE7A3", mint: "#CCEEE5", roze: "#FFD9F7", zand: "#E3DCD2", oranje: "#FFD6C3", lila: "#CCB4E6" };
export const pastel = (tone: string) => PASTEL[tone] ?? PASTEL.zand;

// Share image in the Webjoy house style (BLOG-STIJL.md): cream page, ink text, one pastel label, one smiley cut off by the edge.
export async function renderOg({ title, label, tone = "#E3DCD2", smiley = 3, host }: OgOptions): Promise<Uint8Array> {
  const size = title.length <= 30 ? 84 : title.length <= 48 ? 72 : title.length <= 72 ? 60 : 52;

  const tree = h(
    "div",
    { boxSizing: "border-box", position: "relative", overflow: "hidden", width: 1200, height: 630, flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#323232", fontFamily: "Satoshi", backgroundColor: "#F3EFEA" },
    [
      h("img", { position: "absolute", right: -80, bottom: -110, width: 520, height: 520 }, undefined, { src: dataUri(`assets/smileys-v2/smiley-v-${smiley}.svg`, "image/svg+xml"), width: 520, height: 520 }),
      h("div", { justifyContent: "space-between", alignItems: "center" }, [
        h("img", { width: 165, height: 48 }, undefined, { src: dataUri("assets/logo/webjoy-logo.svg", "image/svg+xml"), width: 165, height: 48 }),
      ]),
      h("div", { flexDirection: "column", maxWidth: 700 }, [
        h("div", { alignSelf: "flex-start", padding: "10px 24px", borderRadius: 999, backgroundColor: tone, fontSize: 26, fontWeight: 500, marginBottom: 32 }, label),
        h("div", { fontSize: size, fontWeight: 500, lineHeight: 1.08, letterSpacing: -0.03 * size }, title),
      ]),
      h("div", { justifyContent: "space-between", alignItems: "center" }, [
        h("div", { alignItems: "center" }, [
          h("img", { width: 56, height: 56, borderRadius: 28, marginRight: 16, backgroundColor: "#E3DCD2" }, undefined, { src: dataUri("assets/jesse/jesse-avatar-160.png", "image/png"), width: 56, height: 56 }),
          h("div", { fontSize: 28, fontWeight: 500 }, "Jesse de Groot"),
          h("div", { fontSize: 26, fontWeight: 400, color: "rgba(50,50,50,0.8)", marginLeft: 16 }, `· ${host}`),
        ]),
      ]),
    ],
  );

  const svg = await satori(tree as any, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Satoshi", data: font(400), weight: 400, style: "normal" },
      { name: "Satoshi", data: font(500), weight: 500, style: "normal" },
      { name: "Satoshi", data: font(700), weight: 700, style: "normal" },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

const FACE: Record<string, string> = { blauw: "#8E92CB", geel: "#A57E40", mint: "#4A9A90", roze: "#ED789F", zand: "#A57E40", oranje: "#EC756A", lila: "#693469" };
export const faceColour = (tone: string) => FACE[tone] ?? FACE.zand;

// A typographic thumbnail (800 × 500) for a letter without its own picture: the theme's pastel, a soft organic shape in the theme's
// full colour, and a few big words in ink. It is what the card shows until you upload a real image in the CMS.
export async function renderThumb({ text, tone }: { text: string; tone: string }): Promise<Uint8Array> {
  const face = faceColour(tone);
  const blob = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><path d="M410 36C566 18 726 112 748 258C770 404 610 486 424 476C238 466 56 420 66 262C76 102 250 54 410 36Z" fill="${face}" fill-opacity="0.22"/></svg>`;
  const blobUri = `data:image/svg+xml;base64,${Buffer.from(blob).toString("base64")}`;
  const words = text.trim().split(/\s+/);
  const size = text.length <= 7 ? 168 : text.length <= 11 ? 128 : 100;
  const tree = h(
    "div",
    { position: "relative", overflow: "hidden", width: 800, height: 500, alignItems: "center", justifyContent: "center", backgroundColor: pastel(tone), fontFamily: "Satoshi", color: "#323232" },
    [
      h("img", { position: "absolute", left: 0, top: 0, width: 800, height: 500 }, undefined, { src: blobUri, width: 800, height: 500 }),
      h("div", { position: "relative", width: 620, justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 700, lineHeight: 1, letterSpacing: -0.04 * size }, words.join(" ")),
    ],
  );
  const svg = await satori(tree as any, {
    width: 800,
    height: 500,
    fonts: [
      { name: "Satoshi", data: font(500), weight: 500, style: "normal" },
      { name: "Satoshi", data: font(700), weight: 700, style: "normal" },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: 800 } }).render().asPng();
}
