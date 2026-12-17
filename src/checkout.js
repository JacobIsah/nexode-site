// Paystack checkout, server-side verification, webhook and enrolment records.
//
// Flow (unchanged from the original site, extended):
//   1. Programme page opens the Paystack Inline v2 popup with the server-defined amount and
//      metadata { course, plan, custom_fields }.
//   2. On success Paystack's popup sends the visitor to /thank-you?reference=...
//   3. /thank-you verifies the reference with Paystack's API using the secret key, checks
//      status, currency and that the amount equals the configured plan price, then records
//      the enrolment (idempotent on the reference) and shows next steps.
//   4. Paystack also calls /api/paystack/webhook (signed with HMAC-SHA512). The webhook records
//      the same enrolment, so payments still count if the visitor closes the browser or a bank
//      transfer completes later. Both paths use the same upsert, so neither creates duplicates.

import { PROGRAMMES } from "./content.js";
import { esc, naira, fmtDate, safeEqual, SITE, waLink } from "./lib.js";
import { layout, pageHero } from "./layout.js";
import { I } from "./icons.js";
import { sendNotice } from "./forms.js";

export const planOpen = (plan, now = Date.now()) => !plan.closesAt || now < Date.parse(plan.closesAt);
export const programmeOpen = (p, now = Date.now()) => p.status === "enrolling" && Object.values(p.plans).some((pl) => planOpen(pl, now));

// ---------- Programme page enrol box ----------
export function enrolBox(slug, p, pk, now = Date.now()) {
  const plans = Object.entries(p.plans);
  const open = programmeOpen(p, now);
  const firstOpen = plans.findIndex(([, pl]) => planOpen(pl, now));
  const prices = Object.fromEntries(plans.filter(([, pl]) => planOpen(pl, now)).map(([k, pl]) => [k, pl.amount]));
  const from = Math.min(...plans.map(([, pl]) => pl.amount));

  if (!open) {
    const msg = p.status === "upcoming" ? "Enrolment hasn't opened yet." : p.status === "in-progress" ? "This cohort has started." : "Enrolment for this programme is closed.";
    return `<div class="enrol" id="enrol"><h3>${esc(p.title)}</h3><p class="note" style="margin:8px 0 16px">${msg} Message us to hear when the next one opens.</p>
<a class="btn btn-wa btn-block" href="${waLink(`Hi NEXODE, please tell me when ${p.title} opens`)}" target="_blank" rel="noopener">Notify me on WhatsApp</a></div>`;
  }

  const options = plans.map(([key, pl], i) => {
    const ok = planOpen(pl, now);
    return `<label class="plan"><input type="radio" name="plan" value="${key}" ${i === firstOpen ? "checked" : ""} ${ok ? "" : "disabled"}>
<span class="opt"><b><span>${esc(pl.label)}</span><span>${naira(pl.amount)}</span></b><ul>${pl.lines.map((l) => `<li>${esc(l)}</li>`).join("")}${ok ? "" : "<li><strong>Closed</strong></li>"}</ul></span></label>`;
  }).join("");
  const single = plans.length === 1;
  const ready = !!pk;
  return `<div class="enrol" id="enrol">
<span class="pill ok">Enrolling now</span>
<div class="price" style="margin-top:12px">${single ? naira(from) : `<small>from</small> ${naira(from)}`}</div>
<p class="note" style="margin:2px 0 0">One-time payment. Pay by card, bank transfer or USSD.</p>
<form id="enrol-form" class="form" novalidate style="margin-top:16px">
<fieldset style="border:0;padding:0;margin:0"><legend class="sr">Choose an option</legend><div class="plans"${single ? ' style="margin-top:0"' : ""}>${options}</div></fieldset>
<div class="field"><label for="fn">Full name</label><input id="fn" name="name" autocomplete="name" required></div>
<div class="field"><label for="em">Email address</label><input id="em" name="email" type="email" autocomplete="email" required><p class="hint">Paystack sends your receipt here.</p></div>
<div class="field"><label for="ph">Phone (WhatsApp)</label><input id="ph" name="phone" type="tel" autocomplete="tel" required><p class="hint">We use this to add you to the class group.</p></div>
<button class="btn btn-primary btn-block" type="submit" id="pay" ${ready ? "" : "disabled"}>${ready ? "Pay and enrol" : "Enrolment opens shortly"}</button>
<p class="msg" id="msg" role="alert" aria-live="polite"></p>
<p class="note" style="margin:0">By paying you agree to our <a href="/terms">terms</a> and <a href="/refund-policy">refund policy</a>: a full refund if you cancel before your first tutor session, lesson access or class, none after.</p>
</form>
<p class="note" style="margin:14px 0 0">Questions first? <a href="${waLink(`Hi NEXODE, I have a question about ${p.title}`)}" target="_blank" rel="noopener">Chat with us on WhatsApp</a>.</p>
</div>
<script src="https://js.paystack.co/v2/inline.js" defer></script>
<script>
(function(){
  var PK=${JSON.stringify(pk || "")},PRICES=${JSON.stringify(prices)},COURSE=${JSON.stringify(slug)},NAME=${JSON.stringify(p.short || p.title)};
  if(window.fbq)fbq('track','ViewContent',{content_name:NAME,content_ids:[COURSE],content_type:'product',currency:'NGN',value:${from}});
  var f=document.getElementById('enrol-form'),m=document.getElementById('msg'),btn=document.getElementById('pay');
  f.addEventListener('submit',function(e){
    e.preventDefault();m.textContent='';
    if(!PK){m.textContent='Enrolment opens shortly.';return}
    var plan=(f.querySelector('input[name=plan]:checked')||{}).value;
    var name=f.name.value.trim(),email=f.email.value.trim(),phone=f.phone.value.trim();
    if(!plan||!PRICES[plan]){m.textContent='Please choose an option.';return}
    if(name.length<2){m.textContent='Please enter your full name.';f.name.focus();return}
    if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){m.textContent='Please enter a valid email address.';f.email.focus();return}
    if(phone.replace(/\\D/g,'').length<10){m.textContent='Please enter a valid phone number.';f.phone.focus();return}
    if(typeof PaystackPop==='undefined'){m.textContent='Payment could not load. Please refresh the page and try again.';return}
    if(window.fbq)fbq('track','InitiateCheckout',{content_name:NAME,content_ids:[COURSE+'-'+plan],currency:'NGN',value:PRICES[plan]});
    btn.disabled=true;
    try{
      new PaystackPop().newTransaction({
        key:PK,email:email,amount:PRICES[plan]*100,currency:'NGN',
        metadata:{course:COURSE,plan:plan,custom_fields:[
          {display_name:'Full name',variable_name:'full_name',value:name},
          {display_name:'Phone',variable_name:'phone',value:phone},
          {display_name:'Course',variable_name:'course',value:NAME},
          {display_name:'Option',variable_name:'option',value:plan}]},
        onSuccess:function(t){window.location.href='/thank-you?reference='+encodeURIComponent(t.reference)},
        onCancel:function(){btn.disabled=false;m.textContent='Payment was cancelled. You can try again whenever you\\'re ready.'},
        onError:function(){btn.disabled=false;m.textContent='Something went wrong starting the payment. Please try again.'}
      });
    }catch(err){btn.disabled=false;m.textContent='Payment could not load. Please refresh the page and try again.'}
  });
})();
</script>`;
}

