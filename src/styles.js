// Design system. Brand: navy #0A2463, blue #0077FF.
// #0077FF is used for accents and large elements; text-sized blue uses --blue-ink (#0062D1)
// so that links and button labels meet WCAG AA contrast on white.

const FONTS = ["Regular:400", "SemiBold:600", "Bold:700", "ExtraBold:800"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Inter;font-style:normal;font-weight:${w};font-display:swap;src:url(/assets/inter-${n}.woff2?v=1) format("woff2")}`; })
  .join("");

export const CSS = `${FONTS}
:root{--navy:#0A2463;--navy-2:#081B4B;--blue:#0077FF;--blue-ink:#0062D1;--blue-50:#EEF5FF;--blue-100:#D9E9FF;
--ink:#0B1736;--text:#2B3A55;--muted:#55627A;--line:#E2E8F2;--soft:#F5F8FC;--white:#fff;--ok:#0F7B4B;--warn:#9A5B00;--err:#B3261E;
--r:14px;--r-sm:10px;--shadow:0 1px 2px rgba(10,36,99,.06),0 6px 20px rgba(10,36,99,.06);--max:1160px}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--text);background:var(--white);line-height:1.65;font-size:16.5px;-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto;display:block}
a{color:var(--blue-ink)}
a:hover{color:var(--navy)}
h1,h2,h3,h4{color:var(--ink);line-height:1.2;margin:0 0 .5em;letter-spacing:-.015em}
h1{font-size:clamp(2.2rem,5.2vw,3.5rem);font-weight:800;letter-spacing:-.025em}
h2{font-size:clamp(1.65rem,3.4vw,2.35rem);font-weight:800}
h3{font-size:1.2rem;font-weight:700}
p{margin:0 0 1em}
ul{margin:0;padding-left:1.2em}
:focus-visible{outline:3px solid var(--blue);outline-offset:2px;border-radius:4px}
.wrap{max-width:var(--max);margin:0 auto;padding:0 22px}
.skip{position:absolute;left:-999px;top:8px;background:var(--navy);color:#fff;padding:10px 14px;border-radius:8px;z-index:100}
.skip:focus{left:8px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* Header */
.site-header{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.96);backdrop-filter:saturate(180%) blur(8px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:20px;height:70px}
.brand{display:flex;align-items:center;flex:none}
.brand img{height:30px;width:auto}
.bar>nav{margin-left:auto}
.menu{display:flex;align-items:center;gap:2px;margin:0;padding:0}
.menu>li{list-style:none;position:relative}
.menu a,.menu button{display:flex;align-items:center;gap:6px;font:inherit;font-size:.95rem;font-weight:600;color:var(--ink);text-decoration:none;background:none;border:0;padding:10px 12px;border-radius:8px;cursor:pointer}
.menu a:hover,.menu button:hover,.menu .on>a,.menu .on>button{color:var(--blue-ink);background:var(--blue-50)}
.menu .chev{width:10px;height:10px;transition:transform .15s}
.sub{position:absolute;top:calc(100% + 6px);left:0;min-width:250px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:8px;display:none}
.sub a{display:block;padding:10px 12px;font-weight:600}
.sub a small{display:block;font-weight:400;color:var(--muted);font-size:.84rem;margin-top:1px}
.has-sub:hover>.sub,.has-sub:focus-within>.sub,.has-sub.open>.sub{display:block}
.has-sub.open .chev{transform:rotate(180deg)}
.bar .cta{margin-left:10px}
.burger{display:none;margin-left:auto;background:none;border:1px solid var(--line);border-radius:10px;width:44px;height:44px;align-items:center;justify-content:center;cursor:pointer;color:var(--ink)}

/* Buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;font-size:.98rem;line-height:1;padding:14px 22px;border-radius:10px;border:2px solid transparent;text-decoration:none;cursor:pointer;transition:background-color .15s,border-color .15s,color .15s,transform .15s;white-space:nowrap}
.btn:active{transform:translateY(1px)}
.btn-primary{background:var(--blue-ink);color:#fff}
.btn-primary:hover{background:var(--navy);color:#fff}
.btn-navy{background:var(--navy);color:#fff}
.btn-navy:hover{background:var(--blue-ink);color:#fff}
.btn-outline{border-color:var(--navy);color:var(--navy);background:#fff}
.btn-outline:hover{background:var(--navy);color:#fff}
.btn-light{background:#fff;color:var(--navy)}
.btn-light:hover{background:var(--blue-50);color:var(--navy)}
.btn-ghost-light{border-color:rgba(255,255,255,.55);color:#fff;background:transparent}
.btn-ghost-light:hover{background:rgba(255,255,255,.1);color:#fff;border-color:#fff}
.btn-wa{background:#1FA855;color:#fff}
.btn-wa:hover{background:#178a45;color:#fff}
.btn-sm{padding:10px 16px;font-size:.92rem}
.btn-block{width:100%}
.btn[disabled]{opacity:.55;cursor:not-allowed}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.link-arrow{font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.link-arrow:hover{text-decoration:underline}

/* Sections */
section{padding:88px 0}
.section-sm{padding:56px 0}
.bg-soft{background:var(--soft)}
.bg-navy{background:var(--navy);color:#D5DEEF}
.bg-navy h1,.bg-navy h2,.bg-navy h3{color:#fff}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:.78rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--blue-ink);margin-bottom:14px}
.bg-navy .eyebrow{color:#8DC2FF}
.lead{font-size:1.12rem;color:var(--muted);max-width:680px}
.bg-navy .lead{color:#C8D4EA}
.head{max-width:720px;margin-bottom:44px}
.head.center{text-align:center;margin-left:auto;margin-right:auto}
.head.center .lead{margin-left:auto;margin-right:auto}

/* Hero */
.hero{padding:84px 0 92px;background:var(--soft);border-bottom:1px solid var(--line)}
.hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:56px;align-items:center}
.hero h1{margin-bottom:18px}
.hero .lead{font-size:1.2rem;margin-bottom:30px}
.hero-panel{display:grid;gap:16px}
.page-hero{padding:64px 0 60px;background:var(--soft);border-bottom:1px solid var(--line)}
.page-hero.navy{background:var(--navy);border:0;color:#D5DEEF}
.page-hero.navy h1{color:#fff}
.page-hero.navy .lead{color:#C8D4EA}
.page-hero.navy .eyebrow{color:#8DC2FF}
.crumbs{font-size:.88rem;margin-bottom:14px;color:var(--muted)}
.crumbs a{color:inherit;text-decoration:none}
.crumbs a:hover{text-decoration:underline}
.page-hero.navy .crumbs{color:#AFC0DE}

/* Cards and grids */
.grid{display:grid;gap:22px}
.g2{grid-template-columns:repeat(2,1fr)}
.g3{grid-template-columns:repeat(3,1fr)}
.g4{grid-template-columns:repeat(4,1fr)}
.card{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:28px;display:flex;flex-direction:column}
.card p{color:var(--muted);margin-bottom:.8em}
.card p:last-child{margin-bottom:0}
.card .spacer{flex:1}
.card-link{text-decoration:none;color:inherit;transition:border-color .15s,box-shadow .15s,transform .15s}
.card-link:hover{border-color:var(--blue-100);box-shadow:var(--shadow);transform:translateY(-2px);color:inherit}
.icon{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:var(--blue-50);color:var(--blue-ink);margin-bottom:18px;flex:none}
.icon svg{width:24px;height:24px}
.icon.navy{background:var(--navy);color:#fff}

/* Division gateway */
.division{border-radius:18px;padding:38px;display:flex;flex-direction:column;min-height:100%}
.division h3{font-size:1.6rem;margin-bottom:10px}
.division ul{list-style:none;padding:0;margin:18px 0 28px;display:grid;gap:10px}
.division li{display:flex;gap:10px;align-items:flex-start}
.division li svg{flex:none;margin-top:4px}
.division.academy{background:var(--blue-50);border:1px solid var(--blue-100)}
.division.academy li svg{color:var(--blue-ink)}
.division.labs{background:var(--navy);color:#D5DEEF}
.division.labs h3{color:#fff}
.division.labs li svg{color:#8DC2FF}
.division .btn{align-self:flex-start;margin-top:auto}
.division-badge{display:inline-flex;align-items:center;gap:8px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:.78rem;margin-bottom:16px}
.division.academy .division-badge{color:var(--blue-ink)}
.division.labs .division-badge{color:#8DC2FF}

/* Pills and meta */
.pill{display:inline-flex;align-items:center;gap:6px;font-size:.76rem;font-weight:700;padding:5px 10px;border-radius:999px;background:var(--blue-50);color:var(--blue-ink);letter-spacing:.02em}
.pill.ok{background:#E6F5EE;color:var(--ok)}
.pill.warn{background:#FFF3DF;color:var(--warn)}
.pill.muted{background:#EEF1F6;color:var(--muted)}
.pill.navy{background:var(--navy);color:#fff}
.pill-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.meta{list-style:none;padding:0;margin:14px 0 18px;display:grid;gap:8px;font-size:.93rem}
.meta li{display:flex;gap:10px;align-items:center;color:var(--text)}
.meta svg{width:18px;height:18px;color:var(--blue-ink);flex:none}
.price{font-size:1.9rem;font-weight:800;color:var(--ink);letter-spacing:-.02em}
.price small{font-size:.9rem;font-weight:600;color:var(--muted);letter-spacing:0;margin-right:2px}

/* Programme detail */
.detail-grid{display:grid;grid-template-columns:1fr 380px;gap:48px;align-items:start}
.sticky{position:sticky;top:94px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;margin-top:34px}
.facts div{background:#fff;padding:16px 18px}
.facts dt{font-size:.78rem;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);font-weight:700}
.facts dd{margin:4px 0 0;font-weight:700;color:var(--ink)}
.page-hero.navy .facts{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.14)}
.page-hero.navy .facts div{background:var(--navy-2)}
.page-hero.navy .facts dt{color:#AFC0DE}
.page-hero.navy .facts dd{color:#fff}
.block{padding:34px 0;border-top:1px solid var(--line)}
.block h2{font-size:clamp(1.35rem,2.4vw,1.6rem)}
.block:first-child{border-top:0;padding-top:0}
.checks{list-style:none;padding:0;display:grid;gap:10px}
.checks li{display:flex;gap:10px}
.checks svg{flex:none;color:var(--blue-ink);margin-top:5px}
.tools{display:flex;flex-wrap:wrap;gap:8px}
.tools span{border:1px solid var(--line);border-radius:8px;padding:6px 12px;font-weight:600;font-size:.9rem;color:var(--ink);background:#fff}
.modules{display:grid;gap:12px}
.module{border:1px solid var(--line);border-radius:var(--r-sm);padding:18px 20px;background:#fff}
.module h4{margin:0 0 8px;font-size:1.02rem}
.module ul{color:var(--muted);font-size:.95rem}
.instructor{display:flex;gap:18px;align-items:flex-start}
.founder-photo{width:120px;height:168px;object-fit:cover;object-position:top;border-radius:14px;flex:none;background:var(--blue-50)}
.photo{margin:0}
.photo img{width:100%;height:auto;display:block;border-radius:var(--r);border:1px solid var(--line);background:var(--blue-50)}
.photo figcaption{font-size:.88rem;color:var(--muted);margin-top:10px;line-height:1.5}
.avatar{width:64px;height:64px;border-radius:50%;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.25rem;flex:none}

/* Enrol box */
.enrol{border:1px solid var(--line);border-radius:18px;padding:26px;background:#fff;box-shadow:var(--shadow)}
.enrol h3{margin-bottom:4px}
.plans{display:grid;gap:10px;margin:16px 0 6px}
.plan{display:block;cursor:pointer;position:relative}
.plan input{position:absolute;opacity:0;pointer-events:none}
.plan .opt{display:block;border:1.5px solid var(--line);border-radius:12px;padding:14px 16px;transition:border-color .15s,background .15s}
.plan .opt b{display:flex;justify-content:space-between;gap:10px;color:var(--ink)}
.plan .opt ul{font-size:.88rem;color:var(--muted);margin-top:6px;padding-left:1.1em}
.plan input:checked+.opt{border-color:var(--blue-ink);background:var(--blue-50)}
.plan input:focus-visible+.opt{outline:3px solid var(--blue);outline-offset:2px}
.plan input:disabled+.opt{opacity:.55;cursor:not-allowed}

/* Forms */
.form{display:grid;gap:16px}
.field label{display:block;font-weight:600;font-size:.93rem;color:var(--ink);margin-bottom:6px}
.field .opt-tag{font-weight:400;color:var(--muted)}
.field input,.field select,.field textarea{width:100%;font:inherit;font-size:1rem;padding:12px 14px;border:1.5px solid #CBD4E3;border-radius:10px;background:#fff;color:var(--ink)}
.field textarea{min-height:140px;resize:vertical}
.field input:focus,.field select:focus,.field textarea:focus{outline:none;border-color:var(--blue-ink);box-shadow:0 0 0 3px rgba(0,119,255,.18)}
.field .hint{font-size:.84rem;color:var(--muted);margin-top:5px}
.field.invalid input,.field.invalid select,.field.invalid textarea{border-color:var(--err)}
.field .err{color:var(--err);font-size:.86rem;margin-top:5px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.field label.consent{display:flex;gap:10px;align-items:flex-start;font-size:.92rem;color:var(--text);font-weight:400}
.consent input{margin-top:5px;width:18px;height:18px;flex:none}
.hp{position:absolute;left:-5000px;width:1px;height:1px;overflow:hidden}
.alert{border-radius:12px;padding:16px 18px;font-size:.96rem}
.alert.ok{background:#E6F5EE;color:#0B5A37;border:1px solid #BFE5D2}
.alert.err{background:#FDECEA;color:#8C1D18;border:1px solid #F5C6C2}
.alert.warn{background:#FFF6E6;color:#734400;border:1px solid #F3D7A6}
.note{font-size:.86rem;color:var(--muted)}
.msg{color:var(--err);font-size:.92rem;margin:0}
.msg:empty{display:none}

/* Process and steps */
.steps{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;counter-reset:s}
.steps li{list-style:none;background:#fff;border:1px solid var(--line);border-radius:var(--r-sm);padding:18px 16px;counter-increment:s}
.steps li::before{content:counter(s,decimal-leading-zero);display:block;font-weight:800;color:var(--blue-ink);font-size:.85rem;margin-bottom:6px}
.steps b{display:block;color:var(--ink);margin-bottom:4px}
.steps span{font-size:.88rem;color:var(--muted);line-height:1.5;display:block}
.bg-navy .steps li{background:var(--navy-2);border-color:rgba(255,255,255,.12)}
.bg-navy .steps b{color:#fff}
.bg-navy .steps span{color:#B9C6DF}
.bg-navy .steps li::before{color:#8DC2FF}

/* Project cards */
.project{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#fff;display:flex;flex-direction:column}
.project .top{background:var(--navy);color:#fff;padding:26px 28px}
.project .top h3{color:#fff;margin:6px 0 6px}
.project .top p{color:#C8D4EA;margin:0;font-size:.95rem}
.project .top .kicker{font-size:.76rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8DC2FF}
.project .body{padding:24px 28px;display:flex;flex-direction:column;gap:14px;flex:1}
.project dl{margin:0;display:grid;gap:12px}
.project dt{font-weight:700;color:var(--ink);font-size:.9rem}
.project dd{margin:2px 0 0;color:var(--muted);font-size:.95rem}

/* FAQ */
.faq details{border:1px solid var(--line);border-radius:12px;background:#fff;margin-bottom:10px}
.faq summary{list-style:none;cursor:pointer;padding:18px 52px 18px 20px;font-weight:700;color:var(--ink);position:relative}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"";position:absolute;right:20px;top:50%;width:10px;height:10px;border-right:2px solid var(--blue-ink);border-bottom:2px solid var(--blue-ink);transform:translateY(-70%) rotate(45deg);transition:transform .15s}
.faq details[open] summary::after{transform:translateY(-30%) rotate(-135deg)}
.faq details p{padding:0 20px 18px;margin:0;color:var(--muted)}
.faq h3{margin:34px 0 14px}

/* Resources */
.post{display:flex;flex-direction:column;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:var(--r);background:#fff;overflow:hidden;transition:box-shadow .15s,transform .15s}
.post:hover{box-shadow:var(--shadow);transform:translateY(-2px);color:inherit}
.post .thumb{aspect-ratio:16/9;background:var(--blue-50);overflow:hidden}
.post .thumb img{width:100%;height:100%;object-fit:cover}
.post .pb{padding:18px 20px 20px}
.post h3{font-size:1.05rem;margin-bottom:6px}
.post p{font-size:.92rem;color:var(--muted);margin:0}
.post time{font-size:.8rem;color:var(--muted);display:block;margin-bottom:6px}

/* CTA band */
.cta-band{background:var(--navy);border-radius:22px;padding:56px;display:grid;grid-template-columns:1fr 1fr;gap:28px;color:#C8D4EA}
.cta-band h2{color:#fff}
.cta-band .opt{background:var(--navy-2);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:26px}
.cta-band .opt h3{color:#fff}

/* Legal */
.prose{max-width:760px}
.prose h2{font-size:1.35rem;margin:36px 0 10px}
.prose p,.prose li{color:var(--text)}
.prose ul{margin-bottom:1em}
.prose li{margin-bottom:6px}

/* Footer */
.site-footer{background:var(--navy-2);color:#B9C6DF;padding:64px 0 28px;font-size:.94rem}
.foot-grid{display:grid;grid-template-columns:1.5fr repeat(4,1fr);gap:32px}
.site-footer h4{color:#fff;font-size:.82rem;letter-spacing:.09em;text-transform:uppercase;margin-bottom:14px}
.site-footer ul{list-style:none;padding:0;display:grid;gap:9px}
.site-footer a{color:#D5DEEF;text-decoration:none}
.site-footer a:hover{color:#fff;text-decoration:underline}
.site-footer .brand img{height:30px}
.foot-base{border-top:1px solid rgba(255,255,255,.12);margin-top:44px;padding-top:22px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:.86rem}
.socials{display:flex;gap:10px;margin-top:18px}
.socials a{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}
.socials a:hover{background:rgba(255,255,255,.08)}
.socials svg{width:18px;height:18px}

/* WhatsApp floating button */
.wa-float{position:fixed;right:18px;bottom:18px;z-index:50;display:flex;align-items:center;gap:8px;background:#1FA855;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.18);font-size:.95rem}
.wa-float:hover{background:#178a45;color:#fff}

/* Reveal on scroll (disabled for reduced motion) */
.js .reveal{opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .5s ease}
.js .reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.js .reveal{opacity:1;transform:none;transition:none}.card-link,.post,.btn{transition:none}}

/* Responsive */
@media (max-width:1020px){
  .menu,.bar .cta{display:none}
  .bar>nav{margin-left:0}
  .burger{display:flex;background:var(--blue-50);border-color:#C9DBF7;color:var(--navy)}
  .burger svg{stroke-width:2.4}
  .site-header{position:fixed;top:0;left:0;right:0;background:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}
  body{padding-top:71px}
  html{scroll-padding-top:84px}
  .nav-open .menu{display:flex;position:fixed;inset:70px 0 0 0;background:#fff;flex-direction:column;align-items:stretch;gap:0;padding:12px 22px 120px;overflow:auto;margin:0}
  .nav-open .menu>li{border-bottom:1px solid var(--line)}
  .nav-open .menu a,.nav-open .menu button{padding:16px 4px;font-size:1.05rem;width:100%;justify-content:space-between;border-radius:0}
  .nav-open .menu a:hover,.nav-open .menu button:hover{background:none}
  .nav-open .sub{position:static;display:none;box-shadow:none;border:0;padding:0 0 10px 10px;min-width:0}
  .nav-open .has-sub.open>.sub{display:block}
  .nav-open .has-sub:hover>.sub{display:none}
  .nav-open .has-sub.open:hover>.sub{display:block}
  .nav-open .menu .mobile-cta{display:block;border:0;padding-top:18px}
  .nav-open .menu .mobile-cta a{justify-content:center;color:#fff;background:var(--blue-ink);border-radius:10px;padding:16px}
  .hero-grid,.detail-grid{grid-template-columns:1fr}
  .sticky{position:static}
  .instructor{flex-wrap:wrap}
  .g4{grid-template-columns:repeat(2,1fr)}
  .steps{grid-template-columns:repeat(4,1fr)}
  .steps[style]{grid-template-columns:repeat(3,1fr)!important}
  .foot-grid{grid-template-columns:1fr 1fr}
  .foot-grid .about{grid-column:1/-1}
  .cta-band{grid-template-columns:1fr;padding:36px}
}
.mobile-cta{display:none}
@media (max-width:760px){
  body{font-size:16px}
  section{padding:64px 0}
  .hero{padding:52px 0 60px}
  .g2,.g3,.g4,.row2{grid-template-columns:1fr}
  .facts{grid-template-columns:1fr 1fr}
  .steps,.steps[style]{grid-template-columns:1fr 1fr!important}
  .division{padding:28px}
  .card{padding:24px}
  .btns .btn{flex:1 1 100%}
  .wa-float span{display:none}
  .wa-float{padding:14px}
  .cta-band{padding:28px 22px;border-radius:18px}
}
.kid-prices{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:0}
.kid-prices li{display:grid;grid-template-columns:1fr auto;gap:2px 16px;padding:14px 0;border-top:1px solid var(--line)}
.kid-prices li:first-child{border-top:0}
.kid-prices b{font-size:1.1rem;white-space:nowrap}
.kid-prices small{grid-column:1/-1;font-size:.85rem;color:var(--muted)}
.kid-navy .kid-prices li{border-color:rgba(255,255,255,.14)}
`;
