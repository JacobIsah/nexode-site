// Latest blog posts from the Blogger feed, cached at the edge for an hour.
import { SITE, esc, fmtDate } from "./lib.js";

const strip = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

export function parseFeed(j) {
  const entries = (j && j.feed && j.feed.entry) || [];
  return entries.map((e) => {
    const link = (e.link || []).find((l) => l.rel === "alternate");
    const thumb = e.media$thumbnail && e.media$thumbnail.url ? e.media$thumbnail.url.replace(/\/s\d+(-c)?\//, "/w640-h360-c/").replace(/=s\d+(-c)?$/, "=w640-h360-c") : null;
    const text = strip((e.summary && e.summary.$t) || (e.content && e.content.$t));
    return {
      title: strip(e.title && e.title.$t),
      url: link ? link.href.replace(/^https?:\/\/enemzy\.blogspot\.com/, SITE.blog) : SITE.blog,
      date: e.published && e.published.$t,
      excerpt: text.length > 150 ? text.slice(0, 147).replace(/\s+\S*$/, "") + "…" : text,
      thumb: thumb && thumb.startsWith("https://") ? thumb : null,
    };
  }).filter((p) => p.title);
}

export async function getPosts(ctx, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const cache = deps.cache !== undefined ? deps.cache : (typeof caches !== "undefined" ? caches.default : null);
  const key = new Request("https://nexodeschools.com/__cache/blog-feed-v1");
  try {
    if (cache) { const hit = await cache.match(key); if (hit) return parseFeed(await hit.json()); }
    const r = await fetchImpl(SITE.blogFeed, { cf: { cacheTtl: 3600 }, headers: { accept: "application/json" } });
    if (!r.ok) return [];
    const j = await r.json();
    if (cache) {
      const put = cache.put(key, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" } }));
      if (ctx && ctx.waitUntil) ctx.waitUntil(put); else await put;
    }
    return parseFeed(j);
  } catch (e) { console.error("blog feed", e); return []; }
}

export function postCards(posts, n) {
  return posts.slice(0, n).map((p) => `<a class="post" href="${esc(p.url)}" target="_blank" rel="noopener">
${p.thumb ? `<div class="thumb"><img src="${esc(p.thumb)}" alt="" loading="lazy" width="640" height="360"></div>` : ""}
<div class="pb">${p.date ? `<time datetime="${esc(p.date)}">${fmtDate(p.date, { day: "numeric", month: "short", year: "numeric" })}</time>` : ""}<h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></div></a>`).join("");
}
