// Static build: renders src/ + config.json into dist/. Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';

const cfg = JSON.parse(readFileSync('config.json', 'utf8'));
const { SHOW_PROMISES: PROM, SHOW_TESTIMONIALS: TEST, SHOW_PAST_CLIENT_LINE: PAST } = cfg;
const URL_ = cfg.siteUrl;
const TIM = '306-621-9030', TIM_TEL = 'tel:+13066219030';
const SPN = '306-641-4555', SPN_TEL = 'tel:+13066414555';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cta = (cls = 'pill solid big', label = 'Get the Open Book Plan') => `<a class="${cls}" href="#get-the-plan">${label}</a>`;

/* ---------- content ---------- */
const services = [
  ['A pricing plan you’ll understand.', 'A full market analysis plus a one-page summary we go through at your kitchen table. You’ll see why the price is what it is, not just the number.', 'Price'],
  ['A staging consultation.', 'A professional stager walks through your home: what to fix, what to leave alone, what to pack away. Your prep money goes where buyers notice it.', 'Price, less stress'],
  ['Professional photos, video, drone and floor plans.', 'Buyers usually see your home online first, so it needs to look its best there.', 'Price, time'],
  ['Your home’s own web page.', 'Every photo, the video, the floor plan and the neighbourhood in one link that’s easy to share.', 'Time'],
  ['The launch.', 'MLS® and REALTOR.ca, Facebook ads aimed at Saskatoon buyers, Boyes Group’s own channels and an email to our personal network.', 'Time'],
  ['The Friday update.', 'Every week: showings, buyer feedback and what it means, in plain language.', 'Less stress'],
  ['Every offer explained line by line.', 'Conditions, deposits and dates. You’ll understand it before you sign it.', 'Price, less stress'],
  ['Conditions through to closing.', 'We coordinate with the inspector, the appraiser and both lawyers for you.', 'Less stress'],
];

const promises = [
  ['You can leave if it isn’t working.', 'If you’re not happy with how we’re handling your sale, tell us, and we’ll release you from the listing. No penalty and no hard feelings. We’d rather earn your business every week than hold you to a contract.'],
  ['You’ll hear from us every Friday.', 'Every Friday by 5 pm you’ll get an update: showings, what buyers said, and what we think it means. Even on quiet weeks. Especially on quiet weeks.'],
  ['An honest price, backed by data.', 'We won’t give you a high number just to get your listing. We’ll show you the same sales we’re looking at and explain how we got to the price. If the market tells us something different once we’re listed, you’ll hear it from us first.'],
];

// [title, description, houses, condos]
const bonuses = [
  ['Pre-listing home inspection.', 'We find issues early, while you can still choose: fix it, price for it, or disclose it.', 'Included', 'Not included'],
  ['Staging consultation.', 'A professional stager shows you what to fix, what to leave alone and what to pack away.', 'Included', 'Photo-ready walkthrough with us'],
  ['“What Happens Next” binder.', 'A printed guide to your whole sale, from listing day to handing over the keys.', 'Included', 'Included'],
  ['Buy-and-sell timing plan.', 'Buying too? We line up both possession dates. No double mortgage, no weeks in a hotel.', 'Included', 'School-year sale timeline'],
  ['Saskatoon moving-day checklist.', 'SaskPower, SaskEnergy, City water, mail and address changes, in order.', 'Included', 'Included'],
  ['Condo documents on day one.', 'Bylaws, financials and reserve fund details ordered when we list, so conditions move quickly.', 'If it’s a condo', 'Included'],
];

const quotes = [
  ['Tim has been a delight to work with. He comes prepared and works hard. We appreciated his patience and friendliness as we discussed options.', 'Scott'],
  ['Tim was a great guy to have in your corner. Understands the ins and outs and is very knowledgeable realtor and one I would happily choose again.', 'Jordan'],
  ['He was patient, knowledgeable & thorough throughout the entire process and went above and beyond... always quick to respond to our many questions & made this stressful process truly enjoyable!', 'Megan'],
];

