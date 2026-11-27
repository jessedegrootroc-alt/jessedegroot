// Netlify: served at /api/subscribe
import { handleSubscribe } from "../../server/subscribe.mjs";

// context.ip is the visitor's address as documented by Netlify (used for the rate limit and passed to the email service)
export default async (request, context) => handleSubscribe(request, process.env, { ip: context?.ip });
export const config = { path: "/api/subscribe" };
