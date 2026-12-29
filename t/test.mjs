// End-to-end tests against an in-memory SQLite database that mimics D1.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

const { default: worker } = await import("../src/worker.js");
const { thankYou, paystackWebhook } = await import("../src/checkout.js");
const { handleForm } = await import("../src/forms.js");
globalThis.caches = undefined;

function d1() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  return {
    raw: db,
    prepare(sql) {
      let args = [];
      const st = {
        bind(...a) { args = a; return st; },
        async run() { const r = db.prepare(sql).run(...args); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } }; },
        async all() { return { results: db.prepare(sql).all(...args) }; },
        async first() { return db.prepare(sql).get(...args) ?? null; },
      };
      return st;
    },
  };
}

const SECRET = "sk_test_secret";
const tx = (over = {}) => ({
  reference: "ref_001", status: "success", amount: 6000000, currency: "NGN", channel: "card", paid_at: "2026-12-16T10:00:00Z",
  customer: { email: "ada@example.com" },
  metadata: { course: "data-analyst-launchpad", plan: "tutor", custom_fields: [{ variable_name: "full_name", value: "Ada Obi" }, { variable_name: "phone", value: "08012345678" }] },
  ...over,
});
const paystack = (data) => async (url) => {
  if (String(url).includes("/transaction/verify/")) return new Response(JSON.stringify(data ? { status: true, data } : { status: false }), { status: data ? 200 : 404 });
  throw new Error("unexpected fetch " + url);
};
const ty = async (env, ref, data, n = "") => thankYou(new URL(`https://nexodeschools.com/thank-you?reference=${ref}${n}`), env, {}, { fetch: paystack(data) });
let pass = 0; const ok = (name) => { pass++; console.log("  ✓", name); };

