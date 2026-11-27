import type { APIRoute, GetStaticPaths } from "astro";
import { getLetters, topicOf } from "../../lib/letters";
import { pastel, renderOg } from "../../lib/og";
import { SITE_TAGLINE } from "../../lib/site";

// /og/default.png and /og/letters/<slug>.png : the images shown when a link is shared.
export const getStaticPaths = (async () => {
  const letters = await getLetters();
  return [
    { params: { slug: "default" }, props: { letter: null } },
    ...letters.map((letter) => ({ params: { slug: `letters/${letter.id}` }, props: { letter } })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const letter = props.letter as Awaited<ReturnType<typeof getLetters>>[number] | null;
  const host = (site ? new URL(site).host : "webjoy.com").replace(/^www\./, "");
  const png = letter
    ? await renderOg({
        title: letter.data.title,
        label: letter.data.category,
        tone: pastel(topicOf(letter.data.category).tone),
        smiley: Number(topicOf(letter.data.category).smiley.match(/(\d+)\.svg$/)?.[1] ?? 3),
        host,
      })
    : await renderOg({ title: SITE_TAGLINE, label: "Free letters about design", tone: pastel("geel"), smiley: 3, host });
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } });
};
