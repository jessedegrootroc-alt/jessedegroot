import type { APIRoute } from "astro";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";

// Home-screen icon for iPhone/iPad (and some chat apps): one smiley on the cream page colour.
export const GET: APIRoute = () => {
  const smiley = fs.readFileSync(path.join(process.cwd(), "public/assets/smileys-v2/smiley-v-4.svg"), "utf8");
  const inner = smiley.replace(/<svg[^>]*>/, "").replace("</svg>", "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
    <rect width="180" height="180" fill="#F3EFEA"/>
    <g transform="translate(24 24) scale(0.4561)">${inner}</g></svg>`;
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 180 } }).render().asPng();
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
