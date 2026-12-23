// Shared helpers and site-wide constants.

export const SITE = {
  name: "NEXODE",
  legalName: "NEXODE LTD",
  url: "https://nexodeschools.com",
  tagline: "Learn Tech. Build Real Skills.",
  description: "NEXODE trains people in practical tech skills through NEXODE Academy and builds websites, apps and software through NEXODE Labs.",
  email: "info@nexodeschools.com",
  blog: "https://blog.nexodeschools.com",
  blogFeed: "https://enemzy.blogspot.com/feeds/posts/default?alt=json&max-results=6",
  pixelId: "1808081373816048",
  adsensePub: "pub-5435709712560442",
};

// The WhatsApp assistant's number lives only inside the chat link, never as visible text.
const WA_NUMBER = "2347055026427";
export const waLink = (text = "Hi NEXODE, I'd like to know more") =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

export const SOCIALS = [
  { name: "Instagram", handle: "@nexode_hq", url: "https://instagram.com/nexode_hq" },
  { name: "Facebook", handle: "nexodehq", url: "https://facebook.com/nexodehq" },
  { name: "TikTok", handle: "@nexodehq", url: "https://www.tiktok.com/@nexodehq" },
  { name: "YouTube", handle: "NEXODE Academy", url: "https://www.youtube.com/channel/UCHVdFM9Jx0Gk3l7tbF8rDXw" },
];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");

// Dates are stored as ISO strings with the Lagos offset (+01:00).
export function fmtDate(iso, opts = { day: "numeric", month: "long", year: "numeric" }) {
  return new Date(iso).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", ...opts });
}

export const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
export const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "SAMEORIGIN",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

export function html(body, { status = 200, cache = "public, max-age=300", headers = {} } = {}) {
  return new Response(body, { status, headers: { ...HTML_HEADERS, ...SECURITY_HEADERS, "cache-control": cache, ...headers } });
}

// Constant-time string comparison for signatures and passwords.
export function safeEqual(a, b) {
  a = String(a || ""); b = String(b || "");
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
