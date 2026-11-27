// Email-ready versions of the letters.
//
// Email programs ignore most of what makes a website look good: no external CSS, no modern layout, no web fonts, often no images
// until the reader allows them. So an email is built differently from a web page:
//  - one 600px column in tables, every style written inline
//  - links and images are absolute (https://…); images are PNG/JPG (SVG does not work in Gmail or Outlook)
//  - a hidden "preheader" line that shows next to the subject in the inbox
//  - a bulletproof button (a table cell, not an image) so it still shows when images are blocked
//  - a footer with the unsubscribe link: the email service replaces the merge tag at send time (it is required by law)
//  - a light version for most readers, plus a dark version for mail apps that support it (Apple Mail, iOS)
import MarkdownIt from "markdown-it";
import sanitizeHtml from "sanitize-html";
import { AUTHOR, formatDate, letterUrl, readLabel, type Letter } from "./letters";
import { SITE_NAME } from "./site";

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });

export const EMAIL = {
  bg: "#F3EFEA",       // --crm
  card: "#FFFFFF",     // --wit
  ink: "#323232",      // --inkt
  body: "#323232",
  muted: "#5B5B5B",    // --tekst-twee (80% ink) on white
  line: "#E8DFD5",     // --rand
  link: "#323232",     // links are ink with an underline (BLOG-STIJL.md 4.2)
  accent: "#1A1A1A",   // --donker: the main button is the black pill
  orange: "#FF864A",   // --oranje: shapes only (the quote line)
  font: "'Google Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif", // Google Sans Flex is not available in mail programs
};

/** The text the email service swaps for each reader's own unsubscribe link. */
export function unsubscribeTag(env: Record<string, string | undefined> = {}): string {
  if (env.EMAIL_UNSUBSCRIBE_TAG) return env.EMAIL_UNSUBSCRIBE_TAG;
  return (env.EMAIL_PROVIDER || "").toLowerCase() === "buttondown" ? "{{ unsubscribe_url }}" : "{$unsubscribe}";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Markdown body -> clean, inline-styled HTML that survives Gmail, Outlook and Apple Mail. */
export function emailBody(markdown: string, site: URL | string): string {
  const abs = (u: string) => new URL(u, site).href;
  const text = `font-family:${EMAIL.font};color:${EMAIL.body};font-size:17px;line-height:28px;`;
  const style = (s: string) => ({ style: s });
  const body = markdown.replace(/<div data-newsletter[^>]*><\/div>/g, ""); // forms don't work in email
  return sanitizeHtml(md.render(body), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "figure", "figcaption", "h1", "h2", "h3", "hr"]),
    allowedAttributes: { a: ["href", "title", "style", "class"], img: ["src", "alt", "title", "width", "height", "style"], "*": ["style", "class"] },
    transformTags: {
      p: (t) => ({ tagName: t, attribs: { ...style(`margin:0 0 20px;${text}`), class: "em-t" } }),
      li: (t) => ({ tagName: t, attribs: { ...style(`margin:0 0 8px;${text}`), class: "em-t" } }),
      ul: (t) => ({ tagName: t, attribs: style("margin:0 0 20px;padding:0 0 0 24px;") }),
      ol: (t) => ({ tagName: t, attribs: style("margin:0 0 20px;padding:0 0 0 24px;") }),
      h1: (t) => ({ tagName: "h2", attribs: { ...style(`margin:36px 0 12px;font-family:${EMAIL.font};font-size:24px;line-height:30px;font-weight:700;color:${EMAIL.ink};`), class: "em-h" } }),
      h2: (t) => ({ tagName: t, attribs: { ...style(`margin:36px 0 12px;font-family:${EMAIL.font};font-size:24px;line-height:30px;font-weight:700;color:${EMAIL.ink};`), class: "em-h" } }),
      h3: (t) => ({ tagName: t, attribs: { ...style(`margin:28px 0 8px;font-family:${EMAIL.font};font-size:20px;line-height:26px;font-weight:700;color:${EMAIL.ink};`), class: "em-h" } }),
      blockquote: (t) => ({ tagName: t, attribs: style(`margin:24px 0;padding:0 0 0 16px;border-left:3px solid ${EMAIL.orange};`) }),
      hr: (t) => ({ tagName: t, attribs: style(`margin:32px 0;border:0;border-top:1px solid ${EMAIL.line};`) }),
      figure: (t) => ({ tagName: t, attribs: style("margin:28px 0;") }),
      figcaption: (t) => ({ tagName: t, attribs: { ...style(`margin:8px 0 0;font-family:${EMAIL.font};font-size:14px;line-height:20px;color:${EMAIL.muted};`), class: "em-c" } }),
      a: (t, attribs) => ({ tagName: t, attribs: { href: attribs.href ? abs(attribs.href) : "", style: `color:${EMAIL.link};text-decoration:underline;`, class: "em-a" } }),
      img: (t, attribs) => ({
        tagName: t,
        attribs: { ...attribs, src: attribs.src ? abs(attribs.src) : "", width: "552", style: "display:block;width:100%;max-width:100%;height:auto;border:0;border-radius:12px;" },
      }),
    },
  });
}

