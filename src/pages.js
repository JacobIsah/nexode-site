// Page builders. Each returns { title, description, body, jsonld?, head?, waText? }.
import { PROGRAMMES, PROGRAMME_ORDER, STATUS_LABEL, LEARNING_STEPS, SERVICES, PROCESS, PROJECTS, FAQ, KIDS } from "./content.js";
import { SITE, esc, naira, fmtDate, waLink } from "./lib.js";
import { head, pageHero, checks, closingCta, crumbs } from "./layout.js";
import { I, WA_ICON } from "./icons.js";
import { enrolBox, programmeOpen } from "./checkout.js";
import { labForm, contactForm, kidsForm, TURNSTILE_SCRIPT } from "./forms.js";
import { postCards } from "./resources.js";

const ORG_LD = {
  "@context": "https://schema.org", "@type": "Organization", name: "NEXODE", legalName: SITE.legalName, url: SITE.url,
  logo: `${SITE.url}/assets/icon-512.png`, email: SITE.email, slogan: SITE.tagline,
  sameAs: ["https://instagram.com/nexode_hq", "https://facebook.com/nexodehq", "https://www.tiktok.com/@nexodehq", "https://www.youtube.com/@NEXODEAcademy"],
  department: [{ "@type": "EducationalOrganization", name: "NEXODE Academy", url: `${SITE.url}/academy` }, { "@type": "Organization", name: "NEXODE Labs", url: `${SITE.url}/labs` }],
};
const crumbLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([h, t], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: SITE.url + h })) });

const SERVICE_ICON = { "business-websites": I.globe, "sales-pages": I.page, "web-apps": I.phone, "custom-software": I.layers, integrations: I.plug, support: I.wrench };
const CAT_ICON = { Data: I.chart, AI: I.spark, Programming: I.terminal };

