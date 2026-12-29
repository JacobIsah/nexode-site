// Page shell: <head>, header navigation, footer and shared building blocks.
import { SITE, SOCIALS, esc, waLink } from "./lib.js";
import { CSS } from "./styles.js";
import { I, SOCIAL_ICONS, WA_ICON } from "./icons.js";

export const ASSET_V = "3";

const NAV = [
  { label: "Academy", href: "/academy", match: "/academy", sub: [
    ["/academy", "Academy overview", "How we teach and who it's for"],
    ["/academy/programmes", "Programmes", "Courses open for enrolment"],
    ["/academy/kids", "NEXODE Kids", "Coding classes for ages 6 to 17"],
    ["/academy/how-learning-works", "How learning works", "Lessons, projects and support"],
  ]},
  { label: "Labs", href: "/labs", match: "/labs", sub: [
    ["/labs", "Labs overview", "What we build and how we work"],
    ["/labs/services", "Services", "Websites, apps and software"],
    ["/labs/projects", "Projects", "Selected work and case studies"],
    ["/labs/start-a-project", "Start a project", "Tell us what you need"],
  ]},
  { label: "Resources", href: "/resources", match: "/resources" },
  { label: "Blog", href: SITE.blog, external: true },
  { label: "About", href: "/about", match: "/about" },
  { label: "Contact", href: "/contact", match: "/contact" },
];

const PIXEL = `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${SITE.pixelId}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${SITE.pixelId}&ev=PageView&noscript=1"></noscript>`;

const SCRIPT = `<script>
document.documentElement.classList.add('js');
(function(){
  var b=document.querySelector('.burger'),h=document.querySelector('.site-header');
  if(b)b.addEventListener('click',function(){var o=h.classList.toggle('nav-open');b.setAttribute('aria-expanded',o);b.innerHTML=o?b.dataset.close:b.dataset.open;document.body.style.overflow=o?'hidden':''});
  document.querySelectorAll('.has-sub>button').forEach(function(btn){btn.addEventListener('click',function(){var li=btn.parentNode,o=li.classList.toggle('open');btn.setAttribute('aria-expanded',o);document.querySelectorAll('.has-sub.open').forEach(function(x){if(x!==li){x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')}})})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.has-sub.open').forEach(function(x){x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')})});
  document.addEventListener('click',function(e){if(!e.target.closest('.has-sub'))document.querySelectorAll('.has-sub.open').forEach(function(x){x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')})});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)})}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')})}
})();
</script>`;

