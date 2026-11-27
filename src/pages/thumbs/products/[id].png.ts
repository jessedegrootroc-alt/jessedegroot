import type { APIRoute, GetStaticPaths } from "astro";
import { productLook, products } from "../../../lib/products";
import { renderThumb } from "../../../lib/og";

// /thumbs/products/<id>.png : the generated thumbnail of a product that has no picture of its own.
export const getStaticPaths = (() => products.filter((p) => !p.image).map((product) => ({ params: { id: product.id }, props: { product } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const product = props.product as (typeof products)[number];
  const text = product.thumb || product.title.split(/\s+/).slice(0, 2).join(" ");
  const png = await renderThumb({ text, tone: productLook(product).tone });
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" } });
};
