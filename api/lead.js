// Vercel serverless function: receives both site forms.
// Delivery is configured with environment variables (see README-LEADS.md).
// If nothing is configured it returns 503 so the visitor sees the error state
// instead of a false "your plan is on its way".

const hits = new Map(); // best-effort, per warm instance
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;

const clean = (v, max = 500) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > MAX_HITS;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body || {};

  // honeypot: pretend success, store nothing
  if (clean(body.website)) return res.status(200).json({ ok: true });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'rate_limited' });

  const source = clean(body.form_source, 40);
  if (!['open-book-plan', 'home-valuation', 'buyer-intake'].includes(source)) return res.status(400).json({ error: 'bad_source' });

  const lead = {
    form_source: source,
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    address: clean(body.address, 200),
    property_type: clean(body.property_type, 60),
    timeline: clean(body.timeline, 60),
    message: clean(body.message, 2000),
    // buyer intake (the older buyer form)
    buyer2: clean(body.buyer2, 120),
    lender: clean(body.lender, 160),
    preapproval: clean(body.preapproval, 60),
    possession: clean(body.possession, 160),
    flexibility: clean(body.flexibility, 300),
    other: clean(body.other, 2000),
  };
  if (!lead.name || !emailRe.test(lead.email)) return res.status(400).json({ error: 'invalid' });
  if (source === 'home-valuation' && !lead.address) return res.status(400).json({ error: 'invalid' });

  const note = [
    `[${source}]`,
    lead.property_type && `Property type: ${lead.property_type}`,
    lead.timeline && `Timeline: ${lead.timeline}`,
    lead.address && `Address: ${lead.address}`,
    lead.message && `Message: ${lead.message}`,
    lead.buyer2 && `Second buyer: ${lead.buyer2}`,
    lead.lender && `Lender: ${lead.lender}`,
    lead.preapproval && `Pre-approval: ${lead.preapproval}`,
    lead.possession && `Possession: ${lead.possession}`,
    lead.flexibility && `Flexibility: ${lead.flexibility}`,
    lead.other && `Other: ${lead.other}`,
  ].filter(Boolean).join('\n');

  try {
    const delivered = await deliver(lead, note, req);
    if (!delivered) {
      console.error('lead endpoint: no delivery configured (set LEAD_WEBHOOK_URL or the Rechat variables)');
      return res.status(503).json({ error: 'not_configured' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('lead delivery failed', err && err.message);
    return res.status(502).json({ error: 'delivery_failed' });
  }
}

async function deliver(lead, note, req) {
  let any = false;

  // Lead goes to Rechat when RECHAT_LEAD_CHANNEL_ID is set.
  if (process.env.RECHAT_LEAD_CHANNEL_ID || process.env.RECHAT_PLAN_CHANNEL_ID) {
    await rechatLead(lead, note, req);
    any = true;
  }

  // Generic JSON webhook (Zapier, Make, Pipedream, a mail relay...). Receives the lead plus
  // `notify_to` and, for the plan form, `send_plan_to` and `plan_url` so it can send the emails.
  if (process.env.LEAD_WEBHOOK_URL) {
    const r = await fetch(process.env.LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...lead,
        note,
        notify_to: process.env.NOTIFY_EMAIL || 'tbomboir@gmail.com',
        send_plan_to: lead.form_source === 'open-book-plan' ? lead.email : null,
        plan_url: lead.form_source === 'open-book-plan' ? `${process.env.SITE_URL || ''}/downloads/open-book-plan.pdf` : null,
      }),
    });
    if (!r.ok) throw new Error('webhook ' + r.status);
    any = true;
  }
  return any;
}

// Rechat Lead Capture API (documented at help.rechat.com > Lead Capture API Docs):
// POST https://api.rechat.com/leads/channels/{lead_channel}/webhook
// The lead channel id is both the endpoint id and the auth key, so it lives in an env var.
async function rechatLead(lead, note, req) {
  // The plan form can have its own lead channel (RECHAT_PLAN_CHANNEL_ID) so a Rechat Flow can email only those leads.
  const channel = (lead.form_source === 'open-book-plan' && process.env.RECHAT_PLAN_CHANNEL_ID) || process.env.RECHAT_LEAD_CHANNEL_ID;
  const [first, ...rest] = lead.name.split(/\s+/);
  const payload = {
    first_name: first,
    ...(rest.length ? { last_name: rest.join(' ') } : {}),
    email: lead.email,
    ...(lead.phone ? { phone_number: lead.phone } : {}),
    tag: [lead.form_source],
    lead_source: 'Website',
    note,
    referer_url: (req && req.headers && (req.headers.referer || req.headers.origin)) || undefined,
  };
  const r = await fetch(`https://api.rechat.com/leads/channels/${encodeURIComponent(channel)}/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error('rechat ' + r.status);
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