// ---------- Paystack API ----------
export async function verifyPayment(reference, secret, fetchImpl = fetch) {
  const r = await fetchImpl("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret },
  });
  if (r.status === 404 || r.status === 400) return { notFound: true };
  if (!r.ok) throw new Error("Paystack verify HTTP " + r.status);
  const j = await r.json();
  return j && j.status ? j.data : { notFound: true };
}

const PENDING = new Set(["pending", "ongoing", "processing", "queued"]);
const FAILED = new Set(["failed", "abandoned", "reversed"]);

function parseMeta(meta) {
  if (typeof meta === "string") { try { meta = JSON.parse(meta); } catch { meta = {}; } }
  meta = meta || {};
  const cf = Array.isArray(meta.custom_fields) ? meta.custom_fields : [];
  const field = (v) => (cf.find((x) => x && x.variable_name === v) || {}).value || "";
  return { course: meta.course, plan: meta.plan, name: field("full_name"), phone: field("phone") };
}

// Checks a Paystack transaction against our own price list. Returns the matched programme/plan or an error.
export function matchTransaction(data) {
  const m = parseMeta(data.metadata);
  const programme = PROGRAMMES[m.course];
  const plan = programme && programme.plans[m.plan];
  if (!programme || !plan) return { error: "unknown-programme", meta: m };
  if (data.currency !== "NGN" || Number(data.amount) !== plan.amount * 100) return { error: "amount-mismatch", meta: m };
  return { programme, plan, meta: m };
}

