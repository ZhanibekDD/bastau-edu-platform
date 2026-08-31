# OQY BALAM education platform

Bilingual lead-generation and SEO platform for primary education, after-school
care, tutoring, and learning diagnostics in Almaty.

## What is included

- Separate Russian and Kazakh routes
- Conversion-focused homepage and commercial landing pages
- Preliminary diagnostic funnel
- Shareable, printable diagnostic passport without contact data
- Mobile diagnostic CTA and placement-level funnel analytics
- Validated CRM webhook with WhatsApp fallback
- Optional persistent SQLite lead queue and protected admin inbox for Plesk
- Dynamic sitemap, robots.txt, metadata, JSON-LD, and social metadata
- Health endpoint and CI quality gate
- Plesk-compatible self-hosted Node.js build
- Netlify configuration for the official Next.js runtime
- Six localized problem-intent guides, a parent resource hub, a printable math
  generator, and a school-readiness checklist

## Local setup

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Open `http://localhost:3000/ru` or `http://localhost:3000/kk`.

## Required production configuration

Fill the public business fields in `.env.local`. Phone values must contain a real
business number before launch. Configure `LEAD_WEBHOOK_URL` to deliver leads to
CRM, n8n, Make, or another internal endpoint. When the webhook is absent or
temporarily fails, the form offers a prefilled WhatsApp handoff instead of losing
the parent.

`NEXT_PUBLIC_SITE_URL` must contain the public production domain. Netlify also
provides `URL` automatically; the application uses it as a safe fallback so
canonical URLs never point to localhost in a deployed build.

### Persistent lead queue

For a long-running Node.js/Plesk deployment, set `LEAD_STORAGE_PATH` to an
absolute writable path outside the application release directory and set a
random `ADMIN_API_TOKEN` of at least 24 characters. Generate one without placing
it in source control, for example with `openssl rand -hex 32`. The protected queue
is available at `/admin/leads`; it shows oldest unprocessed leads first and lets
an operator call, open WhatsApp, or mark a lead as processed.

Set `LEAD_RETENTION_DAYS` only after choosing the real retention period. Cleanup
deletes processed records only. A retry with the same browser submission ID is
idempotent and does not create a second lead.

SQLite is intentionally disabled when `NETLIFY=true`, because a serverless
function filesystem is not durable. On Netlify, configure a real WhatsApp number
or `LEAD_WEBHOOK_URL`; do not point `LEAD_STORAGE_PATH` at `/tmp`.

## Netlify deployment

1. Connect the repository and select the production branch.
2. Leave **Base directory** and **Package directory** empty.
3. Use **Build command** `npm run build` and **Publish directory** `.next`.
4. Add the real business environment variables from `.env.example`.
5. Trigger **Clear cache and deploy site** after changing build settings.
6. Verify `/ru`, `/kk`, `/api/health`, `/robots.txt`, and `/sitemap.xml`.

The free tools do not ask for a child name, school, phone number, or other
personal data. Their only conversion path is the separate diagnostic flow.

The diagnostic shows a localized preliminary priority before requesting contact
details. Submitted leads include a preferred time and session-scoped campaign
attribution so advertising can be measured without storing browsing history.
Non-contact diagnostic choices are also retained only for the current browser
session, allowing a parent to recover from a refresh without storing their name
or phone number. A parent may open a separate no-index result link and print or
share the preliminary passport; its URL contains only grade, learning language,
and selected educational concerns.

The committed `netlify.toml` keeps these build settings consistent. A successful
deploy is not launch-ready until a real phone or CRM webhook is configured.

## Quality gate

```bash
npm run check
```

## Plesk deployment

1. Select Node.js 22 or newer.
2. Set application root to the repository root.
3. Add production environment variables from `.env.example`.
4. Run `npm ci && npm run build`.
5. Start with `npm start` and expose the port through Plesk's Node.js proxy.
6. Verify `/api/health`, `/robots.txt`, `/sitemap.xml`, `/ru`, and `/kk`.

Do not advertise until the launch checklist in `docs/product-strategy.md` has real
business facts and evidence.