const means = [
  ['A teacher first.', 'Thirty years of explaining hard things simply. You’ll understand every offer, condition and date before you sign anything.'],
  ['Two Bomboirs on your sale.', 'Tim leads your sale and walks you through each decision. Spencer runs the launch and the ads. Questions get answered faster and showings get covered.'],
  ['Nothing behind closed doors.', 'The same data we’re looking at, a Friday update every week, and a promise you can leave.'],
  ['Selling from away.', 'E-signatures, planned showings and weekly updates for out-of-town parents selling a student condo, so you never need to make the drive.'],
  ['All of Saskatoon.', 'Citywide, with deep knowledge of the east side.'],
];
// feature-flag the promise-dependent line
const meansOut = PROM ? means : means.map(([t, b]) => t === 'Nothing behind closed doors.' ? [t, 'The same data we’re looking at and a Friday update every week.'] : [t, b]);

const steps = [
  ['Read the plan.', 'Get the Open Book Plan by email and skim it. Write down your questions.'],
  ['Sit down at your kitchen table.', 'We go through your price with the sales behind it, the plan, the promises and our fee, with the math shown. You don’t decide that day unless you want to.'],
  ['Get ready and launch.', 'Inspection, stager, photos, video and your home’s own page, then the launch on MLS®, REALTOR.ca and Facebook.'],
  ['Fridays, offers and closing.', 'An update every Friday, every offer explained line by line, and we coordinate everything through to possession day.'],
];
const stepsOut = PROM ? steps : steps.map(([t, b]) => t === 'Sit down at your kitchen table.' ? [t, 'We go through your price with the sales behind it, the plan and our fee, with the math shown. You don’t decide that day unless you want to.'] : [t, b]);

const faqAll = [
  ['What does it cost?', 'One fee for every home, tiered so the rate drops as the price goes up. Half goes to the agent who brings the buyer. Our half pays for everything in the plan, including the inspection and the stager, plus the brokerage and our time to closing. We’ll show you the exact numbers for your home at the kitchen table, with the math written out.'],
  ['Do I have to decide at the first meeting?', 'No. Take the plan home, read it over, and call either of us with questions. You need to understand it before you decide anything.'],
  ['What if I’m not happy once we’re listed?', 'Tell us, and we’ll release you from the listing. No penalty and no hard feelings. It’s the first of our three promises.', 'promises'],
  ['What if the pre-listing inspection finds something?', 'That’s the point of doing it early. You get to choose: fix it, price for it, or disclose it, before a buyer’s inspector finds it in the middle of a deal. We’ll talk through what disclosure means before the inspection is booked.'],
  ['I’m buying too. How do the dates work?', 'We map out both sides together: when to list, when to start looking, and how possession dates can line up. Financing questions like bridge loans go to your lender; we’ll make sure the dates make sense.'],
  ['We’re selling our child’s condo from out of town. Can you handle it?', 'Yes. Showings are planned around your student’s schedule, paperwork is signed electronically, and you get the Friday update. You won’t need to make the drive.'],
  ['We’re a year away. Is it too early to talk?', 'Not at all. Many families start with the plan and a price conversation a year out. No pitch, just the plan.'],
];
const faq = faqAll.filter((q) => q[2] !== 'promises' || PROM);

/* ---------- partials ---------- */
const field = (form, { label, name, type = 'text', req = false, ac = '', options, area = false }) => {
  const id = `${form}-${name}`;
  const a = `id="${id}" name="${name}"${ac ? ` autocomplete="${ac}"` : ''}${req ? ' required data-req aria-required="true"' : ''} aria-describedby="${id}-err"`;
  let ctl;
  if (options) ctl = `<select ${a}><option value="">Select one</option>${options.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`;
  else if (area) ctl = `<textarea ${a} rows="4"></textarea>`;
  else ctl = `<input ${a} type="${type}"${type === 'tel' ? ' inputmode="tel"' : ''}>`;
  return `<div class="field"><label for="${id}">${label}</label>${ctl}<div class="err" id="${id}-err" aria-live="polite"></div></div>`;
};
const hidden = (form, src) => `<input type="hidden" name="form_source" value="${src}"><div class="hp" aria-hidden="true"><label for="${form}-website">Leave this empty</label><input id="${form}-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>`;
const PRIV = 'We’ll only use your details to send the plan and answer your questions.';
const PRIV_PRIVACY = cfg.privacyPolicyExists ? ' <a href="/privacy">Privacy policy</a>.' : '<!-- TODO: add a link to /privacy once that page exists -->';