// Idempotent on reference: repeated callbacks/webhooks update the same row, never add a new one.
export async function upsertEnrolment(env, data, matched, status, source) {
  if (!env.DB) return { stored: false };
  const now = new Date().toISOString();
  const m = matched.meta;
  // Was this reference already recorded as paid? Used so the payment alert goes out once,
  // even though both /thank-you and the webhook record the same payment.
  const before = status === "success"
    ? await env.DB.prepare("SELECT status FROM enrolments WHERE reference = ?1").bind(String(data.reference)).first()
    : null;
  await env.DB.prepare(
    `INSERT INTO enrolments (reference, programme, plan, amount_kobo, currency, status, name, email, phone, paid_at, channel, source, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?13)
     ON CONFLICT(reference) DO UPDATE SET
       status = CASE WHEN enrolments.status = 'success' THEN 'success' ELSE excluded.status END,
       paid_at = COALESCE(enrolments.paid_at, excluded.paid_at),
       channel = COALESCE(excluded.channel, enrolments.channel),
       source = CASE WHEN instr(enrolments.source, excluded.source) > 0 THEN enrolments.source ELSE enrolments.source || ',' || excluded.source END,
       updated_at = excluded.updated_at`
  ).bind(
    String(data.reference), m.course, m.plan, Number(data.amount), data.currency || "NGN", status,
    (m.name || "").slice(0, 200), ((data.customer && data.customer.email) || "").slice(0, 200), (m.phone || "").slice(0, 40),
    status === "success" ? (data.paid_at || data.paidAt || now) : null, data.channel || null, source, now
  ).run();
  let alerted = false;
  if (status === "success" && !(before && before.status === "success")) alerted = await paymentAlert(env, data, matched);
  return { stored: true, alerted };
}

// Email to the NEXODE inbox for every new successful payment, with what to do next.
export async function paymentAlert(env, data, matched) {
  const m = matched.meta, p = matched.programme, pl = matched.plan;
  const email = (data.customer && data.customer.email) || "";
  const todo = m.plan === "tutor"
    ? "Assign a tutor. The tutor contacts the learner on WhatsApp to agree live session times."
    : m.plan === "selfpaced"
      ? "Enrol the learner on systeme.io (email above) and add them to the class WhatsApp group."
      : "Add the learner to the class WhatsApp group and send joining details.";
  const subject = `New payment: ${p.title} (${pl.label}), ${naira(Number(data.amount) / 100)}, ${m.name || email}`;
  const text = [
    subject, "",
    `Programme: ${p.title}`, `Option: ${pl.label}`, `Amount: ${naira(Number(data.amount) / 100)}`,
    `Name: ${m.name || "-"}`, `Email: ${email || "-"}`, `WhatsApp: ${m.phone || "-"}`,
    `Paystack reference: ${data.reference}`, `Paid: ${data.paid_at || data.paidAt || new Date().toISOString()}`, "",
    `To do: ${todo}`, "",
    `All enrolments: ${SITE.url}/admin/enrolments`, "",
  ].join("\n");
  try { return await sendNotice(env, subject, text, email); } catch (e) { console.error("payment alert", e); return false; }
}

