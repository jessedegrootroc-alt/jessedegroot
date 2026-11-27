// Turns a Markdown image on its own line into <figure><img><figcaption>.
//   ![Alt text](/uploads/chart.png "Caption shown under the image")
// - alt text is required for accessibility and email (build warns when it is missing)
// - the title becomes the caption
// - width and height are read from the file in /public so the page never jumps while loading
import sharp from "sharp";
import { existsSync } from "node:fs";
import path from "node:path";

const isBlank = (n) => n.type === "text" && !n.value.trim();

export function rehypeFigures() {
  return async (tree, file) => {
    const jobs = [];

    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === "element" && child.tagName === "p") {
          const kids = child.children.filter((c) => !isBlank(c));
          const img = kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "img" ? kids[0] : null;
          if (img) {
            jobs.push(prepare(img, file));
            const caption = img.properties?.title;
            if (caption) delete img.properties.title;
            return {
              type: "element",
              tagName: "figure",
              properties: {},
              children: [img, ...(caption ? [{ type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: String(caption) }] }] : [])],
            };
          }
        }
        walk(child);
        return child;
      });
    };

    walk(tree);
    await Promise.all(jobs);
  };
}

async function prepare(img, file) {
  const props = (img.properties ||= {});
  props.loading = "lazy";
  props.decoding = "async";
  if (!props.alt) console.warn(`[images] Missing alt text for ${props.src} in ${path.basename(file?.path || "letter")}. Describe the image for people who can't see it.`);
  const src = String(props.src || "");
  if (src.startsWith("/")) {
    const local = path.join(process.cwd(), "public", src);
    if (existsSync(local)) {
      try {
        const { width, height } = await sharp(local).metadata();
        if (width && height) { props.width = width; props.height = height; }
      } catch { /* ignore unreadable files */ }
    } else {
      console.warn(`[images] File not found: ${src}`);
    }
  }
}
