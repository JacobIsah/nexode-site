// Lab project enquiries and general contact messages.
// Server-rendered forms (work without JavaScript), validated on the server, protected by
// Cloudflare Turnstile (when configured), a honeypot field and a minimum fill time.
// Submissions are saved to D1 and emailed to the NEXODE inbox via Cloudflare Email Routing.
import { EmailMessage } from "cloudflare:email";
import { esc, SITE } from "./lib.js";

export const PROJECT_TYPES = ["Business website", "Sales or landing page", "Web or mobile-friendly app", "Custom software / management system", "Integration or automation", "Maintenance and support", "Not sure yet"];
export const TIMELINES = ["As soon as possible", "Within 1 month", "1–3 months", "3+ months", "Flexible"];
export const BUDGETS = ["Under ₦250,000", "₦250,000 – ₦1,000,000", "₦1,000,000 – ₦3,000,000", "Above ₦3,000,000", "Not sure yet"];
export const KID_AGES = ["6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17"];
export const KID_TRACKS = ["Young Creators (6 to 9)", "Junior Builders (10 to 13)", "Teen Developers (14 to 17)", "Not sure, please advise"];
export const KID_FORMATS = ["Group class", "1-on-1", "Not sure yet"];
export const KID_TIMES = ["Weekday afternoons (4pm to 7pm WAT)", "Saturdays", "Sundays", "Flexible"];
export const TOPICS = ["General enquiry", "Academy and programmes", "Labs project", "Training for my team", "Partnership"];

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const clean = (v, max) => String(v ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);

export const SCHEMAS = {
  lab: {
    fields: {
      name: { label: "Full name", required: true, max: 100, min: 2 },
      email: { label: "Email address", required: true, max: 200, email: true },
      phone: { label: "Phone or WhatsApp", max: 40 },
      organisation: { label: "Organisation", max: 150 },
      project_type: { label: "Project type", required: true, oneOf: PROJECT_TYPES },
      brief: { label: "Project brief", required: true, max: 4000, min: 20 },
      timeline: { label: "Target timeline", oneOf: TIMELINES },
      budget: { label: "Estimated budget", oneOf: BUDGETS },
      links: { label: "Reference links", max: 1000 },
    },
  },
  kids: {
    fields: {
      name: { label: "Parent or guardian name", required: true, max: 100, min: 2 },
      email: { label: "Email address", required: true, max: 200, email: true },
      phone: { label: "WhatsApp number", required: true, max: 40, min: 7 },
      country: { label: "Country you live in", required: true, max: 80, min: 2 },
      child_age: { label: "Child's age", required: true, oneOf: KID_AGES },
      track: { label: "Track", required: true, oneOf: KID_TRACKS },
      format: { label: "Class type", required: true, oneOf: KID_FORMATS },
      times: { label: "Preferred class times", required: true, oneOf: KID_TIMES },
      notes: { label: "Anything we should know", max: 2000 },
    },
  },
  contact: {
    fields: {
      name: { label: "Full name", required: true, max: 100, min: 2 },
      email: { label: "Email address", required: true, max: 200, email: true },
      topic: { label: "Topic", required: true, oneOf: TOPICS },
      message: { label: "Message", required: true, max: 4000, min: 10 },
    },
  },
};

export function validate(kind, form) {
  const schema = SCHEMAS[kind];
  const values = {}, errors = {};
  for (const [k, f] of Object.entries(schema.fields)) {
    const v = clean(form.get(k), f.max || 200);
    values[k] = v;
    if (!v) { if (f.required) errors[k] = `Please enter your ${f.label.toLowerCase()}.`; continue; }
    if (f.min && v.length < f.min) errors[k] = `Please add a little more detail (at least ${f.min} characters).`;
    if (f.email && !EMAIL_RE.test(v)) errors[k] = "Please enter a valid email address.";
    if (f.oneOf && !f.oneOf.includes(v)) errors[k] = `Please choose a ${f.label.toLowerCase()} from the list.`;
  }
  if (form.get("consent") !== "yes") errors.consent = "Please confirm we can contact you about this enquiry.";
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

// Spam checks that don't need JavaScript: honeypot + minimum time between page load and submit.
export function looksLikeBot(form, now = Date.now()) {
  if (clean(form.get("website"), 200)) return true; // honeypot
  const ts = Number(form.get("ts"));
  if (!ts || now - ts < 3000 || now - ts > 1000 * 60 * 60 * 24) return true;
  return false;
}

export async function verifyTurnstile(env, token, ip, fetchImpl = fetch) {
  if (!env.TURNSTILE_SECRET) return true; // not configured: rely on honeypot + timing
  if (!token) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const r = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = await r.json();
    return !!j.success;
  } catch { return false; }
}

