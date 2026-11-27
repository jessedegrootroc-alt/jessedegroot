import type { APIRoute } from "astro";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";

// The logo as PNG for email (mail programs do not show SVG). Dark text, for the light email.
export const GET: APIRoute = () => {
  const svg = fs.readFileSync(path.join(process.cwd(), "public/assets/logo/webjoy-logo.svg"), "utf8");
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 372 } }).render().asPng(); // 3x for sharp screens, shown at 124 px
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