interface Shell {
  title: string;
  preheader: string;
  site: URL | string;
  /** Everything between the header and the footer (already HTML). */
  content: string;
  unsubscribe: string;
  /** Why this person gets the email; shown in the footer. */
  reason: string;
}

/** The common frame: logo, white card, footer with unsubscribe. */
function shell({ title, preheader, site, content, unsubscribe, reason }: Shell): string {
  const logo = new URL("/email/logo.png", site).href;
  const logoDark = new URL("/email/logo-dark.png", site).href;
  const home = new URL("/", site).href;
  const small = `font-family:${EMAIL.font};font-size:13px;line-height:20px;color:${EMAIL.muted};`;
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<style>
  @media (prefers-color-scheme: dark) {
    .em-bg { background: #1A1A1A !important; }
    .em-card { background: #242424 !important; }
    .em-h { color: #E8E6E3 !important; }
    .em-t { color: #E8E6E3 !important; }
    .em-c, .em-small { color: #B8B6B3 !important; }
    .em-a { color: #E8E6E3 !important; }
    .em-line { border-color: #3A3A3A !important; }
    .em-logo-light { display: none !important; }
    .em-logo-dark { display: block !important; }
  }
  @media (max-width: 620px) { .em-pad { padding-left: 20px !important; padding-right: 20px !important; } }
</style>
</head>
<body class="em-bg" style="margin:0;padding:0;background:${EMAIL.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-bg" style="background:${EMAIL.bg};">
<tr><td align="center" style="padding:24px 12px 40px;">
  <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
    <tr><td style="padding:8px 8px 20px;">
      <a href="${home}" style="text-decoration:none;"><img class="em-logo-light" src="${logo}" width="124" height="36" alt="${SITE_NAME}" style="display:block;border:0;"><img class="em-logo-dark" src="${logoDark}" width="124" height="36" alt="${SITE_NAME}" style="display:none;border:0;"></a>
    </td></tr>
    <tr><td class="em-card em-pad" style="background:${EMAIL.card};border-radius:24px;padding:40px 48px;">
${content}
    </td></tr>
    <tr><td class="em-pad" style="padding:24px 24px 0;">
      <p class="em-small" style="margin:0 0 8px;${small}">${reason}</p>
      <p class="em-small" style="margin:0;${small}"><a class="em-a" href="${unsubscribe}" style="color:${EMAIL.muted};text-decoration:underline;">Unsubscribe</a> &nbsp;·&nbsp; <a class="em-a" href="${new URL("/privacy/", site).href}" style="color:${EMAIL.muted};text-decoration:underline;">Privacy policy</a></p>
    </td></tr>
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

/** The button: a table cell, so it still works when images are off. */
export const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 0;"><tr><td style="background:${EMAIL.accent};border-radius:999px;"><a href="${href}" style="display:inline-block;padding:14px 28px;font-family:${EMAIL.font};font-size:16px;line-height:24px;font-weight:700;color:#FFFFFF;text-decoration:none;">${esc(label)}</a></td></tr></table>`;

export function renderLetterEmail(letter: Letter, site: URL | string, unsubscribe: string): string {
  const url = new URL(letterUrl(letter), site).href;
  const { title, excerpt, category, date } = letter.data;
  const meta = `font-family:${EMAIL.font};font-size:14px;line-height:20px;color:${EMAIL.muted};`;
  const content = `
      <p class="em-c" style="margin:0 0 12px;${meta}">${esc(category)}</p>
      <h1 class="em-h" style="margin:0 0 16px;font-family:${EMAIL.font};font-size:32px;line-height:38px;font-weight:700;color:${EMAIL.ink};letter-spacing:-0.02em;">${esc(title)}</h1>
      <p class="em-c" style="margin:0 0 32px;padding:0 0 24px;border-bottom:1px solid ${EMAIL.line};${meta}" >${AUTHOR} &nbsp;·&nbsp; ${formatDate(date)} &nbsp;·&nbsp; ${readLabel(letter).replace(" ", " ")}</p>
      ${emailBody(letter.body ?? "", site)}
      <p class="em-t" style="margin:32px 0 16px;font-family:${EMAIL.font};font-size:17px;line-height:28px;color:${EMAIL.body};">Enjoyed it? Reply and tell me what you think. I read every message.</p>
      ${button(url, "Read this letter online")}`;
  return shell({
    title,
    preheader: excerpt,
    site,
    content,
    unsubscribe,
    reason: `You get this letter because you subscribed to ${SITE_NAME}.`,
  });
}

/** Sent once, right after someone has confirmed their address. */
export function renderWelcomeEmail(letters: Letter[], site: URL | string, unsubscribe: string): string {
  const meta = `font-family:${EMAIL.font};font-size:14px;line-height:20px;color:${EMAIL.muted};`;
  const picks = letters
    .slice(0, 3)
    .map(
      (l) => `<tr><td class="em-line" style="padding:14px 0;border-top:1px solid ${EMAIL.line};">
        <a class="em-a" href="${new URL(letterUrl(l), site).href}" style="font-family:${EMAIL.font};font-size:17px;line-height:24px;font-weight:700;color:${EMAIL.link};text-decoration:none;">${esc(l.data.title)}</a>
        <div class="em-c" style="${meta}">${esc(l.data.category)} &nbsp;·&nbsp; ${readLabel(l).replace(" ", " ")}</div>
      </td></tr>`,
    )
    .join("");
  const text = `margin:0 0 20px;font-family:${EMAIL.font};font-size:17px;line-height:28px;color:${EMAIL.body};`;
  const content = `
      <h1 class="em-h" style="margin:0 0 16px;font-family:${EMAIL.font};font-size:32px;line-height:38px;font-weight:700;color:${EMAIL.ink};letter-spacing:-0.02em;">You’re in. Welcome to ${SITE_NAME}.</h1>
      <p class="em-t" style="${text}">Thanks for confirming your email address. Every week I send one letter about personal growth, clear thinking and building a life you enjoy. Short, practical, no filler.</p>
      <p class="em-t" style="${text}">While you wait for the next one, these three are a good place to start:</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">${picks}</table>
      <p class="em-t" style="${text}">One question: what is the biggest thing you are stuck on in your life or work right now? Just hit reply. I read every answer, and it decides what I write next.</p>
      <p class="em-t" style="margin:0;font-family:${EMAIL.font};font-size:17px;line-height:28px;color:${EMAIL.body};">${AUTHOR}</p>`;
  return shell({
    title: `Welcome to ${SITE_NAME}`,
    preheader: "Thanks for confirming. Here is where to start, and one question for you.",
    site,
    content,
    unsubscribe,
    reason: `You get this email because you confirmed your subscription to ${SITE_NAME}.`,
  });
}
