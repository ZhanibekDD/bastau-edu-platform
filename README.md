# Bastau Edu Platform

Bilingual lead-generation and SEO platform for primary education, after-school
care, tutoring, and learning diagnostics in Almaty.

## What is included

- Separate Russian and Kazakh routes
- Conversion-focused homepage and commercial landing pages
- Preliminary diagnostic funnel
- Validated CRM webhook with WhatsApp fallback
- Dynamic sitemap, robots.txt, metadata, JSON-LD, and Open Graph image
- Health endpoint and CI quality gate
- Plesk-compatible self-hosted Node.js build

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

Do not publish until the launch checklist in `docs/product-strategy.md` has real
business facts and evidence.
