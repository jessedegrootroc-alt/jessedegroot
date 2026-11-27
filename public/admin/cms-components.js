// Extra buttons for the text editor in the CMS (loaded by /admin/).
// "Newsletter form" inserts an email form inside a letter, wherever you place your cursor.

const NEWSLETTER_DEFAULT_HEADING = "Get 2 free letters a week";
const NEWSLETTER_DEFAULT_TEXT = "Join 196,000+ designers reading about design, the internet and the future.";
const attr = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unattr = (s) => String(s || "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

CMS.registerEditorComponent({
  id: "newsletter",
  label: "Newsletter form",
  icon: "mail",
  fields: [
    {
      label: "Style",
      name: "style",
      widget: "select",
      default: "inline",
      options: [
        { label: "Inline: just the email field and a button", value: "inline" },
        { label: "Box: with a heading and a short text", value: "box" },
      ],
    },
    { label: "Heading (box only)", name: "heading", widget: "string", required: false, default: NEWSLETTER_DEFAULT_HEADING },
    { label: "Text (box only)", name: "text", widget: "text", required: false, default: NEWSLETTER_DEFAULT_TEXT },
  ],
  // The line that is stored in the Markdown file:
  pattern: /^<div data-newsletter="(inline|box)"(?: data-heading="([^"]*)")?(?: data-text="([^"]*)")?><\/div>$/,
  fromBlock(match) {
    return { style: match[1], heading: unattr(match[2]) || NEWSLETTER_DEFAULT_HEADING, text: unattr(match[3]) || NEWSLETTER_DEFAULT_TEXT };
  },
  toBlock(obj) {
    if (obj.style !== "box") return '<div data-newsletter="inline"></div>';
    const custom = (obj.heading && obj.heading !== NEWSLETTER_DEFAULT_HEADING) || (obj.text && obj.text !== NEWSLETTER_DEFAULT_TEXT);
    return custom
      ? `<div data-newsletter="box" data-heading="${attr(obj.heading)}" data-text="${attr(obj.text)}"></div>`
      : '<div data-newsletter="box"></div>';
  },
  // What you see in the preview next to the editor:
  toPreview(obj) {
    const field = '<span style="flex:1;padding:12px 20px;border-radius:999px;border:1px solid #c7cbf5;color:#6b72a8;background:#f2f3ff;font:14px sans-serif">Your email address</span>';
    const button = '<span style="padding:12px 20px;border-radius:999px;background:#8e97fd;color:#03041a;font:700 14px sans-serif">Subscribe for free</span>';
    if (obj.style !== "box") return `<div style="display:flex;gap:8px;margin:24px 0">${field}${button}</div>`;
    return `<div style="margin:24px 0;padding:24px;border-radius:16px;background:#eceeff;font-family:sans-serif"><strong style="font-size:20px">${attr(obj.heading)}</strong><p style="color:#555;margin:8px 0 16px">${attr(obj.text)}</p><div style="display:flex;gap:8px">${field}${button}</div></div>`;
  },
});
