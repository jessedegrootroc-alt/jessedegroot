// Serves /api/subscribe while you run `npm start` or `npm run preview`, so every form can be tried on your own computer.
// Without API keys it runs in local test mode (signups are written to .data/subscribers.jsonl and nothing is sent).
// With a key in .env it talks to the real email service.
import { Readable } from "node:stream";
import { loadEnv } from "vite";
import { handleSubscribe } from "./subscribe.mjs";

function toRequest(req) {
  const proto = req.headers["x-forwarded-proto"] || "http";
  const url = `${proto}://${req.headers.host}${req.originalUrl || req.url}`;
  const init = { method: req.method, headers: req.headers };
  if (req.method !== "GET" && req.method !== "HEAD") { init.body = Readable.toWeb(req); init.duplex = "half"; }
  return new Request(url, init);
}

export function subscribeDevApi() {
  let mode = "development";
  const attach = (server) => {
    const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env, NODE_ENV: "development" };
    // The landing page /webdesign/ is a ready-made page in public/webdesign/. Online (Netlify, astro preview) a folder
    // answers with its index.html by itself; the dev server doesn't, so do it here.
    server.middlewares.use((req, res, next) => {
      const [path, query = ""] = (req.url || "").split("?");
      if (path === "/webdesign") { res.statusCode = 302; res.setHeader("Location", "/webdesign/" + (query ? "?" + query : "")); return res.end(); }
      if (path === "/webdesign/") req.url = "/webdesign/index.html" + (query ? "?" + query : "");
      next();
    });
    server.middlewares.use("/api/subscribe", async (req, res) => {
      const response = await handleSubscribe(toRequest(req), env);
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(await response.text());
    });
  };
  return {
    name: "subscribe-dev-api",
    config: (_, env) => { mode = env.mode; },
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