const navItems = [['The Plan', '#plan'], PROM && ['Promises', '#promises'], ['About', '#about'], ['Questions', '#faq']].filter(Boolean);

/* ---------- SEO ---------- */
const title = 'Sell Your Saskatoon Home · The Open Book Plan · Tim Bomboir';
const metaDesc = PROM
  ? 'Selling in Saskatoon? The Open Book Plan explains every step before you sign: an honest price, an update every Friday, and a promise you can leave.'
  : 'Selling in Saskatoon? The Open Book Plan explains every step before you sign: an honest price, an update every Friday, and every offer explained line by line.';
const ogDesc = PROM
  ? 'A teacher-turned-REALTOR® and his son, at Boyes Group Realty. Eight services, three promises, no pressure.'
  : 'A teacher-turned-REALTOR® and his son, at Boyes Group Realty. Eight services, no pressure.';
const ogTitle = 'The Open Book Plan: Selling Your Saskatoon Home, Explained';
const ld = [
  { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Tim Bomboir', telephone: '+1-306-621-9030', email: 'tbomboir@gmail.com', url: URL_,
    address: { '@type': 'PostalAddress', streetAddress: '714 Duchess Street', addressLocality: 'Saskatoon', addressRegion: 'SK', postalCode: 'S7K 0R3', addressCountry: 'CA' },
    areaServed: 'Saskatoon', parentOrganization: { '@type': 'Organization', name: 'Boyes Group Realty Inc.' } },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];

/* ---------- page ---------- */
const html = `<!DOCTYPE html>
<html lang="en-CA" class="nojs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(metaDesc)}">
<link rel="canonical" href="${URL_}">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL_}">
<meta property="og:image" content="${URL_}images/og-open-book-plan.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${URL_}images/og-open-book-plan.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="images/hero.jpg" media="(min-width:801px)">
<link rel="preload" as="image" href="images/hero-mobile.jpg" media="(max-width:800px)">
<link rel="stylesheet" href="styles.css">
<style>@media (max-width:800px){.slide{background:linear-gradient(rgba(2,3,15,.55),rgba(2,3,15,.62)),var(--img-m) center/cover no-repeat}}</style>
<script type="application/ld+json">${JSON.stringify(ld[0])}</script>
<script type="application/ld+json">${JSON.stringify(ld[1])}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header>
  <a class="logo" href="#top"><img src="images/logo-white.png" alt="Tim Bomboir, REALTOR — Boyes Group Realty Inc." width="922" height="199"></a>
  <nav class="main" aria-label="Main">${navItems.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <div class="head-right">
    <a class="tel" href="${TIM_TEL}">${TIM}</a>
    <a class="pill head-btn" href="#get-the-plan">Get the Open Book Plan</a>
  </div>
</header>

<main id="main">
<div class="hero" id="top">
  <div class="slide" style="--img:url(images/hero.jpg);--img-m:url(images/hero-mobile.jpg)"></div>
  <div class="slide" style="--img:url(images/hero-2.jpg);--img-m:url(images/hero-2-mobile.jpg)"></div>
  <!-- Placeholder for the Tim and Spencer photo/video: /images/tim-spencer.jpg (not supplied yet). The hero keeps the two crossfading photos until then. -->
  <p class="eyebrow fade">Selling in Saskatoon · The Open Book Plan</p>
  <h1 class="fade">Selling your home shouldn’t feel like a test you didn’t study for.</h1>
  <p class="sub fade">The Open Book Plan walks you through every step of your sale, so you understand each decision before you make it. You get a price with the reasoning shown, a realistic timeline, and as little stress as we can manage.</p>
  <div class="btn-row fade">
    <a class="pill big" href="#get-the-plan">Get the Open Book Plan</a>
    <a class="pill big ghost" href="${TIM_TEL}">Call or text Tim: ${TIM}</a>
  </div>
  <p class="small fade">Tim and Spencer Bomboir · Bomboir Real Estate Team · Boyes Group Realty Inc.</p>
</div>

<section class="panel first" id="plan" aria-labelledby="plan-h">
  <div class="wrap">
    <h2 id="plan-h" class="fade">Eight things every listing gets.</h2>
    <p class="lead fade">Each one is there for a reason: a better price, a reasonable timeline, or less stress for you.</p>
    <div class="cards">
${services.map(([t, b, tag], i) => `      <article class="card fade"><span class="num">0${i + 1}</span><h3>${t}</h3><p>${b}</p><span class="tag">${tag}</span></article>`).join('\n')}
    </div>
    <div class="callouts">
      <div class="callout fade"><strong>Selling an apartment condo?</strong>The staging consultation becomes a photo-ready walkthrough with us, room by room, before the photographer arrives.</div>
      <div class="callout fade"><strong>Selling from out of town?</strong>Showings planned around your student’s schedule, e-signatures so you never make the drive, and a listing timed to the end of the school year.</div>
    </div>
    <div class="after fade">${cta()}</div>
  </div>
</section>
${PROM ? `
<section class="panel soft on-soft" id="promises" aria-labelledby="prom-h">
  <div class="wrap">
    <h2 id="prom-h" class="fade">Three Open Book Promises.</h2>
    <p class="lead fade">No fine print to find later. Here’s what we commit to, in plain words.</p>
    <div class="cards three">
