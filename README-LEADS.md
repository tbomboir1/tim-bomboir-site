# Lead delivery setup (needs Tim)

Both forms post to `/api/lead` (`api/lead.js`). It validates, drops honeypot hits, rate-limits, tags the lead
with `[open-book-plan]` or `[home-valuation]`, then delivers. **Until one delivery method is configured the
endpoint returns an error and the form shows its "Something went wrong... call Tim" message.**

Set these in Vercel > Project > Settings > Environment Variables:

- `LEAD_WEBHOOK_URL`: any JSON webhook (Zapier, Make, Pipedream). It receives the lead plus `notify_to`
  (Tim's email), and for the plan form `send_plan_to` and `plan_url` so it can send the plan email.
- `RECHAT_LEAD_CHANNEL_ID`: `97f996af-1e56-43fb-825a-bda736eeaad8`. The Rechat call itself is **not written yet**
  (`rechatLead()` in `api/lead.js`) because the SDK format was not confirmed. Do not set this variable until it is.
- `NOTIFY_EMAIL` (optional, default tbomboir@gmail.com), `SITE_URL` (for the PDF link).

Feature flags live in `config.json` (`SHOW_PROMISES`, `SHOW_TESTIMONIALS`, `SHOW_PAST_CLIENT_LINE`).
Change one and redeploy; the build adjusts nav, FAQ, meta text and JSON-LD.
Build: `node build.mjs` writes `dist/`.