function nav(path) {
  const items = NAV.map((n) => {
    const on = n.match && (path === n.match || path.startsWith(n.match + "/")) ? " on" : "";
    if (n.sub) {
      const id = "sub-" + n.label.toLowerCase();
      return `<li class="has-sub${on}"><button type="button" aria-expanded="false" aria-controls="${id}">${n.label}${I.chev}</button>
<div class="sub" id="${id}">${n.sub.map(([h, t, d]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ""}>${t}<small>${d}</small></a>`).join("")}</div></li>`;
    }
    if (n.external) return `<li><a href="${n.href}" target="_blank" rel="noopener">${n.label}</a></li>`;
    return `<li class="${on.trim()}"><a href="${n.href}"${path === n.href ? ' aria-current="page"' : ""}>${n.label}</a></li>`;
  }).join("");
  const labs = path === "/labs" || path.startsWith("/labs/");
  const cta = labs ? ["/labs/start-a-project", "Start a project"] : ["/academy/programmes", "Explore programmes"];
  return `<header class="site-header"><div class="wrap bar">
<a class="brand" href="/" aria-label="NEXODE home"><img src="/assets/logo.webp?v=${ASSET_V}" width="128" height="32" alt="NEXODE"></a>
<nav aria-label="Main"><ul class="menu">${items}<li class="mobile-cta"><a href="${cta[0]}">${cta[1]}</a></li></ul></nav>
<a class="btn btn-primary btn-sm cta" href="${cta[0]}">${cta[1]}</a>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false" data-open='${I.menu}' data-close='${I.close}'>${I.menu}</button>
</div></header>`;
}

function footer() {
  const col = (title, links) => `<div><h4>${title}</h4><ul>${links.map(([h, t, ext]) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a></li>`).join("")}</ul></div>`;
  return `<footer class="site-footer"><div class="wrap">
<div class="foot-grid">
<div class="about"><a class="brand" href="/" aria-label="NEXODE home"><img src="/assets/logo-white.webp?v=${ASSET_V}" width="128" height="32" alt="NEXODE"></a>
<p style="margin:16px 0 6px;color:#fff;font-weight:700">${esc(SITE.tagline)}</p>
<p style="max-width:330px">Practical tech training through NEXODE Academy, and websites, apps and software through NEXODE Labs.</p>
<p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
<div class="socials">${SOCIALS.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="NEXODE on ${s.name} (${esc(s.handle)})">${SOCIAL_ICONS[s.name]}</a>`).join("")}</div></div>
${col("Academy", [["/academy", "Overview"], ["/academy/programmes", "Programmes"], ["/academy/kids", "NEXODE Kids"], ["/academy/how-learning-works", "How learning works"]])}
${col("Labs", [["/labs", "Overview"], ["/labs/services", "Services"], ["/labs/projects", "Projects"], ["/labs/start-a-project", "Start a project"]])}
${col("Company", [["/about", "About"], ["/resources", "Resources"], [SITE.blog, "Blog", true], ["/faq", "FAQ"], ["/contact", "Contact"]])}
${col("Legal", [["/privacy-policy", "Privacy policy"], ["/terms", "Terms"], ["/refund-policy", "Refund policy"], ["/data-deletion", "Data deletion"]])}
</div>
<div class="foot-base"><span>© ${new Date().getFullYear()} ${SITE.legalName}. All rights reserved.</span><span>Payments secured by Paystack</span></div>
</div></footer>`;
}

/**
 * Render a full page.
 * opts: { title, description, path, noindex, head, jsonld: [] , ogType, waText, noWhatsApp, preview }
 */
export function layout(path, body, opts = {}) {
  const title = opts.title ? `${opts.title} | NEXODE` : `NEXODE | ${SITE.tagline}`;
  const desc = opts.description || SITE.description;
  const canonical = SITE.url + (path === "/" ? "/" : path);
  const noindex = opts.noindex || opts.preview;
  const ld = (opts.jsonld || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("");
  return `<!DOCTYPE html><html lang="en-NG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="p:domain_verify" content="7893eff368de40604b6614b69a06a107"/>
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">${noindex ? '<meta name="robots" content="noindex,nofollow">' : ""}
<meta property="og:site_name" content="NEXODE"><meta property="og:type" content="${opts.ogType || "website"}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${SITE.url}/assets/og.jpg?v=${ASSET_V}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="en_NG">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE.url}/assets/og.jpg?v=${ASSET_V}">
<meta name="theme-color" content="#0A2463">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png?v=${ASSET_V}"><link rel="apple-touch-icon" href="/assets/icon-180.png?v=${ASSET_V}">
<link rel="preload" href="/assets/inter-Regular.woff2?v=1" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/inter-ExtraBold.woff2?v=1" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>${ld}${PIXEL}${opts.head || ""}</head><body>
<a class="skip" href="#main">Skip to content</a>
${nav(path)}
<main id="main">${body}</main>
${footer()}
${opts.noWhatsApp ? "" : `<a class="wa-float" href="${waLink(opts.waText)}" target="_blank" rel="noopener" aria-label="Chat with NEXODE on WhatsApp">${WA_ICON}<span>Chat on WhatsApp</span></a>`}
${SCRIPT}</body></html>`;
}

// ---------- Shared building blocks ----------
export const head = (eyebrow, title, lead, center = false) =>
  `<div class="head${center ? " center" : ""}">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</div>`;

export const crumbs = (items) =>
  `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([h, t], i) => (i < items.length - 1 ? `<a href="${h}">${esc(t)}</a> / ` : `<span aria-current="page">${esc(t)}</span>`)).join("")}</nav>`;

export const pageHero = ({ crumb, eyebrow, title, lead, actions = "", navy = false, extra = "" }) =>
  `<section class="page-hero${navy ? " navy" : ""}"><div class="wrap">${crumb ? crumbs(crumb) : ""}${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}${actions ? `<div class="btns" style="margin-top:26px">${actions}</div>` : ""}${extra}</div></section>`;

export const checks = (items) => `<ul class="checks">${items.map((t) => `<li>${I.check}<span>${t}</span></li>`).join("")}</ul>`;

export function closingCta() {
  return `<section class="section-sm"><div class="wrap"><div class="cta-band reveal">
<div><span class="eyebrow" style="color:#8DC2FF">Your next step</span><h2>Learn a skill or build something new</h2><p>Whether you're starting your tech journey or need a website or system for your organisation, we'll help you take the next step.</p></div>
<div style="display:grid;gap:14px">
<div class="opt"><h3>Find a programme</h3><p style="color:#C8D4EA">Practical courses in data, AI and programming.</p><a class="btn btn-light btn-sm" href="/academy/programmes">Explore programmes</a></div>
<div class="opt"><h3>Discuss a project</h3><p style="color:#C8D4EA">Websites, apps and custom software.</p><a class="btn btn-ghost-light btn-sm" href="/labs/start-a-project">Start a project</a></div>
</div></div></div></section>`;
}
