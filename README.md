# nexodeschools.com

The NEXODE website: Academy programmes with Paystack checkout, Labs enquiries, the WhatsApp assistant and the admin pages. It is one Cloudflare Worker (`nexode-site`) with no framework and no build step.

## Layout

| Path | What it is |
|---|---|
| `src/worker.js` | Entry point: routing, redirects, sitemap, robots.txt, ads.txt, static assets |
| `src/content.js` | **Programmes, prices, plans, curriculum, services, projects, FAQ.** Most content edits happen here |
| `src/pages.js` | Page builders (home, academy, programme pages, labs, legal pages) |
| `src/layout.js`, `src/styles.js`, `src/icons.js` | Shared layout, CSS and icons |
| `src/checkout.js` | Paystack checkout, `/thank-you` verification, webhook, enrolment records, payment alert email |
| `src/forms.js` | Contact and Labs forms (validation, Turnstile, D1, email notifications) |
| `src/admin.js` | `/admin/enrolments` and `/admin/enquiries` (Basic auth, CSV export) |
| `src/whatsapp.js` | WhatsApp assistant webhook and inbox |
| `src/resources.js` | Latest blog posts from blog.nexodeschools.com |
| `src/assets/` | Logo, icons, fonts, social image (imported as binary modules) |
| `schema.sql` | D1 tables (`enrolments`, `enquiries`) |
| `t/` | Tests and local preview helpers |
| `deploy/` | Old-site rollback copies and the bundle script used by earlier deploys |

## Run the tests

Needs Node 22 or newer.

```
node --import ./t/register.mjs t/test.mjs
```

All checks should pass (payments, duplicate protection, webhook signatures, payment alerts, forms, routing, WhatsApp replies). Blog-feed errors in the output are normal when there is no internet access.

## Deploy

```
npx wrangler login        # once
npx wrangler deploy
```

`wrangler.toml` holds the bindings (KV, D1, email) and public values. Changing a price means editing `src/content.js`. Paystack only accepts payments that match the amount there.

### Secrets

Secrets are never stored in this repository. They live on Cloudflare and are kept on every deploy:

`PAYSTACK_SECRET_KEY`, `TURNSTILE_SECRET`, `WA_TOKEN`, `WA_VERIFY_TOKEN`, `WA_APP_SECRET`, `ADMIN_PASSWORD`

To change one: Cloudflare dashboard → Workers → nexode-site → Settings → Variables and Secrets, or `npx wrangler secret put NAME`.

### Rollback

`npx wrangler rollback` returns to the previous deployed version. The Cloudflare dashboard (Workers → nexode-site → Deployments) lists every version.

## Services this site depends on

- **Cloudflare:** Worker, D1 `nexode-db`, KV (WhatsApp state), Email Routing (notifications go to the verified Gmail inbox), Turnstile
- **Paystack:** live public key in `wrangler.toml`; secret key as a Cloudflare secret; webhook URL `https://nexodeschools.com/api/paystack/webhook`
- **Meta:** WhatsApp Cloud API webhook `https://nexodeschools.com/whatsapp/webhook`; Pixel `1808081373816048`
- **Blogger:** blog.nexodeschools.com (posts feed shown on /resources)