const programmes = () => PROGRAMME_ORDER.map((s) => [s, PROGRAMMES[s]]);
const fromPrice = (p) => Math.min(...Object.values(p.plans).map((x) => x.amount));
const statusPill = (p, now) => {
  const open = programmeOpen(p, now);
  const s = p.status === "enrolling" && !open ? "closed" : p.status;
  const cls = { enrolling: "ok", upcoming: "warn", "in-progress": "muted", closed: "muted" }[s];
  return `<span class="pill ${cls}">${STATUS_LABEL[s]}</span>`;
};
const startLabel = (p) => (!p.startDate ? "Start any time" : p.duration === "1 day" ? fmtDate(p.startDate, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : `Starts ${fmtDate(p.startDate, { day: "numeric", month: "short", year: "numeric" })}`);

export function programmeCard(slug, p, now) {
  return `<a class="card card-link reveal" href="/academy/programmes/${slug}">
<div class="pill-row">${statusPill(p, now)}<span class="pill">${esc(p.category)}</span>${p.flagship ? '<span class="pill navy">Flagship</span>' : ""}</div>
<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
<ul class="meta"><li>${I.clock}${esc(p.duration)}</li><li>${I.monitor}${esc(p.format)}</li><li>${I.calendar}${esc(startLabel(p))}</li></ul>
<div class="spacer"></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid var(--line);padding-top:16px">
<span class="price" style="font-size:1.35rem">${Object.keys(p.plans).length > 1 ? '<small>from</small> ' : ""}${naira(fromPrice(p))}</span><span class="link-arrow" style="color:var(--blue-ink)">View programme ${I.arrow}</span></div></a>`;
}

function serviceCard(s) {
  return `<div class="card reveal"><div class="icon navy">${SERVICE_ICON[s.id]}</div><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p></div>`;
}

function projectCard(p, full = false) {
  return `<article class="project reveal" id="${p.id}">
<div class="top"><span class="kicker">${esc(p.type)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div>
<div class="body"><dl>
<div><dt>Client</dt><dd>${p.client ? esc(p.client) : "Confidential (NGO programme)"}</dd></div>
${full ? `<div><dt>Challenge</dt><dd>${esc(p.challenge)}</dd></div><div><dt>What we built</dt><dd>${esc(p.solution)}</dd></div><div><dt>Our role</dt><dd>${esc(p.role)}</dd></div>` : `<div><dt>What we built</dt><dd>${esc(p.solution)}</dd></div>`}
</dl><div class="tools">${p.tech.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
${p.link ? `<a class="link-arrow" href="${p.link}" target="_blank" rel="noopener">Visit ${esc(p.link.replace(/^https?:\/\//, ""))} ${I.external}</a>` : ""}</div></article>`;
}

// ---------- Home ----------
export function home({ now, posts }) {
  const [dal, ai, py] = ["data-analyst-launchpad", "ai-for-work", "python-foundations"].map((s) => PROGRAMMES[s]);
  const panel = `<div class="hero-panel" aria-label="Highlights">
<a class="card card-link" href="/academy/programmes/data-analyst-launchpad" style="padding:22px"><div class="pill-row" style="margin-bottom:10px"><span class="pill">Academy</span><span class="pill ok">${esc(startLabel(dal))}</span></div><h3 style="margin-bottom:4px">${esc(dal.title)}</h3><p style="margin:0;font-size:.95rem">${esc(dal.duration)} · With a tutor or self-paced · from ${naira(fromPrice(dal))}</p></a>
<a class="card card-link" href="/academy/programmes/ai-for-work" style="padding:22px"><div class="pill-row" style="margin-bottom:10px"><span class="pill">Academy</span><span class="pill ok">${esc(startLabel(ai))}</span></div><h3 style="margin-bottom:4px">${esc(ai.title)}</h3><p style="margin:0;font-size:.95rem">Yaba, Lagos or online · from ${naira(fromPrice(ai))}</p></a>
<a class="card card-link" href="/labs/projects#iems" style="padding:22px;background:var(--navy);border-color:var(--navy)"><div class="pill-row" style="margin-bottom:10px"><span class="pill navy" style="background:rgba(255,255,255,.12)">Labs · Recent work</span></div><h3 style="margin-bottom:4px;color:#fff">IEMS school management platform</h3><p style="margin:0;font-size:.95rem;color:#C8D4EA">Admissions, attendance, results, fees and payroll</p></a>
</div>`;

  const body = `
<section class="hero"><div class="wrap hero-grid">
<div><span class="eyebrow">NEXODE Academy · NEXODE Labs</span>
<h1>${esc(SITE.tagline)}</h1>
<p class="lead">Practical technology training for people ready to grow, and websites, apps and software for organisations ready to move forward.</p>
<div class="btns"><a class="btn btn-primary" href="/academy">Explore NEXODE Academy</a><a class="btn btn-outline" href="/labs">Explore NEXODE Labs</a></div></div>
${panel}
</div></section>

<section><div class="wrap">
${head("One company, two divisions", "Learn with us, or build with us", "NEXODE Academy teaches practical tech skills. NEXODE Labs designs and builds digital products. Choose the one that fits what you need today.", true)}
<div class="grid g2">
<div class="division academy reveal"><span class="division-badge">${I.book} NEXODE Academy</span><h3>Learn practical tech skills</h3><p>Guided programmes in data, AI and programming, with hands-on projects and support from start to finish.</p>
${checks(["Beginner-friendly programmes with clear outcomes", "Live sessions, recorded lessons and real projects", "Online, with physical classes in Lagos"])}<a class="btn btn-primary" href="/academy">Explore Academy</a></div>
<div class="division labs reveal"><span class="division-badge">${I.code} NEXODE Labs</span><h3>Build digital solutions</h3><p>We turn ideas and business needs into websites, applications and software that people actually use.</p>
${checks(["Business websites and sales pages", "Web apps, custom software and integrations", "Built for schools, NGOs and businesses"])}<a class="btn btn-light" href="/labs">Explore Labs</a></div>
</div></div></section>

<section class="bg-soft"><div class="wrap">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">${head("NEXODE Academy", "Programmes open for enrolment", "Short, practical programmes that take you from beginner to building real things.")}<a class="link-arrow" href="/academy/programmes" style="margin-bottom:44px">All programmes ${I.arrow}</a></div>
<div class="grid g3">${programmes().map(([s, p]) => programmeCard(s, p, now)).join("")}</div>
</div></section>

<section><div class="wrap">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">${head("NEXODE Labs", "What we build", "Websites, apps and software for businesses, schools and NGOs, delivered by the same team that builds our own systems.")}<a class="link-arrow" href="/labs/services" style="margin-bottom:44px">All services ${I.arrow}</a></div>
<div class="grid g3">${SERVICES.map(serviceCard).join("")}</div>
<div class="btns" style="margin-top:32px"><a class="btn btn-navy" href="/labs/start-a-project">Start a project</a><a class="btn btn-outline" href="/labs/projects">See our work</a></div>
</div></section>

<section class="bg-soft"><div class="wrap">
${head("Selected work", "Real projects, real users", "A look at systems NEXODE Labs has designed and built.")}
<div class="grid g2">${PROJECTS.slice(0, 2).map((p) => projectCard(p)).join("")}</div>
<p style="margin-top:26px"><a class="link-arrow" href="/labs/projects">View all projects ${I.arrow}</a></p>
</div></section>

<section><div class="wrap">
${head("Why NEXODE", "Practical first, from day one", "", true)}
<div class="grid g4">
<div class="card reveal"><div class="icon">${I.target}</div><h3>Clear outcomes</h3><p>Every programme states what you'll be able to do by the end, and every project starts with an agreed scope.</p></div>
<div class="card reveal"><div class="icon">${I.pencil}</div><h3>Learn by doing</h3><p>Exercises and projects with realistic data and tasks, not just slides and theory.</p></div>
<div class="card reveal"><div class="icon">${I.briefcase}</div><h3>Work-ready skills</h3><p>You practise on the kind of data, documents and tasks people handle at work every day.</p></div>
<div class="card reveal"><div class="icon">${I.users}</div><h3>Support that's there</h3><p>Class groups, feedback on your work and a team you can reach on WhatsApp.</p></div>
</div></div></section>

${posts.length ? `<section class="bg-soft"><div class="wrap">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">${head("Resources", "Learn something today", "Free tutorials and guides from our blog.")}<a class="link-arrow" href="/resources" style="margin-bottom:44px">All resources ${I.arrow}</a></div>
<div class="grid g3">${postCards(posts, 3)}</div></div></section>` : ""}

<section><div class="wrap" style="max-width:960px"><div class="card" style="flex-direction:row;gap:28px;align-items:center;flex-wrap:wrap">
<img class="founder-photo" src="/assets/jacob.webp" width="300" height="420" alt="Jacob Isah, founder of NEXODE" loading="lazy" decoding="async">
<div style="flex:1;min-width:240px"><span class="eyebrow">Meet the founder</span><h2 style="margin:6px 0 8px">Jacob Isah</h2><p>Jacob is a software engineer and technical writer with five years of experience. He has trained more than 100 learners, online and in person, and leads NEXODE's direction across the Academy and Labs.</p><a class="link-arrow" href="/about">About NEXODE ${I.arrow}</a></div>
</div></div></section>

${closingCta()}`;
  return { title: null, description: SITE.description, body, jsonld: [ORG_LD, { "@context": "https://schema.org", "@type": "WebSite", name: "NEXODE", url: SITE.url }] };
}

// ---------- About ----------
export function about() {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/about", "About"]], eyebrow: "About NEXODE", title: "One company. Two ways to work with us.", lead: "NEXODE is a technology company that teaches practical tech skills and builds digital solutions. We run two divisions so each can do one job well." })}
<section><div class="wrap"><div class="grid g2" style="align-items:start;gap:48px">
<div><h2>Our story</h2><p>NEXODE LTD is a CAC-registered company in Nigeria, serving learners and clients in Nigeria and beyond. It grew from years of teaching people to code and analyse data, and from building real systems for schools, NGOs and businesses.</p><p>Teaching and building feed each other. What we learn building software goes into our programmes, and the people we train learn the way the work is actually done.</p></div>
<div class="grid" style="gap:16px">
<div class="card" style="background:var(--blue-50);border-color:var(--blue-100)"><span class="division-badge" style="color:var(--blue-ink)">${I.book} NEXODE Academy</span><p style="color:var(--text)">Education and technology training: practical programmes in data, AI and programming, online and in person.</p><a class="link-arrow" href="/academy">Explore Academy ${I.arrow}</a></div>
<div class="card" style="background:var(--navy);border-color:var(--navy)"><span class="division-badge" style="color:#8DC2FF">${I.code} NEXODE Labs</span><p style="color:#D5DEEF">Software development and digital solutions: websites, apps, custom software and integrations.</p><a class="link-arrow" style="color:#fff" href="/labs">Explore Labs ${I.arrow}</a></div>
</div></div></div></section>
<section class="bg-soft"><div class="wrap"><div class="grid g3">
<div class="card reveal"><div class="icon">${I.target}</div><h3>Mission</h3><p>To make practical tech skills accessible to anyone willing to learn, and to help organisations use technology to do better work.</p></div>
<div class="card reveal"><div class="icon">${I.spark}</div><h3>Vision</h3><p>A trusted place where people come to build real skills and organisations come to build real systems.</p></div>
<div class="card reveal"><div class="icon">${I.shield}</div><h3>How we work</h3><p>Learn by doing. Be clear about what we deliver. Never promise results we can't stand behind.</p></div>
</div></div></section>
<section><div class="wrap" style="max-width:860px">${head("Leadership", "Founder", "")}
<div class="card"><div class="instructor"><img class="founder-photo" src="/assets/jacob.webp" width="300" height="420" alt="Jacob Isah, founder of NEXODE" loading="lazy" decoding="async"><div><h3 style="margin-bottom:2px">Jacob Isah</h3><p style="margin-bottom:10px;color:var(--blue-ink);font-weight:600">Founder</p><p>Jacob is a software engineer and technical writer with five years of experience. He has trained more than 100 learners and leads NEXODE's direction across the Academy and Labs.</p></div></div></div>
</div></section>
<section class="bg-soft"><div class="wrap"><div class="grid g2" style="gap:44px;align-items:center">
<figure class="photo reveal"><img src="/assets/osca-volunteer.webp" width="960" height="639" alt="Volunteers checking in attendees at an event registration desk" loading="lazy" decoding="async"><figcaption>Jacob (second from left) volunteering on the registration desk at an Open Source Community Africa (OSCA) event. Photo: IjeWorks.</figcaption></figure>
<div>${head("Community", "Part of the open source community", "Jacob organises a local chapter of Open Source Community Africa (OSCA) and volunteers at OSCA events. Being part of the wider tech community keeps our teaching close to how people actually learn and work in tech.")}</div>
</div></div></section>
${closingCta()}`;
  return { title: "About", description: "NEXODE is a Nigerian technology company with two divisions: NEXODE Academy for practical tech training and NEXODE Labs for websites, apps and software.", body, jsonld: [ORG_LD, crumbLd([["/", "Home"], ["/about", "About"]])] };
}

// ---------- Academy ----------
export function academy({ now }) {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/academy", "Academy"]], eyebrow: "NEXODE Academy", title: "Practical tech skills, taught the way the work is done", lead: "Guided programmes in data, AI and programming for beginners, graduates, career switchers and working professionals.", actions: `<a class="btn btn-primary" href="/academy/programmes">View programmes</a><a class="btn btn-outline" href="/academy/how-learning-works">How learning works</a>` })}
<section><div class="wrap">${head("Who it's for", "Built for people starting or moving forward", "")}
<div class="grid g4">
<div class="card reveal"><div class="icon">${I.users}</div><h3>Beginners</h3><p>Start from zero with clear, step-by-step lessons.</p></div>
<div class="card reveal"><div class="icon">${I.target}</div><h3>Graduates and job seekers</h3><p>Build skills and projects that employers look for.</p></div>
<div class="card reveal"><div class="icon">${I.briefcase}</div><h3>Working professionals</h3><p>Use data and AI to do your current job better and faster.</p></div>
<div class="card reveal"><div class="icon">${I.layers}</div><h3>Teams</h3><p>Training for your staff, built around your organisation's work.</p></div>
</div></div></section>
<section class="bg-soft"><div class="wrap">${head("Programmes", "Open for enrolment", "")}
<div class="grid g3">${programmes().map(([s, p]) => programmeCard(s, p, now)).join("")}</div></div></section>
<section><div class="wrap"><div class="grid g2" style="gap:48px;align-items:center">
<div>${head("Our approach", "Practical, guided and project-based", "Every programme combines short lessons, practice and projects, with feedback and support throughout.")}
<a class="btn btn-outline" href="/academy/how-learning-works">See how learning works</a></div>
<div class="grid g2" style="gap:14px">${LEARNING_STEPS.slice(0, 4).map(([t, d]) => `<div class="card" style="padding:20px"><h3 style="font-size:1.02rem">${t}</h3><p style="font-size:.92rem">${d}</p></div>`).join("")}</div>
</div></div></section>
<section class="section-sm"><div class="wrap"><div class="card" style="flex-direction:row;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;background:var(--blue-50);border-color:var(--blue-100)"><div><span class="pill" style="margin-bottom:8px">New · Ages 6 to 17</span><h3 style="margin-bottom:4px">NEXODE Kids: live coding classes for children and teens</h3><p style="margin:0;color:var(--text)">Games, websites and apps, in small groups or 1-on-1, timed around school. Free trial class.</p></div><a class="btn btn-primary" href="/academy/kids">Explore NEXODE Kids</a></div></div></section>
<section><div class="wrap"><div class="grid g2" style="gap:44px;align-items:center">
<figure class="photo reveal"><img src="/assets/ibeju-lekki-class.webp" width="960" height="540" alt="Jacob Isah standing with a group of programme participants in a training room" loading="lazy" decoding="async"><figcaption>Jacob Isah (centre) with participants of the Ibeju-Lekki Career Accelerator Programme in Lagos, where he facilitated training sessions in 2026.</figcaption></figure>
<div>${head("In the classroom", "Hands-on training for groups", "Our founder, Jacob Isah, has facilitated in-person tech training for groups, including sessions on the Ibeju-Lekki Career Accelerator Programme in Lagos. We bring the same hands-on approach to our classes and to training for teams.")}
<a class="btn btn-outline" href="/contact?topic=team">Ask about team training</a></div>
</div></div></section>
<section class="section-sm"><div class="wrap"><div class="cta-band" style="grid-template-columns:1.4fr 1fr;align-items:center">
<div><span class="eyebrow" style="color:#8DC2FF">For organisations</span><h2>Training for your team</h2><p>We run practical, branded training for companies, schools, NGOs and government agencies, in data, AI and digital skills.</p></div>
<div class="btns"><a class="btn btn-light" href="/contact?topic=team">Request a proposal</a></div></div></div></section>`;
  return { title: "NEXODE Academy: practical tech training", description: "NEXODE Academy offers practical programmes in data analysis, AI and Python, with live sessions, recorded lessons and real projects.", body, jsonld: [crumbLd([["/", "Home"], ["/academy", "Academy"]])] };
}

export function programmesPage({ now }) {
  const list = programmes();
  const body = `${pageHero({ crumb: [["/", "Home"], ["/academy", "Academy"], ["/academy/programmes", "Programmes"]], eyebrow: "NEXODE Academy", title: "Programmes", lead: "Choose a programme to see the full curriculum, schedule, fees and how to enrol." })}
<section><div class="wrap"><div class="grid g3">${list.map(([s, p]) => programmeCard(s, p, now)).join("")}</div>
<div class="card" style="margin-top:32px;flex-direction:row;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap"><div><h3 style="margin-bottom:4px">Not sure which programme fits?</h3><p style="margin:0">Tell us your goal and we'll point you to the right one.</p></div><a class="btn btn-wa" href="${waLink("Hi NEXODE, which programme is right for me?")}" target="_blank" rel="noopener">${WA_ICON} Ask on WhatsApp</a></div>
</div></section>`;
  const ld = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.map(([s, p], i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/academy/programmes/${s}`, name: p.title })) };
  return { title: "Programmes", description: "NEXODE Academy programmes: Data Analyst Launchpad, AI for Work and Python Programming Foundations. Fees, dates and enrolment.", body, jsonld: [ld, crumbLd([["/", "Home"], ["/academy", "Academy"], ["/academy/programmes", "Programmes"]])] };
}

export function programmePage(slug, { now, pk }) {
  const p = PROGRAMMES[slug];
  if (!p) return null;
  const open = programmeOpen(p, now);
  const path = `/academy/programmes/${slug}`;
  const facts = [["Duration", p.duration], ["Format", p.format.replace(" + ", " + ")], [p.duration === "1 day" ? "Date" : "Starts", p.startDate ? fmtDate(p.startDate) : "Any time"], ["Level", p.level]];
  const body = `${pageHero({ navy: true, crumb: [["/", "Home"], ["/academy", "Academy"], ["/academy/programmes", "Programmes"], [path, p.short || p.title]], eyebrow: `NEXODE Academy · ${esc(p.category)}`, title: esc(p.title), lead: esc(p.outcome),
    actions: `${open ? '<a class="btn btn-light" href="#enrol">Enrol now</a>' : ""}<a class="btn btn-ghost-light" href="#curriculum">See the curriculum</a>`,
    extra: `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` })}
<section><div class="wrap detail-grid">
<div>
<div class="block"><h2>Who it's for</h2>${checks(p.forWho.map(esc))}<p style="margin-top:16px"><strong>Requirements:</strong> ${esc(p.prerequisites)}</p></div>
<div class="block"><h2>Skills and tools</h2><div class="tools">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
<div class="block" id="curriculum"><h2>Curriculum</h2><div class="modules">${p.curriculum.map((m) => `<div class="module"><h4>${esc(m.title)}</h4><ul>${m.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${m.live ? `<p class="note" style="margin:10px 0 0"><strong>Live sessions (with a tutor):</strong> ${esc(m.live)}</p>` : ""}${m.deliverable ? `<p class="note" style="margin:6px 0 0"><strong>Hand in:</strong> ${esc(m.deliverable)}</p>` : ""}</div>`).join("")}</div></div>
<div class="block"><h2>Projects and feedback</h2><p>${esc(p.projects)}</p></div>
<div class="block"><h2>How you'll learn</h2>${p.plans.tutor ? `<div class="grid g2" style="gap:14px;margin-bottom:16px"><div class="card" style="padding:20px;background:var(--blue-50);border-color:var(--blue-100)"><h3 style="font-size:1.02rem">With a tutor · ${naira(p.plans.tutor.amount)}</h3><p style="font-size:.94rem;color:var(--text)">Live sessions with your tutor at times you agree together, answers to your questions, feedback on your work and a certificate when you complete the final project.</p></div><div class="card" style="padding:20px"><h3 style="font-size:1.02rem">Self-paced · ${naira(p.plans.selfpaced.amount)}</h3><p style="font-size:.94rem">Pre-recorded lessons and exercises you work through on your own schedule, with a certificate when you finish the final project.</p></div></div>` : `<p><strong>Format:</strong> ${esc(p.format)}.</p>`}${p.commitment ? `<p><strong>Weekly commitment:</strong> ${esc(p.commitment)}.</p>` : ""}<p>Everyone joins the class WhatsApp group for updates and support.</p><a class="link-arrow" href="/academy/how-learning-works">How learning works at NEXODE ${I.arrow}</a></div>
<div class="block"><h2>${p.plans.tutor ? "Your tutor" : "Who teaches"}</h2><div class="instructor"><div class="avatar" aria-hidden="true">${I.users}</div><div><h3 style="margin-bottom:2px">NEXODE tutors</h3><p>${p.plans.tutor ? "On the tutor option you're paired with a NEXODE tutor who runs your live sessions, answers your questions and reviews your exercises and final project." : "The class is led by a NEXODE tutor, with time for your questions and help with your own work tasks."}</p></div></div></div>
<div class="block"><h2>Fees and policies</h2>
<ul class="checks">${Object.values(p.plans).map((pl) => `<li>${I.check}<span><strong>${esc(pl.label)}:</strong> ${naira(pl.amount)}</span></li>`).join("")}
<li>${I.check}<span>Pay once, securely with Paystack (card, bank transfer or USSD).</span></li>
<li>${I.check}<span>Full refund if you cancel before your first tutor session or lesson access. No refunds after that. <a href="/refund-policy">Refund policy</a></span></li></ul></div>
${p.tutorials ? `<div class="block"><h2>Free tutorials to get you started</h2><p>Practical guides from our blog that cover topics in this programme.</p><ul style="padding-left:20px;display:grid;gap:8px">${p.tutorials.map((t) => `<li><a href="${esc(t.url)}">${esc(t.title)}</a></li>`).join("")}</ul></div>` : ""}
<div class="block faq"><h2>Questions</h2>${p.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div>
<aside class="sticky" aria-label="Enrol">${enrolBox(slug, p, pk, now)}</aside>
</div></section>`;

  const offers = Object.entries(p.plans).map(([, pl]) => ({ "@type": "Offer", price: pl.amount, priceCurrency: "NGN", category: "Paid", availability: open ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: SITE.url + path }));
  const ld = {
    "@context": "https://schema.org", "@type": "Course", name: p.title, description: p.outcome, url: SITE.url + path,
    provider: { "@type": "Organization", name: "NEXODE Academy", sameAs: SITE.url }, offers,
    hasCourseInstance: { "@type": "CourseInstance", courseMode: p.format.toLowerCase().includes("physical") ? "Blended" : "Online", ...(p.startDate ? { startDate: p.startDate.slice(0, 10) } : {}), courseWorkload: p.duration === "1 day" ? "P1D" : "P3W" },
    educationalLevel: p.level, teaches: p.tools,
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return {
    title: p.title, description: `${p.summary} ${p.duration}, ${p.format.toLowerCase()}. From ${naira(fromPrice(p))}.`,
    body, jsonld: [ld, faqLd, crumbLd([["/", "Home"], ["/academy", "Academy"], ["/academy/programmes", "Programmes"], [path, p.title]])],
    waText: `Hi NEXODE, I'd like to know more about ${p.title}`, cache: "no-cache",
  };
}

// ---------- NEXODE Kids ----------
export function kids(env, state = {}, { sent, now } = {}) {
  const path = "/academy/kids";
  const start = fmtDate(KIDS.termStart, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const trackIcon = { "young-creators": I.spark, "junior-builders": I.code, "teen-developers": I.terminal };
  const priceCard = (title, rows, navy) => `<div class="card${navy ? " kid-navy" : ""}"${navy ? ' style="background:var(--navy);border-color:var(--navy)"' : ""}>
<h3${navy ? ' style="color:#fff"' : ""}>${title}</h3><ul class="kid-prices">${rows.map(([what, price, extra]) => `<li><span${navy ? ' style="color:#D5DEEF"' : ""}>${esc(what)}</span><b${navy ? ' style="color:#fff"' : ""}>${esc(price)}</b>${extra ? `<small${navy ? ' style="color:#AFC0DE"' : ""}>${esc(extra)}</small>` : ""}</li>`).join("")}</ul></div>`;
  const trial = sent
    ? `<div class="alert ok" role="status"><strong>Thank you, your trial request has been sent.</strong><br>We'll message you on WhatsApp within one working day to arrange your child's free trial class.</div>`
    : kidsForm(env, state, now);
  const body = `${pageHero({ crumb: [["/", "Home"], ["/academy", "Academy"], [path, "NEXODE Kids"]], eyebrow: "NEXODE Kids · Ages 6 to 17", title: "Live coding classes for kids, online with a real tutor",
    lead: `Children and teens build games, websites and apps they design themselves, in small groups or 1-on-1, timed around school. First term starts ${start}.`,
    actions: `<a class="btn btn-primary" href="#trial">Book a free trial class</a><a class="btn btn-outline" href="#prices">See prices</a>` })}
<section><div class="wrap">${head("Choose by age", "Three tracks that grow with your child", "Each track has four levels. Every level is one 12-week term and ends with a project your child presents.", true)}
<div class="grid g3">${KIDS.tracks.map((t) => `<a class="card card-link reveal" href="#${t.id}"><div class="icon">${trackIcon[t.id]}</div><span class="pill" style="align-self:flex-start;margin-bottom:10px">Ages ${esc(t.ages)}</span><h3>${esc(t.name)}</h3><p>${esc(t.intro)}</p><div class="spacer"></div><span class="link-arrow" style="color:var(--blue-ink)">See the levels ${I.arrow}</span></a>`).join("")}</div></div></section>
${KIDS.tracks.map((t, i) => `<section id="${t.id}"${i % 2 === 0 ? ' class="bg-soft"' : ""}><div class="wrap">
${head(`Ages ${esc(t.ages)} · ${esc(t.classLength)} classes`, esc(t.name), esc(t.intro))}
<div class="grid g4">${t.levels.map(([name, learn, build], j) => `<div class="card reveal"><span class="pill${j === 0 ? " ok" : ""}" style="align-self:flex-start;margin-bottom:10px">Level ${j + 1}</span><h3>${esc(name)}</h3><p>${esc(learn)}</p><p class="note" style="margin:auto 0 0"><strong>Builds:</strong> ${esc(build)}</p></div>`).join("")}</div>
<div class="tools" style="margin-top:22px">${t.tools.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
</div></section>`).join("")}
<section class="bg-navy"><div class="wrap">${head("How it works", "From free trial to showcase", "", true)}
<ol class="steps" style="grid-template-columns:repeat(5,1fr);padding:0">
<li><b>Book a free trial</b><span>A 30-minute class with the tutor who will teach your child.</span></li>
<li><b>Find the right level</b><span>The trial shows where your child should start, so nobody repeats what they know.</span></li>
<li><b>Pay after the trial</b><span>Only if you're happy. We send a secure Paystack link.</span></li>
<li><b>Weekly classes</b><span>Live classes, a progress note after each one, and a report every month.</span></li>
<li><b>Showcase</b><span>Your child presents their project to family and earns the level badge and certificate.</span></li>
</ol></div></section>
<section><div class="wrap">${head("Our promises to parents", "What you can expect from us", "", true)}
<div class="grid g3">${KIDS.promises.map(([t, d]) => `<div class="card reveal"><div class="icon">${I.shield}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>
<section class="bg-soft"><div class="wrap"><div class="grid g2" style="gap:40px;align-items:start">
<div>${head("Terms and class times", "Timed around school", "")}
${checks([`<strong>First term:</strong> starts ${esc(start)}, 12 weeks`, "<strong>Easter camp:</strong> 19 to 30 April 2027, during the school holiday", "<strong>Next term:</strong> from the week of 10 May 2027", "<strong>Summer camp:</strong> August 2027"])}</div>
<div>${head("Lagos time (WAT)", "When classes run", "")}
${checks(["<strong>Weekdays:</strong> 4pm to 7pm, after school", "<strong>Saturdays:</strong> 9am to 5pm", "<strong>UK families:</strong> weekday or weekend classes (Lagos is 1 hour ahead in winter, the same in summer)", "<strong>US and Canada:</strong> weekend classes (10am in New York is 4pm in Lagos)"])}</div>
</div></div></section>
<section id="prices"><div class="wrap">${head("Prices", "Simple prices, no surprises", "Pay monthly or per term. 10% off for each additional child. The free trial class costs nothing.", true)}
<div class="grid g2" style="gap:20px">${priceCard("Families in Nigeria", KIDS.prices.nigeria)}${priceCard("Families abroad", KIDS.prices.abroad, true)}</div>
<p class="note" style="text-align:center;margin-top:18px">Holiday camps: 2 weeks, Monday to Friday, 90 minutes a day, building one complete project.</p></div></section>
<section class="bg-soft" id="trial"><div class="wrap detail-grid"><div><h2>Book a free trial class</h2><p>Tell us about your child and we'll arrange a 30-minute trial with their tutor.</p>${trial}</div>
<aside><div class="card"><h3>Prefer to chat?</h3><p>Ask us anything about NEXODE Kids on WhatsApp.</p><a class="btn btn-wa btn-sm" href="${waLink("Hi NEXODE, I'd like to know more about NEXODE Kids coding classes")}" target="_blank" rel="noopener">${WA_ICON} Chat on WhatsApp</a></div></aside></div></section>
<section><div class="wrap faq" style="max-width:860px">${head("Questions", "Parents often ask", "", true)}
${KIDS.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
</div></section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: KIDS.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const courseLd = KIDS.tracks.map((t) => ({ "@context": "https://schema.org", "@type": "Course", name: `NEXODE Kids: ${t.name} (ages ${t.ages})`, description: t.intro, provider: { "@type": "Organization", name: "NEXODE Academy", sameAs: SITE.url }, url: `${SITE.url}${path}#${t.id}`, teaches: t.tools }));
  return {
    title: "NEXODE Kids: live coding classes for kids aged 6 to 17",
    description: "Live online coding classes for children and teens aged 6 to 17, in small groups or 1-on-1. Scratch, Python, web development and AI, timed around school. Free trial class.",
    body, jsonld: [...courseLd, faqLd, crumbLd([["/", "Home"], ["/academy", "Academy"], [path, "NEXODE Kids"]])],
    waText: "Hi NEXODE, I'd like to know more about NEXODE Kids coding classes",
    head: (sent ? "<script>if(window.fbq)fbq('track','Lead');</script>" : "") + (env.TURNSTILE_SITE_KEY && !sent ? TURNSTILE_SCRIPT : ""), cache: "no-store", noindex: !!sent,
  };
}

export function howLearningWorks() {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/academy", "Academy"], ["/academy/how-learning-works", "How learning works"]], eyebrow: "NEXODE Academy", title: "How learning works", lead: "Short lessons, practice, projects and feedback, with support from enrolment to your final project." })}
<section><div class="wrap"><div class="grid g3">
${LEARNING_STEPS.map(([t, d], i) => `<div class="card reveal"><div class="icon">${[I.play, I.live, I.pencil, I.briefcase, I.target, I.chat][i]}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}
</div></div></section>
<section class="section-sm"><div class="wrap"><div class="grid g2" style="gap:44px;align-items:center">
<figure class="photo reveal"><img src="/assets/live-class.webp" width="920" height="545" alt="Screenshot of a live online class with four participants" loading="lazy" decoding="async"><figcaption>A live online class session. Learners' names are blurred for privacy.</figcaption></figure>
<div><h2>What a live session looks like</h2><p>Live sessions happen on a video call, so you can join from anywhere with a laptop and an internet connection. Bring your questions: your tutor works through examples with you and helps when you get stuck.</p></div>
</div></div></section>
<section class="bg-soft"><div class="wrap">${head("From enrolment to your first lesson", "What happens after you enrol", "")}
<ol class="steps" style="grid-template-columns:repeat(4,1fr);padding:0">
<li><b>Choose a programme</b><span>Review the outcomes, curriculum, schedule, fees and refund policy.</span></li>
<li><b>Pay securely</b><span>Pay with Paystack by card, bank transfer or USSD. Paystack emails your receipt.</span></li>
<li><b>Get confirmed</b><span>We verify your payment and show your confirmation with next steps.</span></li>
<li><b>Join your class</b><span>Join the class WhatsApp group for joining details, lesson links and announcements.</span></li>
</ol></div></section>
<section><div class="wrap"><div class="grid g2" style="gap:40px">
<div><h2>What you'll need</h2>${checks(["A laptop for programmes with coding, data or live sessions", "A stable internet connection for live sessions", "Time each week to practise between sessions", "WhatsApp, for class updates and support"])}</div>
<div><h2>Getting help</h2><p>Ask questions in your class group, during live sessions, or message us on WhatsApp. For payment or enrolment problems, email <a href="mailto:${SITE.email}">${SITE.email}</a> with your payment reference.</p><a class="btn btn-primary" href="/academy/programmes">View programmes</a></div>
</div></div></section>`;
  return { title: "How learning works", description: "How NEXODE Academy programmes work: pre-recorded lessons, live sessions, guided practice, projects, feedback and class support.", body, jsonld: [crumbLd([["/", "Home"], ["/academy", "Academy"], ["/academy/how-learning-works", "How learning works"]])] };
}

// ---------- Labs ----------
export function labs() {
  const body = `${pageHero({ navy: true, crumb: [["/", "Home"], ["/labs", "Labs"]], eyebrow: "NEXODE Labs", title: "We build websites, apps and software that work", lead: "From a sales page for your next launch to a full management system, NEXODE Labs turns your idea or business need into a working digital product.", actions: `<a class="btn btn-light" href="/labs/start-a-project">Start a project</a><a class="btn btn-ghost-light" href="/labs/projects">See our work</a>` })}
<section><div class="wrap">${head("Who we work with", "For organisations ready to move forward", "")}
<div class="grid g4">
<div class="card reveal"><div class="icon navy">${I.briefcase}</div><h3>Businesses</h3><p>Websites, sales pages and tools that bring in and serve customers.</p></div>
<div class="card reveal"><div class="icon navy">${I.book}</div><h3>Schools</h3><p>Systems for admissions, results, fees and day-to-day administration.</p></div>
<div class="card reveal"><div class="icon navy">${I.globe}</div><h3>NGOs and programmes</h3><p>Field data collection, monitoring and reporting that works offline.</p></div>
<div class="card reveal"><div class="icon navy">${I.spark}</div><h3>Founders</h3><p>Turn an idea into a first version you can put in front of users.</p></div>
</div></div></section>
<section class="bg-soft"><div class="wrap">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">${head("Services", "What we build", "")}<a class="link-arrow" href="/labs/services" style="margin-bottom:44px">Service details ${I.arrow}</a></div>
<div class="grid g3">${SERVICES.map(serviceCard).join("")}</div></div></section>
<section class="bg-navy"><div class="wrap">${head("How we work", "A clear process, from first call to launch", "You always know what's happening, what's next and what it costs.")}
<ol class="steps" style="padding:0">${PROCESS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ol></div></section>
<section><div class="wrap">${head("Selected work", "Projects we've delivered", "")}
<div class="grid g3">${PROJECTS.map((p) => projectCard(p)).join("")}</div></div></section>
<section class="section-sm"><div class="wrap"><div class="cta-band" style="grid-template-columns:1.4fr 1fr;align-items:center">
<div><h2>Have a project in mind?</h2><p>Tell us what you need. We'll reply with questions or a proposal.</p></div>
<div class="btns"><a class="btn btn-light" href="/labs/start-a-project">Start a project</a></div></div></div></section>`;
  return { title: "NEXODE Labs: websites, apps and software", description: "NEXODE Labs builds business websites, sales pages, web apps, custom software and integrations for businesses, schools and NGOs.", body, jsonld: [crumbLd([["/", "Home"], ["/labs", "Labs"]])] };
}

export function services() {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/labs", "Labs"], ["/labs/services", "Services"]], eyebrow: "NEXODE Labs", title: "Services", lead: "What we build, the problems it solves and what you get.", actions: `<a class="btn btn-navy" href="/labs/start-a-project">Start a project</a>` })}
<section><div class="wrap" style="display:grid;gap:22px">
${SERVICES.map((s) => `<article class="card reveal" id="${s.id}" style="display:grid;grid-template-columns:auto 1fr 1fr;gap:28px;align-items:start">
<div class="icon navy" style="margin:0">${SERVICE_ICON[s.id]}</div>
<div><h2 style="font-size:1.45rem">${esc(s.title)}</h2><p>${esc(s.short)}</p><p><strong style="color:var(--ink)">The problem:</strong> ${esc(s.problem)}</p></div>
<div><h3 style="font-size:1rem">What you get</h3>${checks(s.deliverables.map(esc))}<p style="margin-top:14px"><a class="link-arrow" href="/labs/start-a-project?type=${encodeURIComponent(s.title)}">Enquire about this ${I.arrow}</a></p></div>
</article>`).join("")}
</div></section>
<section class="bg-navy"><div class="wrap">${head("Process", "How every project runs", "")}
<ol class="steps" style="padding:0">${PROCESS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ol></div></section>`;
  return { title: "Services", description: "NEXODE Labs services: business websites, sales and landing pages, web and app development, custom software, integrations, maintenance and support.", body, jsonld: [crumbLd([["/", "Home"], ["/labs", "Labs"], ["/labs/services", "Services"]]), ...SERVICES.map((s) => ({ "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.short, provider: { "@type": "Organization", name: "NEXODE Labs" }, areaServed: "NG" }))] };
}

export function projects() {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/labs", "Labs"], ["/labs/projects", "Projects"]], eyebrow: "NEXODE Labs", title: "Projects", lead: "Selected work. Client names appear only with permission; confidential clients are described without naming them." })}
<section><div class="wrap"><div class="grid g2" style="align-items:start">${PROJECTS.map((p) => projectCard(p, true)).join("")}</div></div></section>
<section class="section-sm"><div class="wrap"><div class="cta-band" style="grid-template-columns:1.4fr 1fr;align-items:center">
<div><h2>Want something like this?</h2><p>Tell us about your project and we'll get back to you.</p></div>
<div class="btns"><a class="btn btn-light" href="/labs/start-a-project">Start a project</a></div></div></div></section>`;
  return { title: "Projects and case studies", description: "Selected NEXODE Labs projects, including the IEMS school management platform and an offline-first NGO field data platform.", body, jsonld: [crumbLd([["/", "Home"], ["/labs", "Labs"], ["/labs/projects", "Projects"]])] };
}

export function startProject(env, state = {}, { sent, now } = {}) {
  const side = `<aside><div class="card" style="background:var(--soft)"><h3>What happens next</h3>
<ol style="padding-left:1.2em;color:var(--text);display:grid;gap:8px;margin-bottom:18px"><li>We read your brief.</li><li>We reply by email with questions or a short call.</li><li>We send a proposal with scope, timeline and cost.</li><li>Work starts once you approve.</li></ol>
<p>Prefer to chat?</p><a class="btn btn-wa btn-sm" href="${waLink("Hi NEXODE Labs, I'd like to discuss a project")}" target="_blank" rel="noopener">${WA_ICON} WhatsApp us</a>
<p style="margin-top:16px">Or email <a href="mailto:${SITE.email}">${SITE.email}</a></p></div></aside>`;
  const main = sent
    ? `<div class="alert ok" role="status"><strong>Thank you, your enquiry has been sent.</strong><br>We'll read your brief and reply by email with questions or next steps.</div><p style="margin-top:20px"><a class="link-arrow" href="/labs/projects">Browse our projects ${I.arrow}</a></p>`
    : labForm(env, state, now);
  const body = `${pageHero({ crumb: [["/", "Home"], ["/labs", "Labs"], ["/labs/start-a-project", "Start a project"]], eyebrow: "NEXODE Labs", title: "Start a project", lead: "Tell us what you need. The more we know, the better our first reply will be." })}
<section><div class="wrap detail-grid"><div>${main}</div>${side}</div></section>`;
  return { title: "Start a project", description: "Tell NEXODE Labs about your website, app or software project and we'll reply with questions or a proposal.", body,
    head: (sent ? "<script>if(window.fbq)fbq('track','Lead',{content_name:'Labs enquiry'});</script>" : "") + (env.TURNSTILE_SITE_KEY && !sent ? TURNSTILE_SCRIPT : ""),
    waText: "Hi NEXODE Labs, I'd like to discuss a project", cache: "no-store", noindex: !!sent };
}

// ---------- Shared ----------
export function resources({ posts }) {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/resources", "Resources"]], eyebrow: "Resources", title: "Learn something today", lead: "Free tutorials, guides and articles on programming, data and AI from the NEXODE blog.", actions: `<a class="btn btn-primary" href="${SITE.blog}" target="_blank" rel="noopener">Visit the blog ${I.external}</a>` })}
<section><div class="wrap">
${posts.length ? `${head("Latest from the blog", "Recent articles", "")}<div class="grid g3">${postCards(posts, 6)}</div>` : `<div class="card"><h3>Read our latest articles</h3><p>Tutorials and guides are published on the NEXODE blog.</p><a class="btn btn-primary btn-sm" href="${SITE.blog}" target="_blank" rel="noopener">Open the blog</a></div>`}
</div></section>
<section class="bg-soft"><div class="wrap"><div class="grid g2">
<div class="card"><div class="icon">${I.book}</div><h3>Workbooks and practice exercises</h3><p>Practice workbooks for Python, SQL and data analysis.</p><a class="link-arrow" href="https://jacobisah.selar.com" target="_blank" rel="noopener">Browse workbooks ${I.external}</a></div>
<div class="card"><div class="icon">${I.target}</div><h3>Ready for structured learning?</h3><p>Programmes with live sessions, projects and feedback.</p><a class="link-arrow" href="/academy/programmes">View programmes ${I.arrow}</a></div>
</div></div></section>`;
  return { title: "Resources", description: "Free tutorials, guides and articles on programming, data analysis and AI from NEXODE.", body, jsonld: [crumbLd([["/", "Home"], ["/resources", "Resources"]])] };
}

export function contact(env, state = {}, { sent, now, topic } = {}) {
  if (topic === "team" && !state.values) state = { values: { topic: "Training for my team" }, errors: {} };
  const main = sent
    ? `<div class="alert ok" role="status"><strong>Thank you, your message has been sent.</strong><br>We'll reply by email.</div>`
    : contactForm(env, state, now);
  const body = `${pageHero({ crumb: [["/", "Home"], ["/contact", "Contact"]], eyebrow: "Contact", title: "Get in touch", lead: "Questions about a programme, a project or training for your team? We're here to help." })}
<section><div class="wrap"><div class="grid g3">
<div class="card"><div class="icon">${I.chat}</div><h3>WhatsApp</h3><p>The fastest way to reach us about programmes, fees and enrolment.</p><div class="spacer"></div><a class="btn btn-wa btn-sm" href="${waLink()}" target="_blank" rel="noopener">${WA_ICON} Chat on WhatsApp</a></div>
<div class="card"><div class="icon">${I.mail}</div><h3>Email</h3><p>General, Academy and payment enquiries. Include your payment reference if it's about a payment.</p><div class="spacer"></div><a class="btn btn-primary btn-sm" href="mailto:${SITE.email}">${SITE.email}</a></div>
<div class="card"><div class="icon navy">${I.code}</div><h3>Labs projects</h3><p>Need a website, app or software? Send a project brief.</p><div class="spacer"></div><a class="btn btn-navy btn-sm" href="/labs/start-a-project">Start a project</a></div>
</div></div></section>
<section class="bg-soft"><div class="wrap detail-grid"><div><h2>Send us a message</h2>${main}</div>
<aside><div class="card"><h3>Follow NEXODE</h3><ul class="checks"><li>${I.check}<a href="https://instagram.com/nexode_hq" target="_blank" rel="noopener">Instagram: @nexode_hq</a></li><li>${I.check}<a href="https://facebook.com/nexodehq" target="_blank" rel="noopener">Facebook: nexodehq</a></li><li>${I.check}<a href="https://www.tiktok.com/@nexodehq" target="_blank" rel="noopener">TikTok: @nexodehq</a></li><li>${I.check}<a href="https://www.youtube.com/@NEXODEAcademy" target="_blank" rel="noopener">YouTube: @NEXODEAcademy (live classes every Thursday from 7 January, 8pm WAT)</a></li></ul>
<p style="margin-top:16px">Common questions are answered in our <a href="/faq">FAQ</a>.</p></div></aside></div></section>`;
  return { title: "Contact", description: "Contact NEXODE about Academy programmes, NEXODE Labs projects or training for your team.", body,
    head: (sent ? "<script>if(window.fbq)fbq('track','Contact');</script>" : "") + (env.TURNSTILE_SITE_KEY && !sent ? TURNSTILE_SCRIPT : ""), cache: "no-store", noindex: !!sent };
}

export function faq() {
  const body = `${pageHero({ crumb: [["/", "Home"], ["/faq", "FAQ"]], eyebrow: "Help", title: "Frequently asked questions", lead: "Answers about programmes, payments, access and NEXODE Labs." })}
<section><div class="wrap faq" style="max-width:860px">
${FAQ.map((g) => `<h3>${esc(g.group)}</h3>${g.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}`).join("")}
<div class="card" style="margin-top:36px"><h3>Still have a question?</h3><p>Message us on WhatsApp or email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p><div class="btns"><a class="btn btn-wa btn-sm" href="${waLink()}" target="_blank" rel="noopener">${WA_ICON} WhatsApp</a><a class="btn btn-outline btn-sm" href="/contact">Contact page</a></div></div>
</div></section>`;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.flatMap((g) => g.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))) };
  return { title: "FAQ", description: "Answers to common questions about NEXODE Academy programmes, payments, refunds, access after enrolment and NEXODE Labs.", body, jsonld: [ld] };
}

// ---------- Legal ----------
const legal = (path, title, updated, intro, html) =>
  `${pageHero({ crumb: [["/", "Home"], [path, title]], eyebrow: "Legal", title, lead: `${intro} Last updated ${updated}.` })}<section><div class="wrap prose">${html}</div></section>`;
const UPDATED = "16 December 2026";

export function privacy() {
  const body = legal("/privacy-policy", "Privacy policy", UPDATED, "How NEXODE LTD collects, uses and protects your information.", `
<p>NEXODE LTD ("NEXODE", "we") is a company registered in Nigeria with the Corporate Affairs Commission. This policy explains what we collect when you use nexodeschools.com, enrol in a programme, send us an enquiry, or message us on WhatsApp or social media.</p>
<h2>What we collect</h2>
<ul><li><strong>Enrolment details:</strong> your name, email address, phone number, the programme and option you chose, and your payment reference and status.</li>
<li><strong>Payment information:</strong> payments are processed by Paystack. We receive confirmation of your payment and a reference, never your full card or bank details.</li>
<li><strong>Enquiries:</strong> what you send through our contact and project forms, such as your name, email, organisation, phone number and project details.</li>
<li><strong>Messages:</strong> when you message us on WhatsApp, we receive your WhatsApp name, phone number and messages so we can reply. Our WhatsApp assistant answers common questions automatically and a member of our team may read and reply to your messages.</li>
<li><strong>Website usage:</strong> we use the Meta Pixel to understand how visitors use our site and to measure our adverts. It may use cookies and collect information such as pages viewed and actions taken. Our forms use Cloudflare Turnstile to block spam.</li></ul>
<h2>How we use it</h2>
<ul><li>To deliver the programmes you pay for and send you joining details and updates.</li><li>To answer your questions and respond to project enquiries.</li><li>To keep records for accounting, support and refunds.</li><li>To improve our website, programmes and adverts.</li></ul>
<p>We do not sell your personal information.</p>
<h2>Who we share it with</h2>
<p>Only with services that help us run NEXODE: Paystack (payments), Meta and WhatsApp (messaging and advertising measurement), Cloudflare (website hosting, data storage, email forwarding and spam protection) and Google (email). Each processes data under its own privacy policy.</p>
<h2>How long we keep it</h2>
<p>We keep enrolment and payment records for as long as needed for accounting and to support you as a learner. Enquiries and WhatsApp conversation records are kept for up to 24 months, then deleted.</p>
<h2>Your rights and data deletion</h2>
<p>You can ask us to see, correct or delete the information we hold about you, or to stop messaging you, at any time. Email <a href="mailto:${SITE.email}">${SITE.email}</a> or follow the steps on our <a href="/data-deletion">data deletion page</a>, and we will act within 30 days. This policy is written with the Nigeria Data Protection Act 2023 in mind.</p>
<h2>Contact</h2><p>NEXODE LTD · <a href="mailto:${SITE.email}">${SITE.email}</a></p>`);
  return { title: "Privacy policy", description: "How NEXODE LTD collects, uses and protects your personal information.", body };
}

export function terms() {
  const body = legal("/terms", "Terms and conditions", UPDATED, "The terms for using nexodeschools.com, enrolling in NEXODE Academy programmes and working with NEXODE Labs.", `
<p>These terms apply when you use nexodeschools.com, message NEXODE on WhatsApp or social media, enrol in a programme run by NEXODE LTD, or send us a project enquiry. NEXODE LTD is a company registered in Nigeria.</p>
<h2>Programmes and enrolment</h2>
<p>Programme details, dates, venues and fees are shown on each programme page. Your place is confirmed once Paystack confirms your payment. Physical-class venue details are shared with enrolled learners after payment.</p>
<h2>Payments</h2><p>Payments are processed securely by Paystack. Fees are in Nigerian naira (₦) unless stated otherwise.</p>
<h2>Cancellations and refunds</h2><p>Refunds follow our <a href="/refund-policy">refund policy</a>. If we need to change a class date or venue, we will tell enrolled learners as early as possible.</p>
<h2>Programme materials</h2><p>Recordings, slides and other materials are for your personal learning. Please don't share or resell them.</p>
<h2>NEXODE Labs projects</h2><p>Sending an enquiry doesn't create an agreement. Scope, timeline, fees and ownership for each Labs project are agreed in writing before work starts.</p>
<h2>WhatsApp messages</h2><p>When you message us on WhatsApp, an automated assistant may answer common questions, and a member of our team may read and reply. You can ask to speak to a person at any time, or ask us to stop messaging you.</p>
<h2>Using this website</h2><p>Please don't misuse the site, for example by trying to break its security or sending spam through its forms. Content on this site belongs to NEXODE LTD unless stated otherwise.</p>
<h2>Your information</h2><p>How we handle your information is explained in our <a href="/privacy-policy">privacy policy</a>.</p>
<h2>Contact</h2><p><a href="mailto:${SITE.email}">${SITE.email}</a></p>`);
  return { title: "Terms and conditions", description: "Terms for using nexodeschools.com, enrolling in NEXODE Academy programmes and working with NEXODE Labs.", body };
}

export function refund() {
  const body = legal("/refund-policy", "Refund policy", UPDATED, "When you can get a refund for a NEXODE Academy programme.", `
<h2>When you get a full refund</h2>
<p>You get a <strong>full refund</strong> if you cancel:</p>
<ul><li><strong>With a tutor:</strong> before your first session with your tutor.</li><li><strong>Self-paced:</strong> before you are given access to the lessons.</li><li><strong>One-day classes:</strong> before the class begins.</li></ul>
<h2>When we can't offer a refund</h2>
<p>Once your first tutor session has taken place, you have been given access to the lessons, or the class has begun, we can't offer a refund.</p>
<h2>NEXODE Kids classes</h2>
<p>For NEXODE Kids, you get a full refund if you cancel before the first paid class. If your child stops part-way through a month or term, we refund the classes that haven't taken place yet.</p>
<h2>If we cancel or reschedule</h2>
<p>If NEXODE cancels a class or programme, you get a full refund. If we move a class date, we'll tell you as early as possible.</p>
<h2>How to ask for a refund</h2>
<p>Email <a href="mailto:${SITE.email}">${SITE.email}</a> with your name, the programme and your Paystack payment reference. Approved refunds are sent back to your original payment method through Paystack.</p>`);
  return { title: "Refund policy", description: "NEXODE Academy refund policy: a full refund if you cancel before your first tutor session, lesson access or class, no refunds after.", body };
}

export function dataDeletion() {
  const body = legal("/data-deletion", "Delete your data", UPDATED, "How to ask NEXODE to delete the information we hold about you.", `
<p>You can ask us to delete your personal information, including your WhatsApp conversation history, enquiries and enrolment contact details, at any time.</p>
<h2>How to request deletion</h2>
<ul><li><strong>On WhatsApp:</strong> <a href="${waLink("Delete my data")}" target="_blank" rel="noopener">send "delete my data"</a> from the number you used with us.</li>
<li><strong>By email:</strong> write to <a href="mailto:${SITE.email}">${SITE.email}</a> with the phone number or email address you used.</li></ul>
<h2>What happens next</h2>
<p>We confirm your request and delete your information within 30 days. We may keep a minimal payment record where the law requires us to for accounting.</p>
<p>See our <a href="/privacy-policy">privacy policy</a> for more on how we handle your information.</p>`);
  return { title: "Data deletion", description: "How to ask NEXODE to delete your personal data.", body };
}

export function notFound() {
  const body = `${pageHero({ eyebrow: "404", title: "Page not found", lead: "That page doesn't exist or has moved.", actions: `<a class="btn btn-primary" href="/">Go home</a><a class="btn btn-outline" href="/academy/programmes">View programmes</a>` })}`;
  return { title: "Page not found", body, noindex: true, status: 404, cache: "no-store" };
}
