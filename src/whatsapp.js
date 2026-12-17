// NEXODE WhatsApp assistant: webhook receiver, menu bot, hand-off to a person, and a small admin inbox.
// Env: WA (KV namespace), WA_TOKEN (secret: system-user access token), WA_VERIFY_TOKEN (secret),
//      WA_APP_SECRET (secret, optional: verifies Meta's signature), ADMIN_PASSWORD (secret: inbox login),
//      WA_PHONE_NUMBER_ID (text, optional; defaults below).

import { PROGRAMMES, PROGRAMME_ORDER } from "./content.js";

const GRAPH = "https://graph.facebook.com/v24.0";
const DEFAULT_PHONE_ID = "614812495053822";
const SITE = "https://nexodeschools.com";
const utm = (path, campaign) => `${SITE}${path}?utm_source=whatsapp&utm_medium=chat&utm_campaign=${campaign}`;
const HANDOFF_HOURS = 24;
const MAX_MSGS = 60;

// ---------------- bot content ----------------
// Programme answers are built from content.js, so prices and dates always match the website.
const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");
const day = (iso, o) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", ...o });

function programmeText(key) {
  const p = PROGRAMMES[key];
  const opts = Object.values(p.plans).map((pl) => `• *${pl.label}:* ${naira(pl.amount)}\n   ${pl.lines.join("; ")}`).join("\n");
  const when = p.duration === "1 day" ? day(p.startDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", 10am" : !p.startDate ? `${p.duration}, start any time` : `${p.duration}, starts ${day(p.startDate, { day: "numeric", month: "long", year: "numeric" })}`;
  return `*${p.title}*\n\n${p.outcome}\n\n🗓 ${when}\n👤 ${p.level}. ${p.prerequisites}\n\n*Options*\n${opts}`;
}
const PROG = { dal: "data-analyst-launchpad", py: "python-foundations", ai: "ai-for-work" };

const T = {
  welcome: "Hi 👋 Welcome to *NEXODE*.\n\nI'm the NEXODE assistant. I can tell you about our programmes, prices, how to enrol, training for your team, or our software services. You can also talk to a person.\n\nWhat would you like to know?",
  courses: () => "*NEXODE Academy programmes*\n\n" + PROGRAMME_ORDER.map((k) => { const p = PROGRAMMES[k]; const min = Math.min(...Object.values(p.plans).map((x) => x.amount)); return `• *${p.title}*: ${p.duration}, from ${naira(min)}`; }).join("\n") +
    "\n\nData Analyst Launchpad and Python Foundations come *with a tutor* (live sessions at times you agree, feedback and a certificate) or *self-paced* (pre-recorded lessons and a certificate).\n\nPick one from the menu for full details.",
  enrol: "*How to enrol*\n\n1. Open the programme page on our website.\n2. Choose an option, enter your name, email and WhatsApp number.\n3. Pay securely with card, bank transfer or USSD (Paystack).\n\nRight after payment you'll see the link to your class WhatsApp group. Refunds: full refund if you cancel before your first tutor session, lesson access or class.",
  team: "*Training for your team*\n\nWe run practical training for companies, schools, NGOs and government teams, at your office or online: data analysis, AI for work, Python and digital skills.\n\nPlease reply with your *organisation name, team size, topic and preferred dates*, and our team will get back to you here.",
  labs: "*NEXODE Labs*\n\nWe build business websites, sales pages with online payment, web and mobile-friendly apps, custom software (like school management systems) and integrations such as Paystack and WhatsApp.\n\nTell us what you need here, or send a brief on our website and we'll reply with questions or a proposal.",
  about: "*About NEXODE*\n\nNEXODE LTD is a technology company with two divisions:\n• *NEXODE Academy*: practical training in data, AI and programming, online and in Lagos.\n• *NEXODE Labs*: websites, apps and custom software for businesses, schools and NGOs.\n\n🌐 nexodeschools.com\n✉️ info@nexodeschools.com\n📷 Instagram @nexode_hq",
  human: "No problem. I've passed this chat to our team. Someone will reply here as soon as possible (usually within a few hours, 8am–8pm).\n\nFeel free to type your question now. Type *menu* any time to see the options again.",
  fallback: "Sorry, I didn't quite get that. Pick a topic below, or type *person* to chat with our team.",
  media: "Thanks! I can only read text messages for now. Pick a topic below, or type *person* to chat with our team.",
};

const MENU_ROWS = [
  { id: "courses", title: "All programmes & prices", description: "Data, AI and Python courses" },
  { id: "dal", title: "Data Analyst Launchpad", description: "3 weeks · with a tutor or self-paced" },
  { id: "py", title: "Python Foundations", description: "3 weeks · with a tutor or self-paced" },
  { id: "ai", title: "AI for Work", description: "1-day class in Yaba, Lagos or online" },
  { id: "enrol", title: "How to enrol & pay", description: "Pay online with Paystack" },
  { id: "team", title: "Training for my team", description: "Companies, schools, NGOs, government" },
  { id: "labs", title: "Websites & software", description: "NEXODE Labs: we build for you" },
  { id: "about", title: "About NEXODE", description: "Who we are and how to reach us" },
  { id: "human", title: "Talk to a person", description: "Chat with our team" },
];

function classify(text) {
  const t = (text || "").toLowerCase();
  if (/^(menu|start|options|help)\b/.test(t)) return "menu";
  if (/\b(person|human|agent|jacob|someone|call me|speak|talk to)\b/.test(t)) return "human";
  if (/(company|team|staff|organi[sz]ation|ngo|corporate|employees|government|ministry|bulk|group training)/.test(t)) return "team";
  if (/(website|web site|app\b|software|develop|build (a|my)|landing page|sales page|labs|e-?commerce|portal)/.test(t)) return "labs";
  if (/(data analy|analyst|launchpad|sql|power ?bi|dashboard|pandas)/.test(t)) return "dal";
  if (/(python|coding|programming|code\b|beginner.*program)/.test(t)) return "py";
  if (/(ai for work|\bai\b|chatgpt|prompt|excel|automation|yaba|venue|physical)/.test(t)) return "ai";
  if (/(enrol|enroll|register|sign up|signup|pay|payment|link|book|join|transfer|refund)/.test(t)) return "enrol";
  if (/(price|cost|how much|fee|amount|₦|naira|discount|course|class|training|programme|program|learn|tutor|self.?paced|certificate|when|date)/.test(t)) return "courses";
  if (/(who are you|about|nexode|contact|email|instagram|location)/.test(t)) return "about";
  if (/^(hi|hello|hey|good (morning|afternoon|evening)|hy|hallo|bonjour)\b/.test(t)) return "menu";
  return null;
}

// ---------------- WhatsApp API ----------------
async function waSend(env, payload) {
  if (!env.WA_TOKEN) return { ok: false, error: "WA_TOKEN not set" };
  const r = await fetch(`${GRAPH}/${env.WA_PHONE_NUMBER_ID || DEFAULT_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WA_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
  });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, data: j } : { ok: false, error: (j.error && j.error.message) || `HTTP ${r.status}` };
}
const sendText = (env, to, body) => waSend(env, { to, type: "text", text: { body, preview_url: true } });
const sendMenu = (env, to, body) => waSend(env, {
  to, type: "interactive",
  interactive: { type: "list", body: { text: body }, footer: { text: "NEXODE · nexodeschools.com" },
    action: { button: "Choose a topic", sections: [{ title: "How can we help?", rows: MENU_ROWS }] } },
});
const sendWithButtons = (env, to, body) => waSend(env, {
  to, type: "interactive",
  interactive: { type: "button", body: { text: body },
    action: { buttons: [
      { type: "reply", reply: { id: "enrol", title: "How to enrol" } },
      { type: "reply", reply: { id: "human", title: "Talk to a person" } },
      { type: "reply", reply: { id: "menu", title: "Main menu" } },
    ] } },
});
const sendLink = (env, to, body, label, url) => waSend(env, {
  to, type: "interactive",
  interactive: { type: "cta_url", body: { text: body.slice(0, 1024) },
    action: { name: "cta_url", parameters: { display_text: label, url } } },
});

// ---------------- storage ----------------
async function getConv(env, waId) {
  const raw = await env.WA.get(`conv:${waId}`);
  return raw ? JSON.parse(raw) : { waId, name: "", messages: [], handoffUntil: 0, lastIn: 0, lastAt: 0, unread: 0 };
}
async function saveConv(env, c) {
  c.messages = c.messages.slice(-MAX_MSGS);
  await env.WA.put(`conv:${c.waId}`, JSON.stringify(c), {
    metadata: { name: c.name, lastAt: c.lastAt, handoff: c.handoffUntil > Date.now(), unread: c.unread,
      preview: (c.messages.at(-1) || {}).text?.slice(0, 80) || "" },
  });
}
function log(c, dir, text) {
  c.messages.push({ dir, text, ts: Date.now() });
  c.lastAt = Date.now();
}

// ---------------- signature ----------------
async function validSignature(env, raw, header) {
  if (!env.WA_APP_SECRET) return true; // not configured yet
  if (!header || !header.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.WA_APP_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const given = header.slice(7);
  if (given.length !== hex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

// ---------------- bot ----------------
async function reply(env, c, intent) {
  const to = c.waId;
  let res, text;
  const handoff = () => { c.handoffUntil = Date.now() + HANDOFF_HOURS * 3600e3; c.unread += 1; };
  switch (intent) {
    case "dal": case "py": case "ai": {
      const key = PROG[intent];
      text = programmeText(key);
      res = await sendLink(env, to, text, "View & enrol", utm(`/academy/programmes/${key}`, key));
      break;
    }
    case "courses": text = T.courses(); res = await sendMenu(env, to, text); break;
    case "enrol": text = T.enrol; res = await sendLink(env, to, text, "See programmes", utm("/academy/programmes", "enrol")); break;
    case "labs": text = T.labs; handoff(); res = await sendLink(env, to, text, "Start a project", utm("/labs/start-a-project", "labs")); break;
    case "about": text = T.about; res = await sendWithButtons(env, to, text); break;
    case "team": text = T.team; handoff(); res = await sendText(env, to, text); break;
    case "human": text = T.human; handoff(); res = await sendText(env, to, text); break;
    case "fallback": text = T.fallback; res = await sendMenu(env, to, text); break;
    case "media": text = T.media; res = await sendMenu(env, to, text); break;
    // older menu ids from earlier messages still work
    case "course": case "price": case "venue": return reply(env, c, intent === "course" || intent === "venue" ? "ai" : "courses");
    default: text = T.welcome; res = await sendMenu(env, to, text);
  }
  log(c, "bot", res.ok ? text : `[not sent: ${res.error}] ${text}`);
}

async function processMessage(env, msg, contact) {
  if (await env.WA.get(`seen:${msg.id}`)) return;
  await env.WA.put(`seen:${msg.id}`, "1", { expirationTtl: 86400 * 3 });
  const c = await getConv(env, msg.from);
  if (contact && contact.profile && contact.profile.name) c.name = contact.profile.name;
  c.lastIn = Date.now();

  let text = "", intent = null;
  if (msg.type === "text") { text = msg.text.body; intent = classify(text); }
  else if (msg.type === "interactive") {
    const i = msg.interactive;
    const r = i.list_reply || i.button_reply || {};
    text = `[chose: ${r.title || r.id}]`; intent = r.id;
  } else if (msg.type === "button") { text = msg.button.text; intent = classify(text); }
  else { text = `[${msg.type}]`; intent = "media"; }
  log(c, "in", text);

  const inHandoff = c.handoffUntil > Date.now();
  if (inHandoff && intent !== "menu") {
    c.unread += 1; // a person will answer from the inbox
  } else {
    if (inHandoff && intent === "menu") c.handoffUntil = 0;
    const firstContact = c.messages.filter((m) => m.dir === "in").length === 1;
    await reply(env, c, intent || (firstContact ? "menu" : "fallback"));
  }
  await saveConv(env, c);
}

export async function handleWebhook(request, env, ctx) {
  const url = new URL(request.url);
  if (request.method === "GET") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" && env.WA_VERIFY_TOKEN &&
      url.searchParams.get("hub.verify_token") === env.WA_VERIFY_TOKEN;
    return ok ? new Response(url.searchParams.get("hub.challenge") || "", { status: 200 }) : new Response("Forbidden", { status: 403 });
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const raw = await request.text();
  if (!(await validSignature(env, raw, request.headers.get("x-hub-signature-256")))) return new Response("Bad signature", { status: 401 });
  let body;
  try { body = JSON.parse(raw); } catch { return new Response("ok"); }
  const jobs = [];
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      const contacts = v.contacts || [];
      for (const m of v.messages || []) {
        jobs.push(processMessage(env, m, contacts.find((k) => k.wa_id === m.from) || contacts[0]).catch((e) => console.log("wa error", e && e.stack)));
      }
    }
  }
  ctx.waitUntil(Promise.all(jobs));
  return new Response("ok");
}

// ---------------- admin inbox ----------------
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
export function authed(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const h = request.headers.get("authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  let decoded = "";
  try { decoded = atob(h.slice(6)); } catch { return false; }
  const pass = decoded.slice(decoded.indexOf(":") + 1);
  return pass.length === env.ADMIN_PASSWORD.length && pass === env.ADMIN_PASSWORD;
}
const ADMIN_CSS = `body{font-family:system-ui,sans-serif;margin:0;background:#f6f4ef;color:#13233f}header{background:#0b1b33;color:#fff;padding:14px 20px;font-weight:700}header a{color:#12b5a5;text-decoration:none;margin-left:14px;font-weight:500}main{max-width:820px;margin:0 auto;padding:16px}a.row{display:block;background:#fff;border:1px solid #e3e7ee;border-radius:10px;padding:12px 14px;margin-bottom:10px;text-decoration:none;color:inherit}.row b{display:block}.muted{color:#5b6b82;font-size:.9rem}.pill{display:inline-block;background:#12b5a5;color:#fff;border-radius:99px;padding:1px 8px;font-size:.75rem;margin-left:6px}.warn{background:#c77700}.msg{max-width:78%;padding:9px 12px;border-radius:12px;margin:6px 0;white-space:pre-wrap;font-size:.95rem}.in{background:#fff;border:1px solid #e3e7ee}.out{background:#dff6f2;margin-left:auto}.bot{background:#e8edf5;margin-left:auto}.ts{font-size:.72rem;color:#5b6b82;margin-top:3px}textarea{width:100%;min-height:90px;padding:10px;border-radius:8px;border:1px solid #c9d1dd;font:inherit;box-sizing:border-box}button{background:#12b5a5;color:#fff;border:0;border-radius:8px;padding:10px 18px;font-weight:600;cursor:pointer;margin:8px 8px 0 0}button.sec{background:#5b6b82}.note{background:#fff3cd;border:1px solid #f0d58a;padding:10px;border-radius:8px;margin:10px 0}`;
function adminPage(title, body) {
  return new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style>${ADMIN_CSS}</style></head><body><header>NEXODE admin<a href="/admin">WhatsApp</a><a href="/admin/enrolments">Enrolments</a><a href="/admin/enquiries">Enquiries</a></header><main>${body}</main></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
const fmt = (ts) => new Date(ts).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export async function handleAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return adminPage("Not set up", `<div class="note">The inbox isn't switched on yet. Add a Secret named <b>ADMIN_PASSWORD</b> to the nexode-site Worker in Cloudflare.</div>`);
  if (!authed(request, env)) return new Response("Login required", { status: 401, headers: { "www-authenticate": 'Basic realm="NEXODE inbox", charset="UTF-8"' } });
  if (!env.WA) return adminPage("Storage missing", `<div class="note">The WA storage binding is missing.</div>`);
  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean); // admin, c, waId, action
  const warn = env.WA_TOKEN ? "" : `<div class="note">Replies can't be sent yet: add the Secret <b>WA_TOKEN</b> (WhatsApp system-user token) in Cloudflare.</div>`;

  if (parts.length === 1) {
    const list = [];
    let cursor;
    do {
      const r = await env.WA.list({ prefix: "conv:", cursor });
      list.push(...r.keys);
      cursor = r.list_complete ? undefined : r.cursor;
    } while (cursor);
    list.sort((a, b) => ((b.metadata || {}).lastAt || 0) - ((a.metadata || {}).lastAt || 0));
    const rows = list.map((k) => {
      const m = k.metadata || {}, id = k.name.slice(5);
      return `<a class="row" href="/admin/c/${esc(id)}"><b>${esc(m.name || "+" + id)}${m.handoff ? '<span class="pill warn">needs you</span>' : ""}${m.unread ? `<span class="pill">${m.unread} new</span>` : ""}</b><span class="muted">+${esc(id)} · ${m.lastAt ? fmt(m.lastAt) : ""}</span><div class="muted">${esc(m.preview || "")}</div></a>`;
    }).join("");
    return adminPage("Inbox", warn + (rows || `<p class="muted">No conversations yet.</p>`));
  }

  if (parts[1] === "c" && parts[2] && /^\d{6,16}$/.test(parts[2])) {
    const c = await getConv(env, parts[2]);
    if (request.method === "POST") {
      const form = await request.formData();
      const action = form.get("action");
      let notice = "";
      if (action === "send") {
        const text = String(form.get("text") || "").trim();
        if (text) {
          const res = await sendText(env, c.waId, text);
          if (res.ok) { log(c, "out", text); c.handoffUntil = Date.now() + HANDOFF_HOURS * 3600e3; }
          else notice = `Not sent: ${res.error}${Date.now() - c.lastIn > 24 * 3600e3 ? " (more than 24 hours since their last message: WhatsApp only allows approved templates now)" : ""}`;
        }
      } else if (action === "bot") { c.handoffUntil = 0; }
      else if (action === "hold") { c.handoffUntil = Date.now() + HANDOFF_HOURS * 3600e3; }
      c.unread = 0;
      await saveConv(env, c);
      if (notice) return adminPage("Error", `<div class="note">${esc(notice)}</div><a href="/admin/c/${esc(c.waId)}">Back</a>`);
      return Response.redirect(`${url.origin}/admin/c/${c.waId}`, 303);
    }
    if (c.unread) { c.unread = 0; await saveConv(env, c); }
    const thread = c.messages.map((m) => `<div class="msg ${m.dir === "in" ? "in" : m.dir === "out" ? "out" : "bot"}">${esc(m.text)}<div class="ts">${m.dir === "in" ? "Them" : m.dir === "out" ? "You" : "Assistant"} · ${fmt(m.ts)}</div></div>`).join("");
    const window24 = Date.now() - c.lastIn < 24 * 3600e3;
    const mode = c.handoffUntil > Date.now() ? "You're handling this chat (assistant paused)." : "The assistant is answering this chat.";
    return adminPage(c.name || c.waId, `${warn}<h2 style="margin:6px 0">${esc(c.name || "+" + c.waId)}</h2><div class="muted">+${esc(c.waId)} · ${mode}</div>
<div style="margin:14px 0">${thread}</div>
${window24 ? "" : '<div class="note">More than 24 hours since their last message: WhatsApp will block a normal reply until they write again.</div>'}
<form method="post"><textarea name="text" placeholder="Type your reply…"></textarea><br>
<button name="action" value="send">Send reply</button><button class="sec" name="action" value="bot">Hand back to assistant</button><button class="sec" name="action" value="hold">Pause assistant</button></form>`);
  }
  return adminPage("Not found", "<p>Not found.</p>");
}