${promises.map(([t, b], i) => `      <article class="card fade"><span class="num">0${i + 1}</span><h3>${t}</h3><p>${b}</p></article>`).join('\n')}
    </div>
    <p class="fine fade" style="margin-top:28px">These promises are part of your listing agreement with Boyes Group Realty Inc. We’ll go through the exact wording together before you sign.</p>
  </div>
</section>` : '<!-- Promises section hidden: set SHOW_PROMISES to true in config.json after broker sign-off -->'}

<section class="panel navy" id="get-the-plan" aria-labelledby="gtp-h">
  <div class="wrap plan-grid">
    <div>
      <h2 id="gtp-h" class="fade">Read the whole plan before we meet.</h2>
      <p class="lead fade">Get the Open Book Plan by email: what we do, what’s included at no cost to you, ${PROM ? 'our three promises, ' : ''}and a short checklist for when we sit down together. No homework. Just skim it.</p>
      <form data-form="open-book-plan" class="fade" action="#" method="post">
        ${field('a', { label: 'Name', name: 'name', req: true, ac: 'name' })}
        ${field('a', { label: 'Email', name: 'email', type: 'email', req: true, ac: 'email' })}
        ${field('a', { label: 'Phone (optional, if you’d rather talk)', name: 'phone', type: 'tel', ac: 'tel' })}
        ${field('a', { label: 'Your home’s address (optional)', name: 'address', ac: 'street-address' })}
        ${field('a', { label: 'Property type', name: 'property_type', options: ['House', 'Townhouse or duplex', 'Apartment condo'] })}
        ${field('a', { label: 'When are you thinking of selling?', name: 'timeline', options: ['Next 3 months', '3 to 6 months', '6 to 12 months', 'More than a year', 'Just learning'] })}
        ${hidden('a', 'open-book-plan')}
        <div class="form-msg"></div>
        <div><button class="pill big" type="submit">Send me the plan</button></div>
        <p class="fine">${PRIV}${PRIV_PRIVACY}</p>
        <p class="fine">The plan arrives in your inbox right away. Tim or Spencer may follow up once to ask if you have questions. No pressure, no newsletter unless you ask for one.</p>
      </form>
    </div>
    <aside class="side-note fade"><strong>Rather just talk?</strong>Call or text Tim at <a href="${TIM_TEL}">${TIM}</a> or Spencer at <a href="${SPN_TEL}">${SPN}</a>.</aside>
  </div>
</section>

<section class="panel" id="bonuses" aria-labelledby="bon-h">
  <div class="wrap">
    <h2 id="bon-h" class="fade">Included at no cost to you.</h2>
    <p class="lead fade">We pay for these before your home is even listed, because they lead to a better price with fewer surprises.</p>
    <table class="btable fade">
      <caption class="hp">Open Book Bonuses for houses and apartment condos</caption>
      <thead><tr><th scope="col">Bonus</th><th scope="col">Houses</th><th scope="col">Apartment condos</th></tr></thead>
      <tbody>
${bonuses.map(([t, b, h, c]) => `        <tr><th scope="row"><strong>${t}</strong>${b}</th><td>${h}</td><td>${c}</td></tr>`).join('\n')}
      </tbody>
    </table>
    <div class="bcards">
${[['Houses', 2], ['Apartment condos', 3]].map(([name, idx]) => `      <article class="card fade"><h3>${name}</h3><ul>
${bonuses.map((r) => `        <li><strong>${r[0]}</strong>${r[1]}<span>${r[idx]}</span></li>`).join('\n')}
      </ul></article>`).join('\n')}
    </div>
    <p class="fine fade" style="margin-top:24px">Houses means detached and attached homes, including townhouses and duplexes. Condo documents may carry a fee from the management company; we’ll tell you before we order.</p>
    <div class="after fade">${cta()}</div>
  </div>
</section>
${TEST ? `
<section class="panel soft on-soft" id="proof" aria-labelledby="proof-h">
  <div class="wrap">
    <h2 id="proof-h" class="fade">In our clients’ words.</h2>
    <div class="quotes">
