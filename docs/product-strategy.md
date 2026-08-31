# Product strategy and launch controls

## Core funnel

Search or local listing → intent-specific page → preliminary online diagnostic →
short in-person diagnostic or trial lesson → 4–8 week plan → monthly renewal →
parent progress report → referral.

The site sells a measurable process and peace of mind for parents. It must not
sell an abstract “individual approach” or guarantee grades.

## Initial audience

- Working parents who need after-school care and homework support
- Parents whose child has gaps in reading, writing, or mathematics
- Parents preparing a child for grade 1
- Russian-language and Kazakh-language classes
- Parents within the real travel and school-pickup zone

## Release 1 scope

- Homepage in Russian and Kazakh
- Free preliminary diagnostic funnel
- Nine commercial search landing pages per language
- Webhook/CRM handoff with WhatsApp fallback
- Optional persistent first-party lead queue for the long-running Node host
- SEO infrastructure and analytics hooks
- Honest placeholders for missing address, team, price, and proof
- Six problem-intent SEO guides and three free parent-resource entry points

## Launch facts still required

- Exact address, district, map link, and route
- Real phone/WhatsApp number
- Service hours, capacity, and available shifts
- Actual prices and payment terms
- Teachers’ names, qualifications, and consented photos
- Real pickup schools and safety process
- Whether meals are included
- Real parent reviews and consent for child progress examples
- Legal entity details and privacy contact

## Deployment acceptance

- Production canonical, hreflang, Open Graph, robots, and sitemap URLs use the real domain
- Russian and Kazakh language switching keeps the matching commercial intent
- A form cannot report a production success unless a webhook or WhatsApp fallback is configured
- GTM events are visible only after a real `NEXT_PUBLIC_GTM_ID` is supplied
- Netlify production branch is the branch that contains the latest approved commit

## Event model

| Event | Meaning | Primary KPI |
| --- | --- | --- |
| `diagnostic_start` | Parent opens or starts diagnosis | Start rate |
| `diagnostic_complete` | Parent receives preliminary profile | Completion rate |
| `diagnostic_cta_click` | Parent opens diagnosis from a measured CTA placement | CTA-to-start rate by placement |
| `diagnostic_result_open` | Parent opens the printable result passport | Result value rate |
| `diagnostic_result_print` | Parent saves or prints the passport | High-intent result use |
| `diagnostic_result_share` | Parent shares or copies the result link | Assisted referral intent |
| `lead_submit` | Contact handoff succeeds | Visitor-to-lead |
| `whatsapp_open` | WhatsApp fallback or CTA is opened | Assisted lead rate |
| `phone_click` | Phone link is used | Call intent |
| `service_view` | Commercial landing page is viewed | Intent traffic |
| `resource_view` | Parent opens a guide or free resource | Informational traffic |
| `tool_use` | Parent generates practice or completes a checklist | Resource activation |

## Starting targets (hypotheses, not market facts)

- Qualified visitor → lead: 6–10%
- Lead → diagnostic booking: 40–60%
- Diagnostic → first payment: 30–50%
- First human response: under 5 minutes during working hours
- Answered calls: above 90%

## Guardrails

- No fabricated locality pages. Publish only where service is real.
- No fabricated testimonials, student counts, or “before/after” results.
- No child photo without documented parental consent.
- No sensitive diagnostic or health claims. The online flow is educational
  screening, not psychological, medical, or special-needs diagnosis.
- Do not collect a child’s full name, IIN, school class letter, or health data.

## First 30-day decision

Track every lead by landing page and outcome. Scale only pages and campaigns that
produce attended diagnostics and paid programs, not merely cheap clicks.

## SEO content guardrail

Problem pages must answer one specific parent question, use a distinct localized
URL, avoid clinical conclusions, and end with one diagnostic CTA. Free tools must
work without registration and must not collect a child name, school, or contact
details. Publish locality pages only after the real service area is confirmed.

## Lead attribution

The first landing path, referrer hostname, and `utm_source`, `utm_medium`, and
`utm_campaign` are retained for the browser session and attached to a submitted
lead. Do not store full referrer URLs, browsing history, child names, or school
class letters. A missing or blocked session store must never break the funnel.

## Internal lead queue

When the application runs on a persistent Node/Plesk host, a validated lead may
be written to SQLite before optional external delivery. The database path must
be absolute, writable by the application user, outside the release directory,
and backed up. SQLite must not be treated as persistent storage on Netlify.

The queue is protected by a server-only token and an HttpOnly session. It shows
only unprocessed leads, never logs payloads, and removes the honeypot field before
storage. Repeated delivery of one browser submission ID must resolve to the same
record. A retention period, backup policy, and responsible operator remain launch
facts that the business owner must explicitly choose.

## Funnel recovery

Grade, learning language, selected concerns, and the last completed diagnostic
step may be retained only for the current browser session. Never persist parent
name, phone, district, consent, or honeypot values. Clear the draft after a
successful handoff or an explicit restart.

The optional result passport is a no-index page whose link contains only the
validated grade, learning language, and educational concern identifiers. It must
never include a child name, parent name, phone, district, campaign attribution,
or a clinical conclusion.
