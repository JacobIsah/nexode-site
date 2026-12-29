// NEXODE site: single Cloudflare Worker (module format), no build step.
//
// Modules: worker.js (routing) · layout.js / styles.js / icons.js (design system) · content.js (all
// editable content) · pages.js (page builders) · checkout.js (Paystack) · forms.js (enquiries) ·
// resources.js (blog feed) · admin.js (enrolments/enquiries) · whatsapp.js (WhatsApp assistant + inbox)
//
// Bindings: DB (D1), WA (KV), MAILER (send_email), PAYSTACK_PUBLIC_KEY (text), PAYSTACK_SECRET_KEY (secret),
// TURNSTILE_SITE_KEY (text), TURNSTILE_SECRET (secret), NOTIFY_TO / NOTIFY_FROM (text), ADMIN_PASSWORD (secret),
// WA_TOKEN / WA_VERIFY_TOKEN / WA_APP_SECRET (secrets), PREVIEW ("1" on the preview copy only).

import { handleWebhook, handleAdmin } from "./whatsapp.js";
import { handleAdminData } from "./admin.js";
import { layout } from "./layout.js";
import { html, SITE, SECURITY_HEADERS } from "./lib.js";
import { PROGRAMMES, PROGRAMME_ORDER } from "./content.js";
import { thankYou, paystackWebhook } from "./checkout.js";
import { handleForm, PROJECT_TYPES } from "./forms.js";
import { getPosts, rssFeed } from "./resources.js";
import * as P from "./pages.js";

import LOGO from "./assets/logo.webp";
import LOGO_WHITE from "./assets/logo-white.webp";
import FAVICON from "./assets/favicon-48.png";
import ICON180 from "./assets/icon-180.png";
import ICON512 from "./assets/icon-512.png";
import OG from "./assets/og.jpg";
import F400 from "./assets/inter-Regular.woff2";
import F600 from "./assets/inter-SemiBold.woff2";
import F700 from "./assets/inter-Bold.woff2";
import F800 from "./assets/inter-ExtraBold.woff2";

// Photos are served from the site's public GitHub backup through jsDelivr, pinned to one commit so they never change.
const PHOTO_BASE = "https://cdn.jsdelivr.net/gh/JacobIsah/nexode-site@16c6fd650b31fd240b52d8392fdb655c47a3334b/src/assets/";
const PHOTOS = new Set(["jacob.webp", "ibeju-lekki-class.webp", "live-class.webp", "osca-volunteer.webp"]);

const ASSETS = {
  "logo.webp": [LOGO, "image/webp"], "logo-white.webp": [LOGO_WHITE, "image/webp"],
  "favicon-48.png": [FAVICON, "image/png"], "icon-180.png": [ICON180, "image/png"], "icon-512.png": [ICON512, "image/png"],
  "og.jpg": [OG, "image/jpeg"],
  "inter-Regular.woff2": [F400, "font/woff2"], "inter-SemiBold.woff2": [F600, "font/woff2"], "inter-Bold.woff2": [F700, "font/woff2"], "inter-ExtraBold.woff2": [F800, "font/woff2"],
};

// Old URLs keep working (ads, posts and the WhatsApp assistant link to some of them).
const REDIRECTS = {
  "/courses": "/academy/programmes",
  "/courses/ai-for-work": "/academy/programmes/ai-for-work",
  "/privacy": "/privacy-policy",
  "/programmes": "/academy/programmes",
  "/lab": "/labs", "/lab/services": "/labs/services", "/lab/projects": "/labs/projects", "/lab/start-a-project": "/labs/start-a-project",
  "/services": "/labs/services", "/projects": "/labs/projects", "/start-a-project": "/labs/start-a-project",
  "/kids": "/academy/kids", "/coding-for-kids": "/academy/kids",
  "/ai-for-work": "/academy/programmes/ai-for-work", "/launchpad": "/academy/programmes/data-analyst-launchpad", "/python": "/academy/programmes/python-foundations",
  "/login": "/academy", "/refunds": "/refund-policy", "/terms-and-conditions": "/terms",
};

const SERVICE_TO_TYPE = {
  "Business websites": "Business website", "Sales and landing pages": "Sales or landing page", "Web and app development": "Web or mobile-friendly app",
  "Custom software": "Custom software / management system", "Integrations and automation": "Integration or automation", "Maintenance and support": "Maintenance and support",
};

const STATIC_PAGES = ["/", "/about", "/academy", "/academy/programmes", "/academy/kids", "/academy/how-learning-works", "/labs", "/labs/services", "/labs/projects", "/labs/start-a-project", "/resources", "/contact", "/faq", "/privacy-policy", "/terms", "/refund-policy", "/data-deletion"];

function render(path, page, env, extra = {}) {
  const preview = env.PREVIEW === "1";
  const doc = layout(path, page.body, { title: page.title, description: page.description, jsonld: page.jsonld, head: page.head, waText: page.waText, noindex: page.noindex, preview });
  return html(doc, { status: page.status || extra.status || 200, cache: page.cache || extra.cache || "public, max-age=300" });
}

