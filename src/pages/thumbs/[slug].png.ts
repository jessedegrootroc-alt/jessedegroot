import type { APIRoute, GetStaticPaths } from "astro";
import { getLetters, topicOf } from "../../lib/letters";
import { renderThumb } from "../../lib/og";

// /thumbs/<letter>.png : the generated thumbnail of a letter that has no picture of its own.
export const getStaticPaths = (async () => {
  const letters = await getLetters();
  return letters.filter((l) => !l.data.image).map((letter) => ({ params: { slug: letter.id }, props: { letter } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const letter = props.letter as Awaited<ReturnType<typeof getLetters>>[number];
  const text = letter.data.thumb || letter.data.title.split(/\s+/).slice(0, 2).join(" ");
  const png = await renderThumb({ text, tone: topicOf(letter.data.category).tone });
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } });
};