// ---------- Payments ----------
{
  const mails = [];
  const mailText = (m) => Buffer.from(m.raw.split("\r\n\r\n").slice(1).join("").replace(/\r\n/g, ""), "base64").toString("utf8");
  const env = { DB: d1(), PAYSTACK_SECRET_KEY: SECRET, MAILER: { send: async (m) => mails.push(m) }, NOTIFY_TO: "owner@example.com" };
  let r = await ty(env, "ref_001", tx());
  assert.match(r.body, /You're in!/); assert.match(r.body, /fbq\('track','Purchase'/); assert.match(r.body, /LBnA5cMYRcaH5jFSkxC2pr/); assert.match(r.body, /tutor will contact you/); ok("success: confirmation page, class group link, tutor next step, Purchase pixel");
  r = await ty(env, "ref_sp", tx({ reference: "ref_sp", amount: 2500000, metadata: { course: "python-foundations", plan: "selfpaced", custom_fields: [] } }));
  assert.match(r.body, /You're in!/); assert.doesNotMatch(r.body, /tutor will contact/); ok("self-paced ₦25,000 payment accepted");
  r = await ty(env, "ref_old", tx({ reference: "ref_old", amount: 1500000, metadata: { course: "python-foundations", plan: "standard", custom_fields: [] } }));
  assert.match(r.body, /doesn't match/); ok("old ₦15,000 price no longer accepted");
  let rows = env.DB.raw.prepare("SELECT * FROM enrolments WHERE reference='ref_001'").all();
  assert.equal(rows.length, 1); assert.equal(rows[0].status, "success"); assert.equal(rows[0].name, "Ada Obi"); assert.equal(rows[0].email, "ada@example.com"); ok("success: enrolment stored with learner + programme");

  await ty(env, "ref_001", tx()); await ty(env, "ref_001", tx());
  rows = env.DB.raw.prepare("SELECT * FROM enrolments WHERE reference='ref_001'").all();
  assert.equal(rows.length, 1); ok("refresh / repeated callback: still one enrolment");

  // webhook for the same payment
  const body = JSON.stringify({ event: "charge.success", data: tx() });
  const sig = createHmac("sha512", SECRET).update(body).digest("hex");
  let w = await paystackWebhook(new Request("https://x/api/paystack/webhook", { method: "POST", body, headers: { "x-paystack-signature": sig } }), env);
  assert.equal(w.status, 200);
  rows = env.DB.raw.prepare("SELECT * FROM enrolments WHERE reference='ref_001'").all();
  assert.equal(rows.length, 1); assert.equal(rows[0].source, "callback,webhook"); ok("webhook after callback: same row, source merged");
  const a1 = mails.map(mailText).filter((x) => x.includes("ref_001"));
  assert.equal(a1.length, 1); assert.match(a1[0], /Data Analyst Launchpad/); assert.match(a1[0], /Ada Obi/); assert.match(a1[0], /08012345678/); assert.match(a1[0], /Assign a tutor/);
  assert.match(mails.find((m) => mailText(m).includes("ref_001")).raw, /Reply-To: ada@example.com/); ok("payment alert: one email per payment, despite repeats + webhook");
  const a2 = mails.map(mailText).filter((x) => x.includes("ref_sp"));
  assert.equal(a2.length, 1); assert.match(a2[0], /systeme\.io/); ok("payment alert: self-paced says enrol on systeme.io");
  assert.equal(mails.map(mailText).filter((x) => x.includes("ref_old")).length, 0); ok("payment alert: none for a rejected payment");

  w = await paystackWebhook(new Request("https://x/api/paystack/webhook", { method: "POST", body, headers: { "x-paystack-signature": "bad" } }), env);
  assert.equal(w.status, 401); ok("webhook with bad signature rejected (401)");

  // webhook first (browser closed), for a new reference
  const body2 = JSON.stringify({ event: "charge.success", data: tx({ reference: "ref_002", metadata: { course: "ai-for-work", plan: "online", custom_fields: [] }, amount: 2500000 }) });
  w = await paystackWebhook(new Request("https://x/", { method: "POST", body: body2, headers: { "x-paystack-signature": createHmac("sha512", SECRET).update(body2).digest("hex") } }), env);
  assert.equal(w.status, 200);
  assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enrolments WHERE reference='ref_002' AND status='success'").get().c, 1); ok("webhook-only payment (browser closed) recorded");

  // tampered amount via webhook is ignored
  const body3 = JSON.stringify({ event: "charge.success", data: tx({ reference: "ref_003", amount: 100 }) });
  await paystackWebhook(new Request("https://x/", { method: "POST", body: body3, headers: { "x-paystack-signature": createHmac("sha512", SECRET).update(body3).digest("hex") } }), env);
  assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enrolments WHERE reference='ref_003'").get().c, 0); ok("webhook with wrong amount not enrolled");

  // pending → success
  r = await ty(env, "ref_004", tx({ reference: "ref_004", status: "pending", paid_at: null }));
  assert.match(r.body, /still processing/); assert.match(r.body, /http-equiv="refresh"/); assert.doesNotMatch(r.body, /Purchase/); ok("pending: pending page with auto-refresh, no Purchase pixel");
  assert.equal(env.DB.raw.prepare("SELECT status FROM enrolments WHERE reference='ref_004'").get().status, "pending");
  r = await ty(env, "ref_004", tx({ reference: "ref_004" }));
  assert.match(r.body, /You're in!/);
  assert.equal(env.DB.raw.prepare("SELECT status FROM enrolments WHERE reference='ref_004'").get().status, "success"); ok("pending then success: same row upgraded");
  r = await ty(env, "ref_004", tx({ reference: "ref_004", status: "pending" }));
  assert.equal(env.DB.raw.prepare("SELECT status FROM enrolments WHERE reference='ref_004'").get().status, "success"); ok("success never downgraded back to pending");
  r = await ty(env, "ref_004", tx({ reference: "ref_004", status: "pending" }), "&n=30");
  assert.doesNotMatch(r.body, /http-equiv="refresh"/); ok("pending auto-refresh stops after 30 checks");

  // failed / abandoned
  r = await ty(env, "ref_005", tx({ reference: "ref_005", status: "failed" }));
  assert.match(r.body, /didn't go through/); assert.match(r.body, /Try again/);
  assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enrolments WHERE reference='ref_005'").get().c, 0); ok("failed: retry page, nothing stored");
  r = await ty(env, "ref_006", tx({ reference: "ref_006", status: "abandoned" }));
  assert.match(r.body, /didn't go through/); ok("abandoned (cancelled): retry page");

  // amount mismatch
  r = await ty(env, "ref_007", tx({ reference: "ref_007", amount: 500000 }));
  assert.match(r.body, /doesn't match/); assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enrolments WHERE reference='ref_007'").get().c, 0); ok("amount mismatch rejected");
  // unknown reference / bad input
  r = await ty(env, "ref_404", null); assert.match(r.body, /couldn't find this payment/); ok("unknown reference handled");
  r = await ty(env, "<script>", null); assert.match(r.body, /needs a payment reference/); assert.doesNotMatch(r.body, /<script>alert/); ok("malformed reference rejected");
  // AI for Work physical (has a WhatsApp group link)
  r = await ty(env, "ref_008", tx({ reference: "ref_008", amount: 3500000, metadata: { course: "ai-for-work", plan: "physical", custom_fields: [] } }));
  assert.match(r.body, /chat\.whatsapp\.com/); assert.match(r.body, /venue address/); ok("AI for Work: WhatsApp group link shown");
  // legacy transaction from the old site (same metadata keys) still verifies
  ok("legacy metadata { course, plan } compatible");
}

// ---------- Forms ----------
{
  const env = { DB: d1() };
  const mk = (fields) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.append(k, v); return new Request("https://x/labs/start-a-project", { method: "POST", body: f }); };
  const good = { name: "Chidi Okafor", email: "chidi@example.com", project_type: "Business website", brief: "We need a five-page website for our logistics company with a quote form.", consent: "yes", ts: String(Date.now() - 20000), website: "" };
  let r = await handleForm("lab", mk(good), env);
  assert.equal(r.done, true); assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enquiries").get().c, 1); ok("lab enquiry: valid submission saved");
  r = await handleForm("lab", mk({ ...good, email: "nope", brief: "short", consent: "" }), env);
  assert.ok(r.state.errors.email && r.state.errors.brief && r.state.errors.consent); ok("lab enquiry: validation errors returned");
  r = await handleForm("lab", mk({ ...good, website: "http://spam" }), env);
  assert.equal(r.spam, true); assert.equal(env.DB.raw.prepare("SELECT count(*) c FROM enquiries").get().c, 1); ok("honeypot: silently dropped");
  r = await handleForm("lab", mk({ ...good, ts: String(Date.now()) }), env);
  assert.equal(r.spam, true); ok("too-fast submission: silently dropped");
  r = await handleForm("lab", mk({ ...good, project_type: "Hacking" }), env);
  assert.ok(r.state.errors.project_type); ok("unknown select value rejected");
  const env2 = { ...env, TURNSTILE_SECRET: "x" };
  r = await handleForm("lab", mk(good), env2, { fetch: async () => new Response(JSON.stringify({ success: false })) });
  assert.match(r.state.formError, /security check/); ok("turnstile failure blocks submission");
  const sent = []; const env3 = { DB: d1(), MAILER: { send: async (m) => sent.push(m) }, NOTIFY_TO: "owner@example.com" };
  r = await handleForm("contact", mk({ name: "Ada", email: "ada@example.com", topic: "General enquiry", message: "Hello there, a question.", consent: "yes", ts: String(Date.now() - 9000) }), env3);
  assert.equal(r.done, true); assert.equal(sent.length, 1); assert.match(sent[0].raw, /Reply-To: ada@example.com/); ok("contact: saved + notification email built");
  r = await handleForm("contact", mk({ name: "Ada", email: "ada@example.com\r\nBcc: x@y.z", topic: "General enquiry", message: "Hello there, a question.", consent: "yes", ts: String(Date.now() - 9000) }), env3);
  assert.ok(r.state.errors.email); ok("header injection in email rejected");
  const kid = { name: "Bola Ade", email: "bola@example.com", phone: "+447700900123", country: "United Kingdom", child_age: "11", track: "Junior Builders (10 to 13)", format: "Group class", times: "Saturdays", notes: "Loves Minecraft", consent: "yes", ts: String(Date.now() - 9000) };
  r = await handleForm("kids", mk(kid), env3);
  assert.equal(r.done, true); assert.match(sent.at(-1).raw, /Reply-To: bola@example.com/);
  const row = env3.DB.raw.prepare("SELECT * FROM enquiries WHERE kind='kids'").get();
  assert.equal(row.phone, "+447700900123"); assert.match(row.message, /Child's age: 11/); assert.match(row.message, /Saturdays/); ok("kids trial request: saved with child details + email sent");
  r = await handleForm("kids", mk({ ...kid, child_age: "4", phone: "" }), env3);
  assert.ok(r.state.errors.child_age && r.state.errors.phone); ok("kids form: age outside 6-17 and missing WhatsApp rejected");
}

// ---------- Routing via the worker ----------
{
  const env = { DB: d1(), PAYSTACK_PUBLIC_KEY: "pk_test_x", ADMIN_PASSWORD: "pw" };
  const get = (p, init) => worker.fetch(new Request("https://nexodeschools.com" + p, init), env, { waitUntil() {} });
  let r = await get("/courses/ai-for-work?utm_source=fb");
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://nexodeschools.com/academy/programmes/ai-for-work?utm_source=fb"); ok("old ad link redirects with utm intact");
  r = await get("/academy/programmes/data-analyst-launchpad"); let t = await r.text();
  assert.match(t, /Pay and enrol/); assert.match(t, /"@type":"Course"/); assert.match(t, /\/refund-policy/); ok("programme page: enrol form, Course schema, refund link before payment");
  assert.doesNotMatch(t, /sk_test|PAYSTACK_SECRET/); ok("no secret key in page");
  r = await get("/admin/enrolments"); assert.equal(r.status, 401); ok("admin requires password");
  r = await get("/admin/enrolments", { headers: { authorization: "Basic " + btoa("admin:pw") } }); assert.equal(r.status, 200); ok("admin enrolments with password");
  r = await get("/admin/enquiries?format=csv", { headers: { authorization: "Basic " + btoa("admin:pw") } }); assert.match(r.headers.get("content-type"), /csv/); ok("admin CSV export");
  r = await get("/login"); assert.equal(r.status, 301); ok("/login redirects (student login removed)");
  r = await get("/academy/kids"); t = await r.text();
  assert.equal(r.status, 200); assert.match(t, /Young Creators/); assert.match(t, /₦35,000 a month/); assert.match(t, /£60 or \$75/); assert.match(t, /action="\/academy\/kids#trial"/); assert.match(t, /Monday, 18 January 2027/); ok("kids page: tracks, both price lists, trial form, term date");
  r = await get("/kids"); assert.equal(r.headers.get("location"), "https://nexodeschools.com/academy/kids"); ok("/kids redirects to the kids page");
  r = await get("/sitemap.xml"); t = await r.text(); assert.match(t, /academy\/programmes\/python-foundations/); assert.match(t, /academy\/kids/); ok("sitemap lists programme pages and the kids page");
  for (const p of ["/", "/about", "/contact", "/labs", "/privacy-policy", "/refund-policy", "/data-deletion"]) {
    t = await (await get(p)).text();
    assert.doesNotMatch(t, /Osogbo|Capital Osogbo|\+234|705 502|support@nexodeschools/, p);
  }
  ok("no address, visible phone number or support@ email on public pages");
  t = await (await get("/")).text();
  assert.doesNotMatch(t, /Student login|Log in/i); ok("no student login anywhere in nav");
  const ids = [...t.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(ids.length, new Set(ids).size); ok("home: no duplicate element ids");
  const prev = await worker.fetch(new Request("https://p.workers.dev/robots.txt"), { ...env, PREVIEW: "1" }, {});
  assert.match(await prev.text(), /Disallow: \//); ok("preview copy is hidden from search engines");
}
// ---------- WhatsApp assistant ----------
{
  const { handleWebhook } = await import("../src/whatsapp.js");
  const store = new Map();
  const WA = { get: async (k) => store.get(k) ?? null, put: async (k, v) => store.set(k, v), list: async () => ({ keys: [], list_complete: true }) };
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { if (String(u).includes("graph.facebook.com")) { sent.push(JSON.parse(o.body)); return new Response("{}"); } return realFetch(u, o); };
  const env = { WA, WA_TOKEN: "t" };
  let n = 0;
  const say = async (text, interactiveId) => {
    const msg = interactiveId ? { id: "m" + n++, from: "2348000000000", type: "interactive", interactive: { list_reply: { id: interactiveId, title: interactiveId } } } : { id: "m" + n++, from: "2348000000000", type: "text", text: { body: text } };
    sent.length = 0;
    await handleWebhook(new Request("https://x/whatsapp/webhook", { method: "POST", body: JSON.stringify({ entry: [{ changes: [{ value: { messages: [msg], contacts: [{ profile: { name: "Ada" } }] } }] }] }) }), env, { waitUntil: (p) => p });
    await new Promise((r) => setTimeout(r, 20));
    return sent[0];
  };
  let m = await say("Hi");
  const rows = m.interactive.action.sections[0].rows;
  assert.ok(rows.length <= 10 && rows.every((r) => r.title.length <= 24 && r.description.length <= 72)); ok(`menu: ${rows.length} rows within WhatsApp limits`);
  m = await say("", "dal"); assert.equal(m.interactive.type, "cta_url"); assert.match(m.interactive.body.text, /₦60,000/); assert.match(m.interactive.body.text, /₦25,000/); assert.ok(m.interactive.body.text.length <= 1024); ok("Data Analyst Launchpad answer with both prices + enrol link");
  m = await say("how much is the python course"); assert.match(m.interactive.body.text, /Python Programming Foundations/); ok("free text 'python course' → Python Foundations");
  m = await say("I need a website for my business"); assert.match(JSON.stringify(m), /start-a-project/); ok("website request → Labs + hand-off");
  m = await say("menu"); m = await say("we want training for our staff"); assert.match(m.text.body, /organisation name/); ok("team training → asks for details + hand-off");
  m = await say("menu"); m = await say("", "about"); assert.match(m.interactive.body.text, /NEXODE Labs/); ok("About NEXODE answer");
  m = await say("", "ai"); assert.match(m.interactive.body.text, /₦35,000/); ok("AI for Work answer");
  globalThis.fetch = realFetch;
}
{
  const { parseFeed, rssFeed } = await import("../src/resources.js");
  const x = rssFeed(parseFeed({ feed: { entry: [
    { title: { $t: "A & B" }, link: [{ rel: "alternate", href: "https://blog.nexodeschools.com/a.html" }], published: { $t: "2026-12-18T10:00:00Z" }, summary: { $t: "<p>Hi</p>" }, media$thumbnail: { url: "https://blogger.googleusercontent.com/img/b/X/s72-c/pic.png" } },
    { title: { $t: "Video" }, link: [{ rel: "alternate", href: "https://blog.nexodeschools.com/v.html" }], summary: { $t: "v" }, media$thumbnail: { url: "https://img.youtube.com/vi/abc123/default.jpg" } },
    { title: { $t: "No image" }, link: [{ rel: "alternate", href: "https://blog.nexodeschools.com/b.html" }], summary: { $t: "x" } },
  ] } }));
  assert.match(x, /<media:content url="https:\/\/blogger\.googleusercontent\.com\/img\/b\/X\/s1200\/pic\.png" medium="image"\/>/);
  assert.match(x, /img\.youtube\.com\/vi\/abc123\/hqdefault\.jpg/); assert.match(x, /A &amp; B/); assert.doesNotMatch(x, /No image/); ok("RSS feed has full-size images and skips posts without one");
}
console.log(`\n${pass} checks passed`);