export async function saveEnquiry(env, kind, v) {
  if (!env.DB) return null;
  if (kind === "kids") v = { ...v, organisation: v.country, topic: v.track, project_type: v.format, timeline: v.times,
    message: `Child's age: ${v.child_age}\nTrack: ${v.track}\nClass type: ${v.format}\nPreferred times: ${v.times}\nCountry: ${v.country}\nNotes: ${v.notes || "-"}` };
  const r = await env.DB.prepare(
    `INSERT INTO enquiries (kind, name, email, phone, organisation, topic, project_type, message, timeline, budget, links, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
  ).bind(kind, v.name, v.email, v.phone || null, v.organisation || null, v.topic || null, v.project_type || null,
    v.brief || v.message || "", v.timeline || null, v.budget || null, v.links || null, new Date().toISOString()).run();
  return r && r.meta ? r.meta.last_row_id : null;
}

// Plain-text notification email to the verified NEXODE inbox. Reply-To is the person who wrote in.
export async function notify(env, kind, v, id) {
  const subject = kind === "lab" ? `New Labs enquiry: ${v.project_type} from ${v.name}`
    : kind === "kids" ? `NEXODE Kids trial request: age ${v.child_age}, ${v.track} (${v.country})`
    : `New message (${v.topic}) from ${v.name}`;
  const fields = Object.entries(SCHEMAS[kind].fields).map(([k, f]) => `${f.label}: ${v[k] || "-"}`).join("\n");
  const text = `${subject}\n\n${fields}\n\nReference: ${kind.toUpperCase()}-${id ?? "?"}\nView all enquiries: ${SITE.url}/admin/enquiries\n`;
  return sendNotice(env, subject, text, v.email);
}

// Sends a plain-text email to the NEXODE inbox (NOTIFY_TO). Used for enquiries and payment alerts.
export async function sendNotice(env, subject, text, replyTo) {
  if (!env.MAILER || !env.NOTIFY_TO) return false;
  const from = env.NOTIFY_FROM || "website@nexodeschools.com";
  const safeHeader = (s) => String(s).replace(/[\r\n]+/g, " ").slice(0, 200);
  const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const raw = [
    `From: NEXODE website <${from}>`,
    `To: ${env.NOTIFY_TO}`,
    ...(replyTo ? [`Reply-To: ${safeHeader(replyTo)}`] : []),
    `Subject: =?UTF-8?B?${b64(safeHeader(subject))}?=`,
    `Message-ID: <${crypto.randomUUID()}@nexodeschools.com>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    b64(text).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  try { await env.MAILER.send(new EmailMessage(from, env.NOTIFY_TO, raw)); return true; }
  catch (e) { console.error("notify failed", e); return false; }
}

// ---------- Rendering ----------
const fieldWrap = (k, label, input, errors, { optional, hint } = {}) =>
  `<div class="field${errors[k] ? " invalid" : ""}"><label for="f-${k}">${label}${optional ? ' <span class="opt-tag">(optional)</span>' : ""}</label>${input}${hint ? `<p class="hint">${hint}</p>` : ""}${errors[k] ? `<p class="err" id="e-${k}">${esc(errors[k])}</p>` : ""}</div>`;
const attrs = (k, errors, req) => `id="f-${k}" name="${k}"${req ? " required" : ""}${errors[k] ? ` aria-invalid="true" aria-describedby="e-${k}"` : ""}`;
const input = (k, v, errors, { type = "text", req, auto, max } = {}) =>
  `<input ${attrs(k, errors, req)} type="${type}" value="${esc(v[k] || "")}"${auto ? ` autocomplete="${auto}"` : ""}${max ? ` maxlength="${max}"` : ""}>`;
const select = (k, v, errors, options, req, placeholder = "Choose one") =>
  `<select ${attrs(k, errors, req)}><option value="">${placeholder}</option>${options.map((o) => `<option${v[k] === o ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
const textarea = (k, v, errors, req, max, ph = "") => `<textarea ${attrs(k, errors, req)} maxlength="${max}" placeholder="${esc(ph)}">${esc(v[k] || "")}</textarea>`;

function common(env, errors, now) {
  const ts = `<input type="hidden" name="ts" value="${now}">`;
  const hp = `<div class="hp" aria-hidden="true"><label for="f-website">Leave this empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>`;
  const ts2 = env.TURNSTILE_SITE_KEY ? `<div class="cf-turnstile" data-sitekey="${esc(env.TURNSTILE_SITE_KEY)}" data-theme="light"></div>` : "";
  const consent = `<div class="field${errors.consent ? " invalid" : ""}"><label class="consent"><input type="checkbox" name="consent" value="yes"${errors.consent ? ' aria-invalid="true"' : ""}> <span>I agree that NEXODE may contact me about this enquiry. See our <a href="/privacy-policy">privacy policy</a>.</span></label>${errors.consent ? `<p class="err">${esc(errors.consent)}</p>` : ""}</div>`;
  return { hidden: ts + hp, turnstile: ts2, consent };
}

export function labForm(env, { values = {}, errors = {}, formError = "" } = {}, now = Date.now()) {
  const c = common(env, errors, now);
  return `<form class="form" method="post" action="/labs/start-a-project" novalidate>
${formError ? `<div class="alert err" role="alert">${esc(formError)}</div>` : Object.keys(errors).length ? `<div class="alert err" role="alert">Please check the highlighted fields.</div>` : ""}
${c.hidden}
<div class="row2">${fieldWrap("name", "Full name", input("name", values, errors, { req: true, auto: "name", max: 100 }), errors)}${fieldWrap("email", "Email address", input("email", values, errors, { type: "email", req: true, auto: "email", max: 200 }), errors)}</div>
<div class="row2">${fieldWrap("phone", "Phone or WhatsApp", input("phone", values, errors, { type: "tel", auto: "tel", max: 40 }), errors, { optional: true })}${fieldWrap("organisation", "Organisation", input("organisation", values, errors, { auto: "organization", max: 150 }), errors, { optional: true })}</div>
${fieldWrap("project_type", "Project type", select("project_type", values, errors, PROJECT_TYPES, true), errors)}
${fieldWrap("brief", "Project brief", textarea("brief", values, errors, true, 4000, "What do you want to build, who is it for, and what should it do?"), errors, { hint: "A few sentences is enough. We'll ask follow-up questions." })}
<div class="row2">${fieldWrap("timeline", "Target timeline", select("timeline", values, errors, TIMELINES, false), errors, { optional: true })}${fieldWrap("budget", "Estimated budget", select("budget", values, errors, BUDGETS, false), errors, { optional: true })}</div>
${fieldWrap("links", "Reference links", textarea("links", values, errors, false, 1000, "Websites or apps you like, your current site, documents…").replace("<textarea", '<textarea style="min-height:80px"'), errors, { optional: true })}
${c.consent}${c.turnstile}
<button class="btn btn-navy" type="submit">Send project enquiry</button>
<p class="note" style="margin:0">We use these details only to respond to your enquiry. We'll reply by email with questions or next steps.</p>
</form>`;
}

export function contactForm(env, { values = {}, errors = {}, formError = "" } = {}, now = Date.now()) {
  const c = common(env, errors, now);
  return `<form class="form" method="post" action="/contact" novalidate>
${formError ? `<div class="alert err" role="alert">${esc(formError)}</div>` : Object.keys(errors).length ? `<div class="alert err" role="alert">Please check the highlighted fields.</div>` : ""}
${c.hidden}
<div class="row2">${fieldWrap("name", "Full name", input("name", values, errors, { req: true, auto: "name", max: 100 }), errors)}${fieldWrap("email", "Email address", input("email", values, errors, { type: "email", req: true, auto: "email", max: 200 }), errors)}</div>
${fieldWrap("topic", "What is it about?", select("topic", values, errors, TOPICS, true), errors)}
${fieldWrap("message", "Message", textarea("message", values, errors, true, 4000), errors)}
${c.consent}${c.turnstile}
<button class="btn btn-primary" type="submit">Send message</button>
</form>`;
}

export function kidsForm(env, { values = {}, errors = {}, formError = "" } = {}, now = Date.now()) {
  const c = common(env, errors, now);
  return `<form class="form" method="post" action="/academy/kids#trial" novalidate>
${formError ? `<div class="alert err" role="alert">${esc(formError)}</div>` : Object.keys(errors).length ? `<div class="alert err" role="alert">Please check the highlighted fields.</div>` : ""}
${c.hidden}
<div class="row2">${fieldWrap("name", "Parent or guardian name", input("name", values, errors, { req: true, auto: "name", max: 100 }), errors)}${fieldWrap("email", "Email address", input("email", values, errors, { type: "email", req: true, auto: "email", max: 200 }), errors)}</div>
<div class="row2">${fieldWrap("phone", "WhatsApp number", input("phone", values, errors, { type: "tel", req: true, auto: "tel", max: 40 }), errors, { hint: "With country code, e.g. +234 or +44." })}${fieldWrap("country", "Country you live in", input("country", values, errors, { req: true, auto: "country-name", max: 80 }), errors)}</div>
<div class="row2">${fieldWrap("child_age", "Child's age", select("child_age", values, errors, KID_AGES, true), errors)}${fieldWrap("track", "Track", select("track", values, errors, KID_TRACKS, true), errors)}</div>
<div class="row2">${fieldWrap("format", "Class type", select("format", values, errors, KID_FORMATS, true), errors)}${fieldWrap("times", "Preferred class times", select("times", values, errors, KID_TIMES, true), errors)}</div>
${fieldWrap("notes", "Anything we should know", textarea("notes", values, errors, false, 2000, "Your child's interests, any coding they've done before, other children you'd like to enrol…").replace("<textarea", '<textarea style="min-height:90px"'), errors, { optional: true })}
${c.consent}${c.turnstile}
<button class="btn btn-primary" type="submit">Book my child's free trial</button>
<p class="note" style="margin:0">We'll message you on WhatsApp within one working day to arrange the trial class. Nothing to pay until after the trial.</p>
</form>`;
}

export const TURNSTILE_SCRIPT = `<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`;

// Handles a POST for either form. Returns { done: true } on success or { state } to re-render.
export async function handleForm(kind, request, env, deps = {}) {
  let form;
  try { form = await request.formData(); } catch { return { state: { formError: "We couldn't read your submission. Please try again." } }; }
  const v = validate(kind, form);
  if (looksLikeBot(form, deps.now)) return { done: true, spam: true }; // pretend success; don't store
  if (!v.ok) return { state: { values: v.values, errors: v.errors } };
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (!(await verifyTurnstile(env, form.get("cf-turnstile-response"), ip, deps.fetch))) {
    return { state: { values: v.values, errors: {}, formError: "Please complete the security check and send again." } };
  }
  let id = null;
  try { id = await saveEnquiry(env, kind, v.values); }
  catch (e) {
    console.error("saveEnquiry", e);
    const sent = await notify(env, kind, v.values, "unsaved");
    if (!sent) return { state: { values: v.values, errors: {}, formError: `Something went wrong sending your message. Please email ${SITE.email} instead.` } };
  }
  if (id !== null || !env.DB) await notify(env, kind, v.values, id);
  return { done: true, id };
}