function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [...STATIC_PAGES, ...PROGRAMME_ORDER.map((s) => `/academy/programmes/${s}`)];
  const pri = (u) => (u === "/" ? "1.0" : u.startsWith("/academy/programmes") ? "0.9" : ["/academy", "/labs"].includes(u) ? "0.8" : ["/privacy-policy", "/terms", "/refund-policy", "/data-deletion"].includes(u) ? "0.3" : "0.6");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE.url}${u === "/" ? "/" : u}</loc><lastmod>${today}</lastmod><priority>${pri(u)}</priority></url>`).join("\n")}\n</urlset>\n`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.nexodeschools.com") { url.hostname = "nexodeschools.com"; return Response.redirect(url.toString(), 301); }
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method === "HEAD" ? "GET" : request.method;
    const now = Date.now();
    const preview = env.PREVIEW === "1";

    // Machine endpoints
    if (path === "/ads.txt") return new Response(`google.com, ${SITE.adsensePub}, DIRECT, f08c47fec0942fa0\n`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (path === "/robots.txt") return new Response(preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /thank-you\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (path === "/rss" || path === "/feed") return new Response(rssFeed(await getPosts(ctx, {}, { max: 25 })), { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (path === "/sitemap.xml") return new Response(sitemap(), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (path === "/favicon.ico") return Response.redirect(`${url.origin}/assets/favicon-48.png`, 301);
    if (path.startsWith("/assets/")) {
      const a = ASSETS[path.slice(8)];
      if (!a && PHOTOS.has(path.slice(8))) {
        const r = await fetch(PHOTO_BASE + path.slice(8), { cf: { cacheTtl: 31536000, cacheEverything: true } });
        if (!r.ok) return new Response("Not found", { status: 404 });
        return new Response(r.body, { headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable", "access-control-allow-origin": "*" } });
      }
      if (!a) return new Response("Not found", { status: 404 });
      return new Response(a[0], { headers: { "content-type": a[1], "cache-control": "public, max-age=31536000, immutable", "access-control-allow-origin": "*" } });
    }
    if (path === "/whatsapp/webhook") return handleWebhook(request, env, ctx);
    if (path === "/api/paystack/webhook") return paystackWebhook(request, env);
    if (path.startsWith("/admin/enrolments") || path.startsWith("/admin/enquiries")) return (await handleAdminData(request, env)) || new Response("Not found", { status: 404 });
    if (path === "/admin" || path.startsWith("/admin/")) return handleAdmin(request, env);

    // Redirects keep the query string (e.g. utm tags on ad links)
    if (REDIRECTS[path]) return Response.redirect(`${url.origin}${REDIRECTS[path]}${url.search}`, 301);
    if (url.pathname !== "/" && url.pathname.endsWith("/")) return Response.redirect(`${url.origin}${path}${url.search}`, 301);

    if (path === "/thank-you") {
      const r = await thankYou(url, env, ctx);
      return html(r.body, { status: r.status, cache: "no-store" });
    }

    // Forms (POST, then redirect on success so a refresh doesn't resend)
    if (method === "POST" && path === "/academy/kids") {
      const res = await handleForm("kids", request, env);
      if (res.done) return Response.redirect(`${url.origin}${path}?sent=1#trial`, 303);
      return render(path, P.kids(env, res.state, { now }), env, { status: 400 });
    }
    if (method === "POST" && (path === "/contact" || path === "/labs/start-a-project")) {
      const kind = path === "/contact" ? "contact" : "lab";
      const res = await handleForm(kind, request, env);
      if (res.done) return Response.redirect(`${url.origin}${path}?sent=1`, 303);
      const page = kind === "lab" ? P.startProject(env, res.state, { now }) : P.contact(env, res.state, { now });
      return render(path, page, env, { status: 400 });
    }
    if (method !== "GET") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD", ...SECURITY_HEADERS } });

    const sent = url.searchParams.get("sent") === "1";
    let page = null;
    switch (path) {
      case "/": page = P.home({ now, posts: await getPosts(ctx) }); break;
      case "/about": page = P.about(); break;
      case "/academy": page = P.academy({ now }); break;
      case "/academy/programmes": page = P.programmesPage({ now }); break;
      case "/academy/how-learning-works": page = P.howLearningWorks(); break;
      case "/academy/kids": page = P.kids(env, {}, { sent, now }); break;
      case "/labs": page = P.labs(); break;
      case "/labs/services": page = P.services(); break;
      case "/labs/projects": page = P.projects(); break;
      case "/labs/start-a-project": {
        const t = SERVICE_TO_TYPE[url.searchParams.get("type")] || (PROJECT_TYPES.includes(url.searchParams.get("type")) ? url.searchParams.get("type") : "");
        page = P.startProject(env, t ? { values: { project_type: t }, errors: {} } : {}, { sent, now });
        break;
      }
      case "/resources": page = P.resources({ posts: await getPosts(ctx) }); break;
      case "/contact": page = P.contact(env, {}, { sent, now, topic: url.searchParams.get("topic") }); break;
      case "/faq": page = P.faq(); break;
      case "/privacy-policy": page = P.privacy(); break;
      case "/terms": page = P.terms(); break;
      case "/refund-policy": page = P.refund(); break;
      case "/data-deletion": page = P.dataDeletion(); break;
      default: {
        const m = path.match(/^\/academy\/programmes\/([a-z0-9-]+)$/);
        if (m && PROGRAMMES[m[1]]) page = P.programmePage(m[1], { now, pk: env.PAYSTACK_PUBLIC_KEY });
      }
    }
    if (!page) page = P.notFound();
    return render(path, page, env);
  },
};
