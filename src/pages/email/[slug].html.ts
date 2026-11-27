import type { APIRoute, GetStaticPaths } from "astro";
import { getLetters } from "../../lib/letters";
import { renderLetterEmail, renderWelcomeEmail, unsubscribeTag } from "../../lib/email";

// /email/<letter>.html  = that letter as a ready-to-send email
// /email/welcome.html   = the welcome email for new subscribers
// Paste the HTML into your email tool ("Custom HTML" campaign) or use it as the template of an automation.
export const getStaticPaths: GetStaticPaths = async () => {
  const letters = await getLetters();
  return [{ params: { slug: "welcome" }, props: { letter: null } }, ...letters.map((letter) => ({ params: { slug: letter.id }, props: { letter } }))];
};

export const GET: APIRoute = async ({ props, site }) => {
  const env = { ...import.meta.env, ...process.env } as Record<string, string | undefined>;
  const tag = unsubscribeTag(env);
  const html = props.letter ? renderLetterEmail(props.letter, site!, tag) : renderWelcomeEmail(await getLetters(), site!, tag);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
};
