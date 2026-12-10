# Lead delivery

Both forms post to `/api/lead` (`api/lead.js`). It validates, drops honeypot hits, rate-limits, then sends the
lead to Rechat with the documented Lead Capture API:

`POST https://api.rechat.com/leads/channels/{RECHAT_LEAD_CHANNEL_ID}/webhook`

Each lead is tagged `open-book-plan` or `home-valuation` (Rechat `tag`) and the note starts with `[open-book-plan]`
or `[home-valuation]`, so the two forms are easy to tell apart.

Vercel environment variables (Production):
- `RECHAT_LEAD_CHANNEL_ID`: the timbomboir.ca lead channel. Acts as the key, so keep it out of the code.
- `RECHAT_PLAN_CHANNEL_ID` (optional): a separate lead channel just for the plan form, so a Rechat Flow can email only those leads. Falls back to the main channel when unset.
- `SITE_URL`: used for the plan PDF link.
- `LEAD_WEBHOOK_URL` (optional): also send each lead to a JSON webhook (Zapier, Make...) for emails.
- `NOTIFY_EMAIL` (optional, default tbomboir@gmail.com), used only by the webhook.

If no delivery is configured, or Rechat rejects the lead, the visitor sees the error message instead of a false success.

Not done yet: the automatic plan email with the PDF link (Rechat does not send it from this call).

Feature flags live in `config.json`. Build: `node build.mjs` writes `dist/`.
