// Latest blog posts from the Blogger feed, cached at the edge for an hour.
import { SITE, esc, fmtDate } from "./lib.js";

const strip = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

export function parseFeed(j) {
  const entries = (j && j.feed && j.feed.entry) || [];
  return entries.map((e) => {
    const link = (e.link || []).find((l) => l.rel === "alternate");
    const thumb = e.media$thumbnail && e.media$thumbnail.url ? e.media$thumbnail.url.replace(/\/s\d+(-c)?\//, "/w640-h360-c/").replace(/=s\d+(-c)?$/, "=w640-h360-c") : null;
    const big = e.media$thumbnail && e.media$thumbnail.url ? e.media$thumbnail.url.replace(/\/s\d+(-c)?\//, "/s1200/").replace(/=s\d+(-c)?$/, "=s1200").replace(/(img\.youtube\.com\/vi\/[^/]+\/)(default|mqdefault)\.jpg$/, "$1hqdefault.jpg") : null;
    const text = strip((e.summary && e.summary.$t) || (e.content && e.content.$t));
    return {
      title: strip(e.title && e.title.$t),
      url: link ? link.href.replace(/^https?:\/\/enemzy\.blogspot\.com/, SITE.blog) : SITE.blog,
      date: e.published && e.published.$t,
      excerpt: text.length > 150 ? text.slice(0, 147).replace(/\s+\S*$/, "") + "…" : text,
      thumb: thumb && thumb.startsWith("https://") ? thumb : null,
      image: big && big.startsWith("https://") ? big : null,
    };
  }).filter((p) => p.title);
}

export async function getPosts(ctx, deps = {}, opts = {}) {
  const fetchImpl = deps.fetch || fetch;
  const cache = deps.cache !== undefined ? deps.cache : (typeof caches !== "undefined" ? caches.default : null);
  const feedUrl = opts.max ? SITE.blogFeed.replace(/max-results=\d+/, "max-results=" + opts.max) : SITE.blogFeed;
  const key = new Request("https://nexodeschools.com/__cache/blog-feed-v1" + (opts.max ? "-" + opts.max : ""));
  try {
    if (cache) { const hit = await cache.match(key); if (hit) return parseFeed(await hit.json()); }
    const r = await fetchImpl(feedUrl, { cf: { cacheTtl: 3600 }, headers: { accept: "application/json" } });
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

// RSS feed of blog posts with full-size images, for Pinterest auto-publishing and feed readers.
const xml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function rssFeed(posts) {
  const items = posts.filter((p) => p.image).map((p) => `<item><title>${xml(p.title)}</title><link>${xml(p.url)}</link><guid isPermaLink="true">${xml(p.url)}</guid>${p.date ? `<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : ""}<description>${xml(p.excerpt)}</description><media:content url="${xml(p.image)}" medium="image"/><enclosure url="${xml(p.image)}" type="${/\.png($|\?)/i.test(p.image) ? "image/png" : /\.webp($|\?)/i.test(p.image) ? "image/webp" : "image/jpeg"}" length="0"/></item>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel><title>NEXODE Blog</title><link>${SITE.blog}</link><description>Practical tech tutorials from NEXODE: Python, data analysis, AI and more.</description><language>en</language><atom:link href="${SITE.url}/rss" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>
`;
}
