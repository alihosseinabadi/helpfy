// laya-proxy-worker.js — Cloudflare Worker: CORS proxy for the Laya AI API.
//
// WHY: browsers refuse direct calls to api.laya-ai.com (its CORS preflight
// answers 405), and the secret key must not ship inside app.js. This worker
// holds the key server-side, answers preflights, and forwards decisions.
//
// DEPLOY (free):
//   1. npm i -g wrangler && wrangler login
//   2. wrangler secret put LAYA_API_KEY   (paste your sk_... key)
//   3. wrangler deploy                    (note the https://…workers.dev URL)
//   4. In app.js set:  endpoint: "https://YOUR-WORKER.workers.dev",
//      and clear `key: ""` (the worker injects it).
//
// COST: same as Laya billing — $0.05 per 1M input tokens, 20 free calls.

const UPSTREAM = "https://api.laya-ai.com/v1/systemone";

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });
    let body;
    try {
      body = await req.text();
      JSON.parse(body);
    } catch {
      return new Response("bad json", { status: 400, headers: cors });
    }
    if (body.length > 100_000) return new Response("too large", { status: 413, headers: cors });
    let up;
    try {
      up = await fetch(UPSTREAM, {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.LAYA_API_KEY}`, "Content-Type": "application/json" },
        body,
      });
    } catch {
      return new Response("upstream unreachable", { status: 502, headers: cors });
    }
    const text = await up.text();
    return new Response(text, { status: up.status, headers: { ...cors, "Content-Type": "application/json" } });
  },
};
