import http from "node:http";
const { default: w } = await import("../src/worker.js");
globalThis.caches = undefined;
const mockFeed = { feed: { entry: [1,2,3,4,5,6].map(i => ({ title: { $t: ["How to clean messy Excel data with Python","10 SQL queries every data analyst should know","Getting started with pandas: a beginner's guide","Prompting tips for better AI answers at work","Python loops explained with real examples","Build your first Power BI dashboard"][i-1] }, link: [{ rel: "alternate", href: "https://enemzy.blogspot.com/post"+i }], published: { $t: "2026-12-0"+i+"T10:00:00+01:00" }, summary: { $t: "A practical, step-by-step walkthrough with examples you can follow along with today, written for beginners and working professionals." } })) } };
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => { if (String(u).includes("blogspot")) return new Response(JSON.stringify(mockFeed)); return realFetch(u, o); };
const env = { PREVIEW: "1", PAYSTACK_PUBLIC_KEY: "pk_test_x" };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await w.fetch(new Request("https://nexodeschools.com" + req.url, { method: req.method, headers: req.headers, body: ["GET","HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) }), env, { waitUntil() {} });
  const h = Object.fromEntries(r.headers); if (h.location) h.location = h.location.replace("https://nexodeschools.com", "http://localhost:8787");
  res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(8787, () => console.log("up"));
