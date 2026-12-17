// NEXODE site — single Cloudflare Worker (module format)
// Pages: /, /about, /courses, /contact, /courses/ai-for-work, /thank-you
// Env: PAYSTACK_SECRET_KEY (secret), PAYSTACK_PUBLIC_KEY (text, optional until set)

import { handleWebhook, handleAdmin } from "./whatsapp.js";

const PIXEL_ID = "1808081373816048";
const WA_NUMBER = "2347055026427";
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hi NEXODE, I'd like to know more about AI for Work")}`;
const WA_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>`;

const CSS = `
:root{--navy:#0b1b33;--ink:#13233f;--teal:#12b5a5;--teal-d:#0e9183;--sand:#f6f4ef;--muted:#5b6b82;--line:#e3e7ee}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#fff;line-height:1.6}
a{color:inherit}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
header{background:var(--navy);color:#fff;position:sticky;top:0;z-index:10}
.nav{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.logo{font-weight:800;letter-spacing:.08em;font-size:1.25rem;text-decoration:none}
.logo span{color:var(--teal)}
.links{display:flex;gap:22px;flex-wrap:wrap}
.links a{text-decoration:none;opacity:.85;font-size:.95rem}
.links a:hover,.links a.on{opacity:1;color:var(--teal)}
.hero{background:linear-gradient(135deg,var(--navy),#123a5e);color:#fff;padding:90px 0 80px}
.hero h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.15;max-width:760px}
.hero p{font-size:1.15rem;opacity:.85;max-width:640px;margin:18px 0 30px}
.btn{display:inline-block;background:var(--teal);color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;margin:0 10px 10px 0;border:0;font-size:1rem;cursor:pointer;font-family:inherit}
.btn:hover{background:var(--teal-d)}
.btn[disabled]{opacity:.55;cursor:not-allowed}
.btn.ghost{background:transparent;border:1.5px solid rgba(255,255,255,.6)}
.btn.ghost.dark{border-color:var(--ink);color:var(--ink)}
.btn.block{display:block;width:100%;text-align:center;margin:8px 0 0}
section{padding:70px 0}
section.alt{background:var(--sand)}
h2{font-size:clamp(1.6rem,3.5vw,2.2rem);margin-bottom:12px}
.lead{color:var(--muted);max-width:680px;margin-bottom:36px;font-size:1.05rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:26px}
.card h3{margin-bottom:8px;font-size:1.15rem}
.card p,.card li{color:var(--muted);font-size:.97rem}
.card ul{padding-left:18px;margin-top:8px}
.card.feature{border:2px solid var(--teal)}
.tag{display:inline-block;font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--teal-d);margin-bottom:8px}
.hero .tag{color:var(--teal)}
.stats{display:flex;gap:40px;flex-wrap:wrap;margin-top:10px}
.stats b{display:block;font-size:2rem;color:var(--teal)}
.stats span{opacity:.8;font-size:.9rem}
.chips{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 28px}
.chip{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 14px;font-size:.9rem}
.page-head{background:var(--navy);color:#fff;padding:60px 0 50px}
.page-head p{opacity:.8;max-width:640px;margin-top:10px}
.cta{background:var(--navy);color:#fff;text-align:center}
.cta p{opacity:.8;margin:8px auto 26px;max-width:560px}
.price{font-size:2rem;font-weight:800;color:var(--ink);margin:6px 0}
.plan{display:block;cursor:pointer;position:relative}
.plan input{position:absolute;opacity:0}
.plan .card{height:100%;transition:border-color .15s}
.plan input:checked + .card{border:2px solid var(--teal);box-shadow:0 0 0 3px rgba(18,181,165,.15)}
.plan input:focus-visible + .card{outline:2px solid var(--teal)}
.form{max-width:560px;margin-top:30px}
.form label.f{display:block;font-weight:600;font-size:.95rem;margin:16px 0 6px}
.form input[type=text],.form input[type=email],.form input[type=tel]{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:8px;font-size:1rem;font-family:inherit}
.note{color:var(--muted);font-size:.88rem;margin-top:10px}
.msg{margin-top:12px;font-size:.95rem;color:#b3261e}
.faq details{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px 20px;margin-bottom:12px}
.faq summary{font-weight:600;cursor:pointer}
.faq details p{color:var(--muted);margin-top:8px}
.wa-float{position:fixed;right:18px;bottom:18px;z-index:50;display:flex;align-items:center;gap:8px;background:#25d366;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.wa-float:hover{background:#1ebe5b}
.btn.wa{background:#25d366;display:inline-flex;align-items:center;gap:8px}
.btn.wa:hover{background:#1ebe5b}
.legal h2{font-size:1.25rem;margin:28px 0 8px}.legal p,.legal li{color:var(--muted);margin-bottom:8px}.legal ul{padding-left:20px}
footer{background:#081426;color:#c6d0de;padding:36px 0;font-size:.9rem}
footer .row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px}
footer a{color:#fff}
@media(max-width:640px){.nav{height:auto;padding:14px 0;flex-direction:column}.links{gap:14px;justify-content:center}.hero{padding:60px 0}}
`;

const PIXEL = `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1"></noscript>`;

const NAV = [["/", "Home"], ["/about", "About"], ["/courses", "Courses & Services"], ["/contact", "Contact"]];

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");

function layout(path, title, body, opts = {}) {
  const active = path.startsWith("/courses") ? "/courses" : path;
  const links = NAV.map(([h, t]) => `<a href="${h}" class="${h === active ? "on" : ""}">${t}</a>`).join("");
  const desc = opts.description || "NEXODE: practical tech training through NEXODE Academy, and software, data and IT consulting through NEXODE Labs.";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | NEXODE</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)} | NEXODE"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
${opts.noindex ? '<meta name="robots" content="noindex">' : ""}
<style>${CSS}</style>${PIXEL}${opts.head || ""}</head><body>
<header><div class="wrap nav"><a class="logo" href="/">NEX<span>O</span>DE</a><nav class="links">${links}</nav></div></header>
${body}
<footer><div class="wrap row"><div><strong>NEXODE LTD</strong><br>55, Capital Osogbo, Osogbo, Osun State, Nigeria</div>
<div><a href="mailto:info@nexodeschools.com">info@nexodeschools.com</a><br><a href="mailto:support@nexodeschools.com">support@nexodeschools.com</a></div>
<div>© ${new Date().getFullYear()} NEXODE LTD. All rights reserved.<br><a href="/privacy">Privacy policy</a> · <a href="/terms">Terms</a></div></div></footer>
${opts.noWhatsApp ? "" : `<a class="wa-float" href="${WA_LINK}" target="_blank" rel="noopener" aria-label="Chat with NEXODE on WhatsApp">${WA_ICON}<span>Chat on WhatsApp</span></a>`}
</body></html>`;
}

// ---------- Courses with online checkout ----------
const COURSES = {
  "ai-for-work": {
    title: "AI for Work: 1-Day Intensive",
    short: "AI for Work",
    whatsapp: "https://chat.whatsapp.com/HrYZWTEDwL24t6oaRbml6Y?s=cl&p=a&iam=2",
    plans: {
      physical: {
        label: "Physical class",
        amount: 35000,
        lines: ["Saturday 30 January 2027, 10am", "Yaba, Lagos. Full venue shared after payment", "Recording included if you can't make it"],
      },
      online: {
        label: "Online (recorded videos)",
        amount: 10000,
        lines: ["Recorded lessons covering the full day", "Learn at your own pace", "Join the course WhatsApp group"],
      },
    },
  },
};

function aiForWorkPage(pk) {
  const c = COURSES["ai-for-work"];
  const planCards = Object.entries(c.plans).map(([key, p], i) => `
<label class="plan"><input type="radio" name="plan" value="${key}" ${i === 0 ? "checked" : ""}>
<div class="card"><span class="tag">${esc(p.label)}</span><div class="price">${naira(p.amount)}</div><ul>${p.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div></label>`).join("");
  const prices = Object.fromEntries(Object.entries(c.plans).map(([k, p]) => [k, p.amount]));
  const ready = !!pk;
  const body = `
<section class="hero"><div class="wrap">
<span class="tag">NEXODE Academy · 1-Day Intensive</span>
<h1>AI for Work</h1>
<p>Learn to use AI to write better prompts, handle documents faster, work smarter in Excel, and automate one repetitive task, all in a single, hands-on day.</p>
<div class="chips"><span class="chip">Sat 30 Jan 2027 · 10am</span><span class="chip">Yaba, Lagos</span><span class="chip">Or online, recorded</span><span class="chip">No coding needed</span></div>
<a class="btn" href="#enrol">Enrol now</a><a class="btn ghost" href="#learn">What you'll learn</a>
</div></section>

<section id="learn"><div class="wrap"><h2>What you'll learn</h2><p class="lead">Four practical skills you can use at work the next day.</p>
<div class="grid">
<div class="card"><span class="tag">01</span><h3>Prompting that works</h3><p>How to give AI clear instructions so you get useful answers the first time, not generic text.</p></div>
<div class="card"><span class="tag">02</span><h3>AI for documents</h3><p>Draft, summarise and rewrite emails, reports, letters and proposals in a fraction of the time.</p></div>
<div class="card"><span class="tag">03</span><h3>Excel with AI</h3><p>Use AI to write formulas, clean messy data and turn spreadsheets into clear summaries.</p></div>
<div class="card"><span class="tag">04</span><h3>One simple automation</h3><p>Set up one automation that handles a repetitive task for you, so it keeps saving you time after the class.</p></div>
</div></div></section>

<section class="alt"><div class="wrap"><h2>Who it's for</h2><p class="lead">Anyone who works with emails, documents and spreadsheets and wants to get more done with AI. You don't need any coding or tech background.</p>
<div class="grid">
<div class="card"><h3>Working professionals</h3><p>Admin, HR, finance, operations and sales staff who want to work faster.</p></div>
<div class="card"><h3>Business owners</h3><p>Do more of your own admin and paperwork without hiring extra help.</p></div>
<div class="card"><h3>Job seekers &amp; graduates</h3><p>Add practical AI skills that employers are looking for.</p></div>
</div></div></section>

<section id="enrol"><div class="wrap"><h2>Choose how you'll attend</h2><p class="lead">Pick an option, enter your details and pay securely with Paystack (card, bank transfer or USSD).</p>
<form class="form" id="enrol-form" style="max-width:none" novalidate>
<div class="grid">${planCards}</div>
<div style="max-width:560px">
<label class="f" for="fn">Full name</label><input type="text" id="fn" name="name" autocomplete="name" required>
<label class="f" for="em">Email address</label><input type="email" id="em" name="email" autocomplete="email" required>
<label class="f" for="ph">Phone (WhatsApp)</label><input type="tel" id="ph" name="phone" autocomplete="tel" required>
<button class="btn block" type="submit" id="pay" ${ready ? "" : "disabled"}>${ready ? "Pay and enrol" : "Enrolment opens shortly"}</button>
<p class="msg" id="msg" role="alert"></p>
<p class="note">After payment you'll be taken to a confirmation page with the link to the course WhatsApp group.</p>
<p class="note">Questions first? <a href="${WA_LINK}" target="_blank" rel="noopener" style="color:var(--teal-d);font-weight:600">Chat with us on WhatsApp</a> and get answers right away.</p>
</div></form></div></section>

<section class="alt faq"><div class="wrap"><h2>Questions</h2>
<details><summary>Where exactly is the physical class?</summary><p>In Yaba, Lagos. The full address is shared in the course WhatsApp group once you've paid.</p></details>
<details><summary>What if I can't make it on the day?</summary><p>Physical-class attendees also get the recording, so you won't miss anything.</p></details>
<details><summary>How does the online option work?</summary><p>You get recorded videos covering the full day, which you can watch at your own pace.</p></details>
<details><summary>Do I need any experience?</summary><p>No. The class is beginner-friendly. If you can use email and a spreadsheet, you can follow along.</p></details>
<details><summary>Can my company pay for a group?</summary><p>Yes. For team bookings or a private session for your staff, email <a href="mailto:info@nexodeschools.com">info@nexodeschools.com</a>.</p></details>
</div></section>
<script src="https://js.paystack.co/v2/inline.js"></script>
<script>
(function(){
  var PK = ${JSON.stringify(pk || "")};
  var PRICES = ${JSON.stringify(prices)};
  var COURSE = "ai-for-work";
  var sent = false;
  if (window.fbq) fbq('track','ViewContent',{content_name:'AI for Work',content_ids:['ai-for-work'],content_type:'product',currency:'NGN',value:PRICES.physical});
  var form = document.getElementById('enrol-form'), msg = document.getElementById('msg');
  form.addEventListener('submit', function(e){
    e.preventDefault(); msg.textContent='';
    if (!PK) { msg.textContent='Enrolment opens shortly.'; return; }
    var plan = (form.querySelector('input[name=plan]:checked')||{}).value;
    var name = form.name.value.trim(), email = form.email.value.trim(), phone = form.phone.value.trim();
    if (!plan || !PRICES[plan]) { msg.textContent='Please choose an option.'; return; }
    if (!name) { msg.textContent='Please enter your full name.'; return; }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { msg.textContent='Please enter a valid email address.'; return; }
    if (phone.replace(/\\D/g,'').length < 10) { msg.textContent='Please enter a valid phone number.'; return; }
    if (window.fbq) fbq('track','InitiateCheckout',{content_name:'AI for Work',content_ids:[COURSE+'-'+plan],currency:'NGN',value:PRICES[plan]});
    try {
      var popup = new PaystackPop();
      popup.newTransaction({
        key: PK, email: email, amount: PRICES[plan]*100, currency: 'NGN',
        metadata: { course: COURSE, plan: plan, custom_fields: [
          {display_name:'Full name',variable_name:'full_name',value:name},
          {display_name:'Phone',variable_name:'phone',value:phone},
          {display_name:'Course',variable_name:'course',value:'AI for Work'},
          {display_name:'Option',variable_name:'option',value:plan}
        ]},
        onSuccess: function(t){ window.location.href = '/thank-you?reference=' + encodeURIComponent(t.reference); },
        onCancel: function(){ msg.textContent = 'Payment was cancelled. You can try again whenever you\\'re ready.'; },
        onError: function(){ msg.textContent = 'Something went wrong starting the payment. Please try again.'; }
      });
    } catch (err) { msg.textContent = 'Payment could not load. Please refresh the page and try again.'; }
  });
})();
</script>`;
  return layout("/courses/ai-for-work", "AI for Work: 1-Day Intensive", body, {
    description: "A hands-on 1-day AI class: prompting, documents, Excel with AI and one simple automation. Physical in Yaba, Lagos on 30 Jan 2027, or online with recorded videos.",
  });
}

async function verifyPayment(reference, secret) {
  const r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret },
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j && j.status ? j.data : null;
}

async function thankYouPage(url, env) {
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref") || "";
  const fail = (text) => layout("/thank-you", "Payment not confirmed", `
<section class="page-head"><div class="wrap"><h1>We couldn't confirm your payment yet</h1><p>${text}</p></div></section>
<section><div class="wrap"><div class="card"><p>If you were charged, don't worry. Email <a href="mailto:support@nexodeschools.com">support@nexodeschools.com</a> with your payment reference${reference ? ` (<strong>${esc(reference)}</strong>)` : ""} and we'll sort it out quickly.</p></div></div></section>`, { noindex: true });

  if (!/^[A-Za-z0-9._=-]{1,100}$/.test(reference)) return fail("We couldn't find a payment reference.");
  if (!env.PAYSTACK_SECRET_KEY) return fail("Payment confirmation is temporarily unavailable.");

  let data;
  try { data = await verifyPayment(reference, env.PAYSTACK_SECRET_KEY); } catch (e) { data = null; }
  if (!data || data.status !== "success" || data.currency !== "NGN") return fail("Paystack hasn't marked this payment as successful.");

  let meta = data.metadata;
  if (typeof meta === "string") { try { meta = JSON.parse(meta); } catch (e) { meta = {}; } }
  const course = COURSES[meta && meta.course];
  const plan = course && course.plans[meta.plan];
  if (!course || !plan || data.amount !== plan.amount * 100) return fail("This payment doesn't match one of our courses.");

  const value = plan.amount;
  const head = `<script>if(window.fbq)fbq('track','Purchase',{value:${value},currency:'NGN',content_name:${JSON.stringify(course.short)},content_ids:[${JSON.stringify(meta.course + "-" + meta.plan)}],content_type:'product'},{eventID:${JSON.stringify(reference)}});</script>`;
  const body = `
<section class="page-head"><div class="wrap"><span class="tag" style="color:var(--teal)">Payment confirmed</span><h1>You're in!</h1><p>Thank you for enrolling in <strong>${esc(course.title)}</strong> (${esc(plan.label)}). A receipt has been sent to your email by Paystack.</p></div></section>
<section><div class="wrap"><div class="grid">
<div class="card feature"><h3>Next step: join the course WhatsApp group</h3><p>All class details${meta.plan === "physical" ? ", including the full venue address in Yaba," : ""} are shared in the group.</p><a class="btn block" href="${esc(course.whatsapp)}" target="_blank" rel="noopener">Join the WhatsApp group</a></div>
<div class="card"><h3>Your enrolment</h3><ul>${plan.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><p style="margin-top:10px">Amount paid: <strong>${naira(value)}</strong><br>Reference: ${esc(reference)}</p></div>
</div></div></section>`;
  return layout("/thank-you", "You're enrolled", body, { noindex: true, head });
}

// ---------- Static pages ----------
const cta = `<section class="cta"><div class="wrap"><h2>Ready to start?</h2><p>Join a course with NEXODE Academy, or talk to NEXODE Labs about a project or training for your team.</p>
<a class="btn" href="/courses">See courses</a><a class="btn ghost" href="/contact">Contact us</a></div></section>`;

const PAGES = {
  "/": ["Learn Tech. Build Real Skills.", `
<section class="hero"><div class="wrap">
<h1>Learn Tech. Build Real Skills.</h1>
<p>NEXODE trains people in practical tech skills through NEXODE Academy, and builds software and data solutions for organisations through NEXODE Labs.</p>
<a class="btn" href="/courses">Explore courses</a><a class="btn ghost" href="/contact">Work with us</a>
<div class="stats"><div><b>100+</b><span>learners trained</span></div><div><b>5 yrs</b><span>building and teaching</span></div><div><b>2</b><span>divisions: Academy &amp; Labs</span></div></div>
</div></section>
<section class="alt"><div class="wrap"><div class="card feature"><span class="tag">New · 30 January 2027 · Yaba, Lagos</span><h3>AI for Work: 1-Day Intensive</h3><p>Prompting, documents, Excel with AI and one simple automation, in one hands-on day. Physical in Yaba from ₦35,000, or online from ₦10,000.</p><p style="margin-top:14px"><a class="btn" href="/courses/ai-for-work">See details &amp; enrol</a></p></div></div></section>
<section><div class="wrap"><h2>One company, two ways to work with us</h2><p class="lead">From beginner to builder: we teach the skills, and we put them to work on real projects.</p>
<div class="grid">
<div class="card"><span class="tag">NEXODE Academy</span><h3>Tech training that leads to real work</h3><p>Beginner-friendly, hands-on courses in data analysis, Python, SQL and AI automation, online and in person.</p><p style="margin-top:14px"><a href="/courses">View courses →</a></p></div>
<div class="card"><span class="tag">NEXODE Labs</span><h3>Software, data and IT consulting</h3><p>Custom software, data solutions, field data and M&amp;E systems for NGOs, and IT consulting for businesses.</p><p style="margin-top:14px"><a href="/courses#services">View services →</a></p></div>
<div class="card"><span class="tag">Training for teams</span><h3>Corporate &amp; organisational training</h3><p>Branded, practical training programmes for companies, government agencies and organisations.</p><p style="margin-top:14px"><a href="/contact">Request a proposal →</a></p></div>
</div></div></section>
<section class="alt"><div class="wrap"><h2>Why learn with NEXODE</h2><div class="grid">
<div class="card"><h3>Practical first</h3><p>Every course is built around exercises and projects you can show, not just theory.</p></div>
<div class="card"><h3>Beginner-friendly</h3><p>Start from zero. Lessons are clear and step-by-step, with support when you get stuck.</p></div>
<div class="card"><h3>Taught by builders</h3><p>Our trainers build real software and data systems, so you learn how the work is actually done.</p></div>
</div></div></section>${cta}`],
  "/about": ["About", `
<section class="page-head"><div class="wrap"><h1>About NEXODE</h1><p>A tech education and software company helping people and organisations go from beginner to builder.</p></div></section>
<section><div class="wrap"><div class="grid">
<div class="card" style="grid-column:1/-1"><h3>Who we are</h3><p>NEXODE LTD is a CAC-registered company based in Osogbo, Nigeria, serving learners and clients around the world. We run two divisions: <strong>NEXODE Academy</strong>, which delivers practical tech training, and <strong>NEXODE Labs</strong>, which builds software and data solutions and provides IT consulting.</p></div>
<div class="card"><h3>Our mission</h3><p>To make practical tech skills accessible to anyone willing to learn, and to help organisations use technology and data to do better work.</p></div>
<div class="card"><h3>Our approach</h3><p>Learn by doing. Our courses and projects are grounded in real tools, real data and real problems.</p></div>
<div class="card"><h3>Our founder</h3><p>NEXODE was founded by Jacob Isah, a software engineer and technical writer with five years of experience who has trained more than 100 learners.</p></div>
</div></div></section>${cta}`],
  "/courses": ["Courses & Services", `
<section class="page-head"><div class="wrap"><h1>Courses &amp; Services</h1><p>Learn a skill with NEXODE Academy, or bring NEXODE Labs in to build or train for your organisation.</p></div></section>
<section id="courses"><div class="wrap"><span class="tag">NEXODE Academy</span><h2>Courses</h2><p class="lead">Online and physical classes.</p>
<div class="grid">
<div class="card feature"><span class="tag">Open for enrolment</span><h3>AI for Work: 1-Day Intensive</h3><p>Prompting, documents, Excel with AI and one simple automation. Physical in Yaba, Lagos on 30 Jan 2027 (₦35,000), or online with recorded videos (₦10,000).</p><p style="margin-top:14px"><a class="btn" href="/courses/ai-for-work">Details &amp; enrol</a></p></div>
<div class="card"><h3>Data Analysis with Python</h3><p>Go from zero to analysing real datasets with Python and pandas, cleaning, exploring and visualising data.</p></div>
<div class="card"><h3>SQL for Data Analysts</h3><p>Query, join and summarise data with SQL through hands-on exercises on realistic datasets.</p></div>
<div class="card"><h3>Excel for Data Analysis</h3><p>Formulas, pivot tables and dashboards to turn spreadsheets into clear answers.</p></div>
</div>
<p style="margin-top:28px"><a class="btn" href="/contact">Ask about other courses</a><a class="btn ghost dark" href="https://jacobisah.selar.com" target="_blank" rel="noopener">Workbooks &amp; resources</a></p>
</div></section>
<section class="alt" id="services"><div class="wrap"><span class="tag">NEXODE Labs</span><h2>Services</h2><p class="lead">Technology and data work for businesses, schools and NGOs.</p>
<div class="grid">
<div class="card"><h3>Software development</h3><p>Web applications and management systems built around how your organisation works.</p></div>
<div class="card"><h3>Data solutions</h3><p>Data collection, cleaning, analysis, dashboards and reporting.</p></div>
<div class="card"><h3>Field data &amp; M&amp;E for NGOs</h3><p>Field data collection and monitoring &amp; evaluation systems for programmes.</p></div>
<div class="card"><h3>IT consulting</h3><p>Advice and hands-on help choosing, setting up and running the right technology.</p></div>
<div class="card"><h3>Corporate training</h3><p>Custom training programmes for your staff in data, AI and digital skills.</p></div>
</div></div></section>${cta}`],
  "/contact": ["Contact", `
<section class="page-head"><div class="wrap"><h1>Contact us</h1><p>Questions about a course, a project or training for your team? We'll get back to you.</p></div></section>
<section><div class="wrap"><div class="grid">
<div class="card"><h3>WhatsApp</h3><p>The fastest way to reach us. Ask about courses, prices or team training.</p><p style="margin-top:12px"><a class="btn wa" href="${WA_LINK}" target="_blank" rel="noopener">${WA_ICON}Chat on WhatsApp</a></p></div>
<div class="card"><h3>General enquiries</h3><p>Courses, partnerships, training and projects.</p><p style="margin-top:12px"><a class="btn" href="mailto:info@nexodeschools.com">info@nexodeschools.com</a></p></div>
<div class="card"><h3>Student support</h3><p>Help for enrolled learners and existing clients.</p><p style="margin-top:12px"><a class="btn" href="mailto:support@nexodeschools.com">support@nexodeschools.com</a></p></div>
<div class="card"><h3>Visit us</h3><p>NEXODE LTD<br>55, Capital Osogbo<br>Osogbo, Osun State, Nigeria</p></div>
</div></div></section>`],
};

PAGES["/privacy"] = ["Privacy policy", `
<section class="page-head"><div class="wrap"><h1>Privacy policy</h1><p>How NEXODE LTD collects, uses and protects your information. Last updated 6 December 2026.</p></div></section>
<section class="legal"><div class="wrap" style="max-width:780px">
<p>NEXODE LTD ("NEXODE", "we") is a company registered in Nigeria with the Corporate Affairs Commission, at 55, Capital Osogbo, Osogbo, Osun State. This policy explains what we collect when you use nexodeschools.com, enrol in a course, or message us on WhatsApp or social media.</p>
<h2>What we collect</h2>
<ul><li><strong>Enrolment details:</strong> your name, email address, phone number and course choice when you enrol.</li>
<li><strong>Payment information:</strong> payments are processed by Paystack. We receive confirmation of your payment and a reference, but never your full card or bank details.</li>
<li><strong>Messages:</strong> when you message us on WhatsApp, we receive your WhatsApp name, phone number and the messages you send, so we can reply. Our WhatsApp assistant answers common questions automatically and a member of our team may read and reply to your messages.</li>
<li><strong>Website usage:</strong> we use the Meta Pixel to understand how visitors use our site and to measure our adverts. It may use cookies and collect information such as pages viewed and actions taken.</li></ul>
<h2>How we use it</h2>
<ul><li>To answer your questions and deliver the courses you pay for.</li>
<li>To send you course information, reminders and the class group link.</li>
<li>To improve our website, courses and adverts.</li></ul>
<p>We do not sell your personal information.</p>
<h2>Who we share it with</h2>
<p>Only with services that help us run NEXODE: Paystack (payments), Meta/WhatsApp (messaging and advertising measurement) and Cloudflare (website hosting). Each processes data under its own privacy policy.</p>
<h2>How long we keep it</h2>
<p>We keep enrolment records for as long as needed for accounting and to support you as a learner. WhatsApp conversation records are kept for up to 24 months, then deleted.</p>
<h2>Your rights and data deletion</h2>
<p>You can ask us to see, correct or delete the information we hold about you, or to stop messaging you, at any time. Email <a href="mailto:support@nexodeschools.com">support@nexodeschools.com</a> or send "delete my data" on WhatsApp and we will act within 30 days. This policy is written with the Nigeria Data Protection Act 2023 in mind.</p>
<h2>Contact</h2>
<p>NEXODE LTD, 55, Capital Osogbo, Osogbo, Osun State, Nigeria · <a href="mailto:info@nexodeschools.com">info@nexodeschools.com</a></p>
</div></section>`];

PAGES["/terms"] = ["Terms of service", `
<section class="page-head"><div class="wrap"><h1>Terms of service</h1><p>The terms for using nexodeschools.com and enrolling in NEXODE courses. Last updated 10 December 2026.</p></div></section>
<section class="legal"><div class="wrap" style="max-width:780px">
<p>These terms apply when you use nexodeschools.com, message NEXODE on WhatsApp or social media, or enrol in a course run by NEXODE LTD, a company registered in Nigeria (55, Capital Osogbo, Osogbo, Osun State).</p>
<h2>Courses and enrolment</h2>
<p>Course details, dates, venues and prices are shown on each course page. Your place is confirmed once your payment is successful. Physical-class venue details are shared with enrolled learners after payment.</p>
<h2>Payments</h2>
<p>Payments are processed securely by Paystack. Prices are in Nigerian naira (₦) unless stated otherwise.</p>
<h2>Changes, cancellations and refunds</h2>
<p>If we need to change a class date or venue, we will tell enrolled learners as early as possible. If you need to cancel or change your enrolment, contact <a href="mailto:support@nexodeschools.com">support@nexodeschools.com</a> and we will review your request.</p>
<h2>Course materials</h2>
<p>Recordings, slides and other materials are for your personal learning. Please don't share or resell them.</p>
<h2>WhatsApp messages</h2>
<p>When you message us on WhatsApp, an automated assistant may answer common questions, and a member of our team may read and reply. You can ask to speak to a person at any time, or ask us to stop messaging you.</p>
<h2>Your information</h2>
<p>How we handle your information is explained in our <a href="/privacy">privacy policy</a>.</p>
<h2>Contact</h2>
<p><a href="mailto:info@nexodeschools.com">info@nexodeschools.com</a> · NEXODE LTD, Osogbo, Osun State, Nigeria</p>
</div></section>`];

PAGES["/data-deletion"] = ["Data deletion", `
<section class="page-head"><div class="wrap"><h1>Delete your data</h1><p>How to ask NEXODE to delete the information we hold about you.</p></div></section>
<section class="legal"><div class="wrap" style="max-width:780px">
<p>You can ask us to delete your personal information, including your WhatsApp conversation history and enrolment contact details, at any time.</p>
<h2>How to request deletion</h2>
<ul><li><strong>On WhatsApp:</strong> send "delete my data" to +234 705 502 6427 from the number you used with us.</li>
<li><strong>By email:</strong> write to <a href="mailto:support@nexodeschools.com">support@nexodeschools.com</a> with the phone number or email address you used.</li></ul>
<h2>What happens next</h2>
<p>We confirm your request and delete your information within 30 days. We may keep a minimal payment record where the law requires us to for accounting.</p>
<p>See our <a href="/privacy">privacy policy</a> for more on how we handle your information.</p>
</div></section>`];

const HTML = { "content-type": "text/html; charset=utf-8" };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.nexodeschools.com") {
      url.hostname = "nexodeschools.com";
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/ads.txt") return new Response("google.com, pub-5435709712560442, DIRECT, f08c47fec0942fa0\n", { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
    if (path === "/whatsapp/webhook") return handleWebhook(request, env, ctx);
    if (path === "/admin" || path.startsWith("/admin/")) return handleAdmin(request, env);

    if (path === "/courses/ai-for-work") {
      return new Response(aiForWorkPage(env.PAYSTACK_PUBLIC_KEY), { headers: { ...HTML, "cache-control": "no-cache" } });
    }
    if (path === "/thank-you") {
      return new Response(await thankYouPage(url, env), { headers: { ...HTML, "cache-control": "no-store" } });
    }
    const page = PAGES[path];
    if (!page) {
      return new Response(layout(path, "Page not found", `<section class="page-head"><div class="wrap"><h1>Page not found</h1><p>That page doesn't exist. <a href="/" style="color:#12b5a5">Go home</a>.</p></div></section>`), { status: 404, headers: HTML });
    }
    return new Response(layout(path, page[0], page[1]), { headers: { ...HTML, "cache-control": "public, max-age=300" } });
  },
};