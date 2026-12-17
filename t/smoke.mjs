const { default: w } = await import("../src/worker.js");
globalThis.caches = undefined;
const env = { PREVIEW: "0", PAYSTACK_PUBLIC_KEY: "pk_test_x" };
const ctx = { waitUntil(){} };
const realFetch = globalThis.fetch;
globalThis.fetch = async (u) => { if (String(u).includes("blogspot")) return new Response(JSON.stringify({feed:{entry:[]}})); return realFetch(u); };
const paths = ["/","/about","/academy","/academy/programmes","/academy/programmes/data-analyst-launchpad","/academy/programmes/ai-for-work","/academy/programmes/python-foundations","/academy/how-learning-works","/labs","/labs/services","/labs/projects","/labs/start-a-project","/resources","/contact","/faq","/privacy-policy","/terms","/refund-policy","/data-deletion","/nope","/courses/ai-for-work?utm_source=fb","/courses","/privacy","/sitemap.xml","/robots.txt","/assets/logo.webp","/ads.txt","/thank-you"];
for (const p of paths) {
  const r = await w.fetch(new Request("https://nexodeschools.com"+p), env, ctx);
  const t = await r.text();
  const title = (t.match(/<title>([^<]*)/)||[])[1]||"";
  console.log(r.status, p.padEnd(45), (r.headers.get("location")||title).slice(0,70), t.length);
}