// ---------- /thank-you ----------
export async function thankYou(url, env, ctx, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref") || "";
  const tries = Math.min(Number(url.searchParams.get("n") || 0) || 0, 99);
  const page = (title, body, head = "") => layout("/thank-you", body, { title, noindex: true, head, preview: env.PREVIEW === "1" });
  const supportLine = `If you were charged, email <a href="mailto:${SITE.email}">${SITE.email}</a> or <a href="${waLink("Hi NEXODE, I need help with my payment " + reference)}" target="_blank" rel="noopener">message us on WhatsApp</a>${reference ? ` with your payment reference <strong>${esc(reference)}</strong>` : ""} and we'll sort it out.`;
  const fail = (headline, text, retry) => ({
    status: 200,
    body: page("Payment not confirmed", pageHero({ eyebrow: "Payment", title: headline, lead: text }) +
      `<section class="section-sm"><div class="wrap" style="max-width:760px"><div class="alert err">${supportLine}</div>${retry ? `<p style="margin-top:20px"><a class="btn btn-primary" href="${retry}">Try again</a></p>` : ""}</div></section>`),
  });

  if (!/^[A-Za-z0-9._=-]{1,100}$/.test(reference)) return fail("We couldn't find your payment", "This page needs a payment reference from Paystack.");
  if (!env.PAYSTACK_SECRET_KEY) return fail("We couldn't confirm your payment yet", "Payment confirmation is temporarily unavailable.");

  let data;
  try { data = await verifyPayment(reference, env.PAYSTACK_SECRET_KEY, fetchImpl); }
  catch (e) { return fail("We couldn't reach Paystack", "Please refresh this page in a minute."); }
  if (!data || data.notFound) return fail("We couldn't find this payment", "Paystack doesn't recognise this payment reference.");

  const matched = matchTransaction(data);
  const retryUrl = matched.programme ? `/academy/programmes/${matched.meta.course}#enrol` : "/academy/programmes";

  if (FAILED.has(data.status)) return fail("Your payment didn't go through", "Paystack marked this payment as unsuccessful, so you haven't been charged for it. You can try again.", retryUrl);

  if (matched.error) return fail("This payment doesn't match one of our programmes", "The amount or programme on this payment doesn't match our current prices.");

  if (PENDING.has(data.status)) {
    try { await upsertEnrolment(env, data, matched, "pending", "callback"); } catch (e) { console.error("enrolment upsert", e); }
    const auto = tries < 30;
    const next = `/thank-you?reference=${encodeURIComponent(reference)}&n=${tries + 1}`;
    return {
      status: 200,
      body: page("Payment pending", pageHero({ eyebrow: "Payment pending", title: "Your payment is still processing", lead: "Bank transfers and USSD payments can take a few minutes to confirm. Keep this page open: it checks again automatically." }) +
        `<section class="section-sm"><div class="wrap" style="max-width:760px"><div class="alert warn">${auto ? "Checking again shortly…" : "It's taking longer than usual."} Reference: <strong>${esc(reference)}</strong></div>
<p style="margin-top:20px"><a class="btn btn-primary" href="${next}">Check again now</a></p><p class="note" style="margin-top:14px">${supportLine}</p></div></section>`,
        auto ? `<meta http-equiv="refresh" content="10;url=${next}">` : ""),
    };
  }

  if (data.status !== "success") return fail("We couldn't confirm your payment yet", "Paystack hasn't marked this payment as successful.");

  try { await upsertEnrolment(env, data, matched, "success", "callback"); } catch (e) { console.error("enrolment upsert", e); }

  const { programme: p, plan } = matched;
  const slug = matched.meta.course;
  const value = plan.amount;
  const pixel = `<script>if(window.fbq)fbq('track','Purchase',{value:${value},currency:'NGN',content_name:${JSON.stringify(p.short || p.title)},content_ids:[${JSON.stringify(slug + "-" + matched.meta.plan)}],content_type:'product'},{eventID:${JSON.stringify(reference)}});</script>`;
  const nextStep = p.group
    ? `<h3>Next step: join the class WhatsApp group</h3><p>All class details${matched.meta.plan === "physical" ? ", including the full venue address," : ""} are shared in the group.</p>${plan.next ? `<p><strong>${esc(plan.next)}</strong></p>` : ""}<a class="btn btn-wa btn-block" href="${esc(p.group)}" target="_blank" rel="noopener">Join the WhatsApp group</a>`
    : `<h3>Next step: we'll add you to the class group</h3><p>We'll add you to the class WhatsApp group on the number you gave and send joining details${p.startDate ? ` before ${fmtDate(p.startDate)}` : ""}.</p><a class="btn btn-wa btn-block" href="${waLink(`Hi NEXODE, I just enrolled in ${p.title}. Reference ${reference}`)}" target="_blank" rel="noopener">Message us on WhatsApp</a>`;
  return {
    status: 200,
    body: page("You're enrolled", pageHero({ eyebrow: "Payment confirmed", title: "You're in!", lead: `Thank you for enrolling in <strong>${esc(p.title)}</strong> (${esc(plan.label)}). Paystack has emailed your receipt.` }) +
      `<section class="section-sm"><div class="wrap"><div class="grid g2">
<div class="card" style="border-color:var(--blue-100);background:var(--blue-50)">${nextStep}</div>
<div class="card"><h3>Your enrolment</h3><ul class="checks" style="margin-bottom:14px">${plan.lines.map((l) => `<li>${I.check}<span>${esc(l)}</span></li>`).join("")}</ul>
<p>Amount paid: <strong>${naira(value)}</strong><br>Reference: ${esc(reference)}</p></div></div></div></section>`, pixel),
  };
}

// ---------- /api/paystack/webhook ----------
async function hmacSha512Hex(key, body) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function paystackWebhook(request, env) {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!env.PAYSTACK_SECRET_KEY) return new Response("Not configured", { status: 503 });
  const body = await request.text();
  if (body.length > 200000) return new Response("Too large", { status: 413 });
  const expected = await hmacSha512Hex(env.PAYSTACK_SECRET_KEY, body);
  if (!safeEqual(expected, request.headers.get("x-paystack-signature") || "")) return new Response("Invalid signature", { status: 401 });

  let evt;
  try { evt = JSON.parse(body); } catch { return new Response("Bad JSON", { status: 400 }); }
  if (evt.event === "charge.success" && evt.data && evt.data.reference) {
    const matched = matchTransaction(evt.data);
    if (!matched.error && evt.data.status === "success") {
      await upsertEnrolment(env, evt.data, matched, "success", "webhook");
    } else {
      console.warn("webhook: unmatched charge", evt.data.reference, matched.error);
    }
  }
  // Always 200 for authentic events so Paystack doesn't keep retrying ones we deliberately ignore.
  return new Response("ok");
}