${quotes.map(([q, n]) => `      <blockquote class="fade"><p>“${esc(q)}”</p><footer>— ${n}</footer></blockquote>`).join('\n')}
    </div>
    ${PAST ? '<p class="past fade">Want to hear it from someone we’ve worked with? Just ask, and we’ll put you in touch.</p>' : ''}
  </div>
</section>` : '<!-- Testimonials hidden: set SHOW_TESTIMONIALS to true in config.json after written web permission -->'}

<section class="panel" id="about" aria-labelledby="about-h">
  <div class="wrap">
    <h2 id="about-h" class="fade">A teacher first. A family team always.</h2>
    <div class="people" style="margin-top:36px">
      <div class="person fade">
        <div class="ph" data-placeholder="/images/tim.jpg" role="img" aria-label="Tim Bomboir, REALTOR®">Photo of Tim coming soon</div>
        <h3>Tim Bomboir.</h3>
        <p>I spent 30 years in education as a teacher and a school administrator. I found out my real calling wasn’t only teaching students. It was helping families make one of the biggest decisions of their lives with confidence. Five years and 34 transactions later at Boyes Group Realty, I still work the way I taught. I explain it first, and you decide. You’ll never sign something you don’t understand. I’m a husband, a dad and a grandpa, and family comes first for me. I’ll treat your family’s move the same way.</p>
      </div>
      <div class="person fade">
        <div class="ph" data-placeholder="/images/spencer.jpg" role="img" aria-label="Spencer Bomboir, REALTOR®">Photo of Spencer coming soon</div>
        <h3>Spencer Bomboir.</h3>
        <p>Spencer is Tim’s son and the other half of the Bomboir Real Estate Team. He brings a background in sales and marketing to your launch, your listing page and your Facebook ads. Two of us on your sale means faster answers and showings that get covered.</p>
      </div>
    </div>
    <h3 class="sub-h fade">What that means for you</h3>
    <ul class="means">
${meansOut.map(([t, b]) => `      <li class="fade"><strong>${t}</strong>${b}</li>`).join('\n')}
    </ul>
    <p class="contact-line fade">Tim: <a href="${TIM_TEL}">${TIM}</a> · <a href="mailto:tbomboir@gmail.com">tbomboir@gmail.com</a> · Spencer: <a href="${SPN_TEL}">${SPN}</a> · <a href="mailto:bomboirs@gmail.com">bomboirs@gmail.com</a></p>
  </div>
</section>

<section class="panel soft on-soft" id="faq" aria-labelledby="faq-h">
  <div class="wrap">
    <h2 id="faq-h" class="fade">From first chat to handing over the keys.</h2>
    <ol class="steps" style="margin-top:36px">
${stepsOut.map(([t, b]) => `      <li class="fade"><strong>${t}</strong>${b}</li>`).join('\n')}
    </ol>
    <div class="fade">${cta()}</div>
    <div class="faq">
      <h3 class="sub-h fade">Questions sellers ask</h3>
${faq.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
    </div>
  </div>
</section>

<section class="panel navy" aria-labelledby="close-h">
  <div class="wrap">
    <h2 id="close-h" class="fade">Thinking about selling, even a year from now?</h2>
    <p class="lead fade">Read the plan first. When you’re ready, we’ll walk you through it at your kitchen table. No pitch, just the plan.</p>
    <div class="btn-row band-btns fade">
      <a class="pill big" href="#get-the-plan">Get the Open Book Plan</a>
      <a class="pill big ghost" href="${TIM_TEL}">Call or text Tim: ${TIM}</a>
    </div>
  </div>
</section>

<section class="panel" id="valuation" aria-labelledby="val-h">
  <div class="wrap">
    <h2 id="val-h" class="fade">Just want a number first?</h2>
    <p class="lead fade">Tell us about your home and we’ll get back to you with a market-based estimate built from real local sales, with the reasoning behind it, the way our Property Report Card lays it out.</p>
    <form data-form="home-valuation" class="fade" action="#" method="post">
      ${field('b', { label: 'Name', name: 'name', req: true, ac: 'name' })}
      ${field('b', { label: 'Email', name: 'email', type: 'email', req: true, ac: 'email' })}
      ${field('b', { label: 'Phone (optional)', name: 'phone', type: 'tel', ac: 'tel' })}
      ${field('b', { label: 'Property address', name: 'address', req: true, ac: 'street-address' })}
      ${field('b', { label: 'Anything we should know?', name: 'message', area: true })}
      ${hidden('b', 'home-valuation')}
      <div class="form-msg"></div>
      <div><button class="pill solid big" type="submit">Request my valuation</button></div>
      <p class="fine">${PRIV}${PRIV_PRIVACY}</p>
    </form>
  </div>
</section>

<section class="panel soft buyers last" aria-labelledby="buy-h">
  <div class="wrap">
    <h2 id="buy-h" class="fade">Buying, not selling?</h2>
    <p class="lead fade">The same approach works on the other side: we explain it first, and you decide. Call Tim, or start with the buyer guides at skhomereport.com.</p>
    <div class="btn-row fade">
      <a class="pill solid big" href="${TIM_TEL}">Call Tim</a>
      <a class="pill line big" href="https://skhomereport.com/buyers/" rel="noopener">Buyer guides</a>
    </div>
  </div>
</section>
</main>

<footer class="site">
  <div class="wrap">
    <p>Bomboir Real Estate Team · Boyes Group Realty Inc. · 714 Duchess Street, Saskatoon, SK S7K 0R3</p>
    <p>Tim Bomboir: <a href="${TIM_TEL}">${TIM}</a> · <a href="mailto:tbomboir@gmail.com">tbomboir@gmail.com</a> · Spencer Bomboir: <a href="${SPN_TEL}">${SPN}</a> · <a href="mailto:bomboirs@gmail.com">bomboirs@gmail.com</a></p>
    <p>© 2026 Tim Bomboir</p>
    <p>REALTOR® and MLS® are trademarks controlled by The Canadian Real Estate Association (CREA).</p>
    ${cfg.privacyPolicyExists ? '<p><a href="/privacy">Privacy policy</a></p>' : '<!-- TODO: add a footer link to /privacy once that page exists (tell Tim) -->'}
  </div>
</footer>

<div class="sticky" aria-hidden="true">
  <a class="pill solid" href="#get-the-plan">Get the plan</a>
  <a class="pill ghost" href="${TIM_TEL}">Call Tim</a>
</div>

<script src="app.js" defer></script>
</body>
</html>
`;

/* ---------- output ---------- */
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
cpSync('src/styles.css', 'dist/styles.css');
cpSync('src/app.js', 'dist/app.js');
cpSync('images', 'dist/images', { recursive: true });
if (existsSync('downloads')) cpSync('downloads', 'dist/downloads', { recursive: true });
console.log('built dist/index.html', { PROM, TEST, PAST });
