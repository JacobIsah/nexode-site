// Staff views for enrolments and enquiries, behind the same password as the WhatsApp inbox.
import { authed } from "./whatsapp.js";
import { PROGRAMMES } from "./content.js";
import { esc, naira } from "./lib.js";

const CSS = `body{font-family:system-ui,sans-serif;margin:0;background:#F5F8FC;color:#0B1736}header{background:#0A2463;color:#fff;padding:14px 20px;font-weight:700}header a{color:#8DC2FF;text-decoration:none;margin-left:16px;font-weight:500}header a.on{color:#fff;text-decoration:underline}main{max-width:1100px;margin:0 auto;padding:18px}table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E2E8F2;font-size:.9rem}th,td{text-align:left;padding:9px 10px;border-bottom:1px solid #E2E8F2;vertical-align:top}th{background:#EEF5FF;font-size:.78rem;text-transform:uppercase;letter-spacing:.05em}.pill{display:inline-block;border-radius:99px;padding:1px 8px;font-size:.75rem;font-weight:700}.success{background:#E6F5EE;color:#0F7B4B}.pending{background:#FFF3DF;color:#9A5B00}.muted{color:#55627A;font-size:.85rem}.bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap}a.btn{background:#0062D1;color:#fff;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:600}.wrap{overflow-x:auto}.msg{white-space:pre-wrap;max-width:420px}.note{background:#fff3cd;border:1px solid #f0d58a;padding:10px;border-radius:8px;margin:10px 0}`;

const page = (tab, body) => new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>NEXODE admin</title><style>${CSS}</style></head><body>
<header>NEXODE admin<a href="/admin">WhatsApp</a><a href="/admin/enrolments" class="${tab === "e" ? "on" : ""}">Enrolments</a><a href="/admin/enquiries" class="${tab === "q" ? "on" : ""}">Enquiries</a></header><main>${body}</main></body></html>`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

const when = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const csvCell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) || /^[=+\-@]/.test(s) ? `"${(/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g, '""')}"` : s; };

export async function handleAdminData(request, env) {
  if (!env.ADMIN_PASSWORD) return page("", `<div class="note">Admin isn't switched on yet. Add a Secret named <b>ADMIN_PASSWORD</b> to the Worker.</div>`);
  if (!authed(request, env)) return new Response("Login required", { status: 401, headers: { "www-authenticate": 'Basic realm="NEXODE inbox", charset="UTF-8"' } });
  if (!env.DB) return page("", `<div class="note">The database (DB binding) isn't connected.</div>`);
  const url = new URL(request.url);
  const csv = url.searchParams.get("format") === "csv";

  if (url.pathname.startsWith("/admin/enrolments")) {
    const prog = url.searchParams.get("programme") || "";
    const q = prog ? env.DB.prepare("SELECT * FROM enrolments WHERE programme = ?1 ORDER BY created_at DESC LIMIT 2000").bind(prog)
      : env.DB.prepare("SELECT * FROM enrolments ORDER BY created_at DESC LIMIT 2000");
    const { results = [] } = await q.all();
    if (csv) {
      const cols = ["reference", "programme", "plan", "amount_kobo", "status", "name", "email", "phone", "paid_at", "channel", "source", "created_at"];
      const body = [cols.join(","), ...results.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
      return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="nexode-enrolments${prog ? "-" + prog : ""}.csv"`, "cache-control": "no-store" } });
    }
    const paid = results.filter((r) => r.status === "success");
    const total = paid.reduce((s, r) => s + r.amount_kobo / 100, 0);
    const filters = ['<a href="/admin/enrolments">All</a>', ...Object.entries(PROGRAMMES).map(([k, p]) => `<a href="/admin/enrolments?programme=${k}">${esc(p.short || p.title)}</a>`)].join(" · ");
    const rows = results.map((r) => `<tr><td>${when(r.created_at)}</td><td>${esc((PROGRAMMES[r.programme] || {}).short || (PROGRAMMES[r.programme] || {}).title || r.programme)}<div class="muted">${esc(r.plan)}</div></td><td>${esc(r.name)}<div class="muted">${esc(r.email)}<br>${esc(r.phone)}</div></td><td>${naira(r.amount_kobo / 100)}</td><td><span class="pill ${r.status === "success" ? "success" : "pending"}">${esc(r.status)}</span><div class="muted">${esc(r.source)}</div></td><td class="muted">${esc(r.reference)}</td></tr>`).join("");
    return page("e", `<div class="bar"><div><b>${paid.length}</b> paid · <b>${naira(total)}</b> · ${results.length - paid.length} pending<div class="muted">${filters}</div></div><a class="btn" href="/admin/enrolments?format=csv${prog ? "&programme=" + encodeURIComponent(prog) : ""}">Download CSV</a></div>
<div class="wrap"><table><thead><tr><th>Date</th><th>Programme</th><th>Learner</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">No enrolments yet.</td></tr>'}</tbody></table></div>`);
  }

  if (url.pathname.startsWith("/admin/enquiries")) {
    const { results = [] } = await env.DB.prepare("SELECT * FROM enquiries ORDER BY id DESC LIMIT 1000").all();
    if (csv) {
      const cols = ["id", "kind", "created_at", "name", "email", "phone", "organisation", "topic", "project_type", "timeline", "budget", "links", "message"];
      const body = [cols.join(","), ...results.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
      return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="nexode-enquiries.csv"', "cache-control": "no-store" } });
    }
    const rows = results.map((r) => `<tr><td>${when(r.created_at)}<div class="muted">${r.kind === "lab" ? "Labs" : r.kind === "kids" ? "NEXODE Kids" : "Contact"} #${r.id}</div></td><td>${esc(r.name)}<div class="muted"><a href="mailto:${esc(r.email)}">${esc(r.email)}</a><br>${esc(r.phone || "")}${r.organisation ? "<br>" + esc(r.organisation) : ""}</div></td><td>${esc(r.project_type || r.topic || "")}<div class="muted">${esc([r.timeline, r.budget].filter(Boolean).join(" · "))}</div></td><td class="msg">${esc(r.message)}${r.links ? `<div class="muted">${esc(r.links)}</div>` : ""}</td></tr>`).join("");
    return page("q", `<div class="bar"><div><b>${results.length}</b> enquiries</div><a class="btn" href="/admin/enquiries?format=csv">Download CSV</a></div>
<div class="wrap"><table><thead><tr><th>Date</th><th>From</th><th>About</th><th>Message</th></tr></thead><tbody>${rows || '<tr><td colspan="4" class="muted">No enquiries yet.</td></tr>'}</tbody></table></div>`);
  }
  return null;
}
