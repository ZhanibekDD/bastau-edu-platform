# Bastau engineering guide

## Product goal

Build a bilingual conversion and SEO platform for parents of preschoolers and
children in grades 1–4 in Almaty. The primary conversion is a free diagnostic
appointment, not a generic contact form.

## Non-negotiables

- Never invent teachers, prices, addresses, reviews, results, ratings, or school
  pickup zones.
- Russian and Kazakh must have separate indexable URLs and complete copy.
- Keep parent and child data minimal. Never log phone numbers or form payloads.
- Every commercial page needs one clear intent, one primary CTA, and evidence
  requirements documented before claims are published.
- Prefer server-rendered content. Use client components only for interaction.
- Run `npm run check` before proposing a merge.

## Architecture

- `src/lib/content.ts`: localized copy and commercial landing definitions.
- `src/lib/site.ts`: environment-backed business configuration.
- `src/app/[locale]`: locale-aware public routes.
- `src/app/api/leads`: validated lead handoff to CRM/webhook with WhatsApp fallback.
- `src/lib/lead-store.ts`: optional persistent SQLite queue for long-running Node hosts; never use as durable Netlify storage.
- `src/app/(root)/admin/leads`: protected view of unprocessed leads.
- `docs/product-strategy.md`: launch assumptions and measurement plan.
