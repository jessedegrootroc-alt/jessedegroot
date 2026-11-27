import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import MarkdownIt from "markdown-it";
import sanitizeHtml from "sanitize-html";
import { getLetters, letterUrl } from "../lib/letters";
import { SITE_DESCRIPTION } from "../lib/site";

// The newsletter feed. Your email tool (MailerLite, Kit, Mailchimp, Brevo…) can read it and send every new letter
// to your subscribers automatically. Everything in it is written for email and feed readers:
//  - links and images are absolute (https://…), because relative addresses break in an inbox
//  - images are plain <img> tags with alt text (PNG/JPG work in Gmail and Outlook; SVG does not)
//  - the page-only parts (forms, scripts) are removed
const md = new MarkdownIt({ html: true, linkify: true, typographer: true });

export async function GET(context: APIContext) {
  const site = context.site!;
  const abs = (u: string) => new URL(u, site).href;
  const letters = await getLetters();

  return rss({
    title: "Webjoy letters",
    description: SITE_DESCRIPTION,
    site,
    xmlns: { media: "http://search.yahoo.com/mrss/" },
    customData: `<language>en</language>`,
    items: letters.map((l) => {
      const body = (l.body ?? "").replace(/<div data-newsletter[^>]*><\/div>/g, ""); // forms don't work in email
      const html = sanitizeHtml(md.render(body), {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "figure", "figcaption", "h1", "h2", "h3"]),
        allowedAttributes: { a: ["href", "title"], img: ["src", "alt", "title", "width", "height"] },
        transformTags: {
          a: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, href: attribs.href ? abs(attribs.href) : "" } }),
          img: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, src: attribs.src ? abs(attribs.src) : "" } }),
        },
      });
      const url = abs(letterUrl(l));
      const image = abs(`/og/letters/${l.id}.png`);
      return {
        title: l.data.title,
        pubDate: l.data.date,
        description: l.data.excerpt,
        link: letterUrl(l),
        categories: [l.data.category],
        author: "Jesse de Groot",
        content: `${html}<p><a href="${url}">Read this letter on the website</a></p>`,
        customData: `<media:content url="${image}" medium="image" type="image/png" width="1200" height="630" />`,
      };
    }),
  });
}
