// Generates the three concept brand-guidelines pages + index from one data
// source, so palette tokens, contrast ratios and CMYK values can never drift
// between the CSS and the printed guidelines. Zero dependencies.
// Run: node generate.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = dirname(fileURLToPath(import.meta.url));

/* ---------- colour maths (WCAG 2.1 relative luminance) ---------- */
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function luminance(h) {
  const [r, g, b] = hexRgb(h).map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function cmyk(h) {
  let [r, g, b] = hexRgb(h).map(v => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return '0 / 0 / 0 / 100';
  const f = v => Math.round(((1 - v - k) / (1 - k)) * 100);
  return `${f(r)} / ${f(g)} / ${f(b)} / ${Math.round(k * 100)}`;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- brand data: all three names are invented for this lab ---------- */
const BRANDS = [
  {
    id: 'zolva', name: 'Zolva', suffix: 'PAY', sector: 'Fintech / payments for African SMEs',
    tagline: 'Money that moves at market speed.',
    audience: 'Market traders, small distributors and service SMEs in West Africa who take bank transfers all day but lose sales to slow confirmation, failed POS transactions and messy end-of-day reconciliation.',
    positioning: 'The payments partner built for how African SMEs actually trade: instant transfer confirmation, one balance across channels, and reconciliation a shop owner can finish in five minutes — not a bank app shrunk to fit a phone.',
    personality: ['Fast', 'Plain-spoken', 'Dependable', 'Proudly local'],
    naming: '“Zolva” is an invented word: the Z gives it shelf standout in an app drawer full of soft fintech names, the open “-va” ending is easy to say across Nigerian languages, and it carries no dictionary baggage. “Pay” is a descriptor, not part of the legal name, so the brand can grow into lending or payroll without renaming.',
    colors: [
      ['ink', 'Zolva Ink', '#0B1F2A', 'Primary text, dark surfaces'],
      ['primary', 'Flow Teal', '#007A6E', 'Primary brand, buttons, links'],
      ['accent', 'Market Amber', '#F2A900', 'Highlights, confirmation moments — never body text on white'],
      ['paper', 'Paper', '#F7FAF9', 'Backgrounds'],
      ['muted', 'Slate', '#3D5563', 'Secondary text'],
      ['white', 'White', '#FFFFFF', 'Text on teal/ink, cards'],
    ],
    pairs: [['ink', 'paper'], ['white', 'primary'], ['primary', 'paper'], ['ink', 'accent'], ['muted', 'paper'], ['white', 'ink']],
    type: {
      display: '"Avenir Next", "Segoe UI", system-ui, sans-serif',
      body: 'system-ui, "Segoe UI", Roboto, sans-serif',
      production: 'License Inter (open licence) or Satoshi for production; tabular numerals are mandatory for amounts.',
      rules: 'Headlines sentence case, tight tracking. Amounts always tabular figures with the currency code before the number (NGN 12,500). Never letterspace body copy.',
    },
    voice: {
      headline: 'Transfer confirmed. Before your customer reaches the door.',
      caption: 'Friday rush? Zolva confirms transfers in seconds, so the queue keeps moving. #SME',
      error: 'That transfer has not landed yet. We are still watching for it — do not release the goods until you see “Confirmed”.',
    },
    application: 'app',
  },
  {
    id: 'ondelle', name: 'Ondelle', suffix: 'SKIN', sector: 'Premium skincare / beauty',
    tagline: 'Quiet skin. Considered ritual.',
    audience: 'Women 28–45 with disposable income who have outgrown 12-step routines and influencer-led brands; they buy fewer, better products and read ingredient lists.',
    positioning: 'A calm, ingredient-literate skincare house: short formulas, honest percentages on the front of the pack, and a ritual measured in minutes — premium through restraint, not gold foil.',
    personality: ['Calm', 'Precise', 'Warm', 'Unshowy'],
    naming: '“Ondelle” is invented from “onde” (wave, for the layered ritual and the arc in the mark) with a soft “-elle” ending that signals beauty without using “glow”, “pure” or any other category cliché that cannot be owned.',
    colors: [
      ['ink', 'Espresso', '#2B211C', 'Primary text'],
      ['primary', 'Clay', '#8C4A2F', 'Primary brand, buttons'],
      ['accent', 'Pale Gold', '#C9A227', 'Fine rules, seals — text only on Espresso'],
      ['paper', 'Bone', '#FBF6EF', 'Backgrounds, packaging'],
      ['muted', 'Taupe', '#5C4A3F', 'Secondary text'],
      ['white', 'White', '#FFFFFF', 'Text on Clay/Espresso'],
    ],
    pairs: [['ink', 'paper'], ['white', 'primary'], ['primary', 'paper'], ['ink', 'accent'], ['muted', 'paper'], ['white', 'ink']],
    type: {
      display: 'Georgia, "Times New Roman", serif',
      body: 'system-ui, "Segoe UI", Roboto, sans-serif',
      production: 'License a high-contrast serif such as Canela or Fraunces (open licence) for display; keep body in a neutral grotesque.',
      rules: 'Display serif for headlines and pack fronts only. Ingredient percentages set in body sans, never italic. Generous line-height (1.6+) is part of the brand.',
    },
    voice: {
      headline: 'Three products. Nothing your skin did not ask for.',
      caption: 'Niacinamide 10%, stated on the front — because you should not need a magnifier to trust us.',
      error: 'That shade is out of stock. Join the list and we will write once, when it returns. No weekly reminders.',
    },
    application: 'packaging',
  },
  {
    id: 'vantrek', name: 'Vantrek', suffix: 'LOGISTICS', sector: 'Logistics / delivery',
    tagline: 'On the road. On the record.',
    audience: 'E-commerce sellers and regional distributors who need same/next-day delivery with proof: live tracking they can forward to a customer, and a delivery record that settles disputes.',
    positioning: 'The courier that treats proof as the product: every parcel photographed, timed and signed for, so “my order never came” becomes a link, not an argument.',
    personality: ['Direct', 'Accountable', 'Energetic', 'No-excuses'],
    naming: '“Vantrek” fuses “van” with “trek” — the vehicle and the journey in one invented, pronounceable word. The V doubles as a road converging to a point, which is the mark. It avoids “express/fast/swift”, the three most crowded words in logistics.',
    colors: [
      ['ink', 'Asphalt', '#101828', 'Primary text, vehicle livery base'],
      ['primary', 'Route Blue', '#175CD3', 'Primary brand, tracking UI'],
      ['accent', 'Signal Lime', '#B6E34A', 'Visibility accents, status — text only on Asphalt'],
      ['paper', 'Fog', '#F6F8FB', 'Backgrounds'],
      ['muted', 'Steel', '#344054', 'Secondary text'],
      ['white', 'White', '#FFFFFF', 'Text on blue/asphalt'],
    ],
    pairs: [['ink', 'paper'], ['white', 'primary'], ['primary', 'paper'], ['ink', 'accent'], ['muted', 'paper'], ['white', 'ink']],
    type: {
      display: '"Helvetica Neue", Arial, system-ui, sans-serif',
      body: 'system-ui, "Segoe UI", Roboto, sans-serif',
      production: 'License Archivo Expanded / Barlow Condensed for livery and wayfinding; both have open-licence routes.',
      rules: 'Display type uppercase, tight leading, for vehicles and signage. Tracking codes in a monospace stack. Never set paragraphs in the display face.',
    },
    voice: {
      headline: 'Delivered 14:02. Photographed. Signed. Done.',
      caption: 'Your customer does not need to call you. Send them the tracking link — it answers everything.',
      error: 'We could not reach the address at 13:40. The rider is nearby until 14:10 — tap to share a live location.',
    },
    application: 'vehicle',
  },
];

/* ---------- hand-built SVG marks: pure geometry, no imagery ---------- */
// Each mark is drawn on a 64x64 grid from rects/paths/circles only.
function markPaths(id, c1, c2) {
  if (id === 'zolva') return `
    <rect x="6" y="6" width="52" height="52" rx="14" fill="${c1}"/>
    <path d="M18 20 H46 L30 38 H46 V44 H18 L34 26 H18 Z" fill="${c2}"/>
    <circle cx="46" cy="20" r="3.5" fill="${c2}"/>`;
  if (id === 'ondelle') return `
    <circle cx="32" cy="32" r="26" fill="none" stroke="${c1}" stroke-width="3"/>
    <path d="M14 40 Q32 18 50 40" fill="none" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 46 Q32 32 44 46" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="24" r="3.5" fill="${c2}"/>`;
  return `
    <rect x="6" y="6" width="52" height="52" rx="10" fill="${c1}"/>
    <path d="M16 18 L32 46 L48 18 H39 L32 31 L25 18 Z" fill="${c2}"/>
    <rect x="29.5" y="38" width="5" height="8" fill="${c1}"/>`;
}
const tok = (b, name) => b.colors.find(c => c[0] === name)[2];

function logoSVG(b, variant) {
  const ink = tok(b, 'ink'), primary = tok(b, 'primary'), accent = tok(b, 'accent'), paper = tok(b, 'paper');
  const label = `${b.name} ${variant} logo (concept)`;
  if (variant === 'icon')
    return `<svg viewBox="0 0 64 64" role="img" aria-label="${label}">${markPaths(b.id, primary, b.id === 'ondelle' ? accent : '#FFFFFF')}</svg>`;
  if (variant === 'mono-black')
    return `<svg viewBox="0 0 64 64" role="img" aria-label="${label}">${markPaths(b.id, '#000000', '#FFFFFF')}</svg>`;
  if (variant === 'mono-white')
    return `<svg viewBox="0 0 64 64" role="img" aria-label="${label}"><rect width="64" height="64" fill="${ink}"/>${markPaths(b.id, '#FFFFFF', ink)}</svg>`;
  const word = `<text x="0" y="0" font-family="${esc(b.type.display)}" font-size="30" font-weight="700" fill="${ink}">${b.name}</text>
    <text x="1" y="17" font-family="${esc(b.type.body)}" font-size="10.5" letter-spacing="4.5" fill="${primary}">${b.suffix}</text>`;
  if (variant === 'stacked')
    return `<svg viewBox="0 0 150 128" role="img" aria-label="${label}"><g transform="translate(43,0)">${markPaths(b.id, primary, b.id === 'ondelle' ? accent : '#FFFFFF')}</g><g transform="translate(28,92)" text-anchor="middle"><text x="47" y="0" font-family="${esc(b.type.display)}" font-size="28" font-weight="700" fill="${ink}">${b.name}</text><text x="47" y="16" font-family="${esc(b.type.body)}" font-size="9.5" letter-spacing="4" fill="${primary}">${b.suffix}</text></g></svg>`;
  // primary horizontal lockup
  return `<svg viewBox="0 0 232 64" role="img" aria-label="${label}">${markPaths(b.id, primary, b.id === 'ondelle' ? accent : '#FFFFFF')}<g transform="translate(76,36)">${word}</g></svg>`;
}
function clearspaceSVG(b) {
  return `<svg viewBox="0 0 300 150" role="img" aria-label="${b.name} clearspace diagram: keep one x-height of the mark empty on all sides (concept)">
    <rect x="10" y="10" width="280" height="130" fill="none" stroke="${tok(b, 'primary')}" stroke-dasharray="5 5"/>
    <text x="18" y="30" font-size="13" fill="${tok(b, 'muted')}">x</text><text x="272" y="30" font-size="13" fill="${tok(b, 'muted')}">x</text>
    <g transform="translate(48,43) scale(0.95)">${markPaths(b.id, tok(b, 'primary'), b.id === 'ondelle' ? tok(b, 'accent') : '#FFFFFF')}</g>
    <text x="128" y="82" font-family="${esc(b.type.display)}" font-size="30" font-weight="700" fill="${tok(b, 'ink')}">${b.name}</text></svg>`;
}

/* ---------- applications, mocked in HTML/CSS/SVG ---------- */
function sectorApplication(b) {
  if (b.application === 'app') return `
    <figure class="mock"><figcaption>App screen — transfer confirmation (concept mock)</figcaption>
    <div class="phone"><div class="phone-top">${logoSVG(b, 'icon')}<span>Zolva Pay</span></div>
      <p class="phone-label">Today’s confirmed transfers</p><p class="phone-amount">NGN 184,500</p>
      <ul class="phone-list"><li><span>Transfer · A. Bello</span><strong class="ok">Confirmed</strong></li>
      <li><span>POS · Counter 2</span><strong class="ok">Confirmed</strong></li>
      <li><span>Transfer · pending</span><strong>Watching…</strong></li></ul>
      <button type="button">Reconcile today</button></div></figure>`;
  if (b.application === 'packaging') return `
    <figure class="mock"><figcaption>Packaging — carton + jar label (concept mock)</figcaption>
    <div class="pack-row"><div class="carton">${logoSVG(b, 'stacked')}<p>Niacinamide Serum</p><p class="pack-pct">10% · 30 ml</p></div>
    <div class="jar"><div class="jar-lid"></div>${logoSVG(b, 'icon')}<p>Ondelle</p><p class="pack-pct">10%</p></div></div></figure>`;
  return `
    <figure class="mock"><figcaption>Vehicle livery + depot signage (concept mock)</figcaption>
    <div class="van" role="img" aria-label="Vantrek delivery van side livery (concept)"><div class="van-body">${logoSVG(b, 'primary')}<p>On the road. On the record.</p></div><div class="van-cab"></div><div class="wheel w1"></div><div class="wheel w2"></div></div>
    <div class="signage">${logoSVG(b, 'icon')}<span>VANTREK DEPOT 04 — DROP-OFF →</span></div></figure>`;
}
function applications(b) {
  const social = [
    [b.voice.headline, 'Template A · statement'],
    [b.tagline, 'Template B · brand line'],
    [`${b.name} — ${b.sector.split('/')[0].trim()}`, 'Template C · announcement'],
  ].map(([t, cap], i) => `<figure class="mock social s${i}"><div class="social-art">${logoSVG(b, 'icon')}<p>${esc(t)}</p></div><figcaption>${cap} (concept)</figcaption></figure>`).join('');
  return `
  <div class="mock-grid">
    <figure class="mock"><figcaption>Business card — front / back (concept mock)</figcaption>
      <div class="card-front">${logoSVG(b, 'primary')}<p>${b.tagline}</p></div>
      <div class="card-back">${logoSVG(b, 'icon')}<p><strong>Ayomide Titus Alonge</strong><br>Brand Designer · Ibadan, Nigeria<br>hello@example.invalid</p></div></figure>
    <figure class="mock"><figcaption>App icon (concept mock)</figcaption>
      <div class="appicon">${logoSVG(b, 'icon')}</div><p class="appicon-name">${b.name}</p></figure>
    <figure class="mock wide"><figcaption>Email header (concept mock)</figcaption>
      <div class="email-head">${logoSVG(b, 'primary')}<span>${b.tagline}</span></div>
      <p class="email-body">Hello — here is your update, in plain language, with the one action that matters first.</p></figure>
    ${sectorApplication(b)}
  </div>
  <h3>Social templates</h3><div class="mock-grid">${social}</div>`;
}

/* ---------- page template ---------- */
function brandPage(b) {
  const vars = b.colors.map(([n, , hex]) => `--${n}:${hex};`).join('');
  const swatches = b.colors.map(([n, label, hex, use]) => `
    <tr data-token="${n}" data-hex="${hex}"><td><span class="swatch" style="background:${hex}"></span>${label}</td>
    <td><code>${hex}</code></td><td>${hexRgb(hex).join(' / ')}</td><td>${cmyk(hex)}</td><td>${esc(use)}</td></tr>`).join('');
  const pairRows = b.pairs.map(([f, bg]) => {
    const r = contrast(tok(b, f), tok(b, bg));
    return `<tr data-fg="${tok(b, f)}" data-bg="${tok(b, bg)}" data-ratio="${r.toFixed(2)}">
      <td><span class="pair-chip" style="background:${tok(b, bg)};color:${tok(b, f)}">Aa ${f} on ${bg}</span></td>
      <td>${r.toFixed(2)} : 1</td><td>${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'FAIL'}</td></tr>`;
  }).join('');
  const misuse = [
    ['transform:scaleX(1.5)', 'Do not stretch or condense'],
    ['transform:rotate(-14deg)', 'Do not rotate'],
    ['filter:hue-rotate(120deg)', 'Do not recolour'],
    ['opacity:.35', 'Do not fade / place on low-contrast ground'],
  ].map(([style, cap]) => `<figure class="misuse"><div style="${style}">${logoSVG(b, 'icon')}</div><figcaption>✕ ${cap}</figcaption></figure>`).join('');

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${b.name} — Concept Brand Guidelines | Ayomide Titus Alonge</title>
<meta name="description" content="Concept brand identity case study: ${b.name}, ${esc(b.sector)}. Invented brand, not client work.">
<link rel="stylesheet" href="styles.css"><style>:root{${vars}--display:${b.type.display};--body:${b.type.body};}</style></head>
<body>
<header class="top"><a href="index.html">← All concept identities</a><span class="concept-badge">CONCEPT — invented brand, not client work</span></header>
<main>
<section class="hero">${logoSVG(b, 'primary')}<h1>${b.name} <span>${b.suffix}</span></h1>
<p class="sector">${esc(b.sector)} · Concept case study</p><p class="tagline">“${b.tagline}”</p></section>

<section><h2>1 · Strategy one-pager</h2>
<div class="cols"><div><h3>Audience</h3><p>${esc(b.audience)}</p></div>
<div><h3>Positioning</h3><p>${esc(b.positioning)}</p></div>
<div><h3>Personality</h3><p>${b.personality.join(' · ')}</p><h3>Naming rationale</h3><p>${esc(b.naming)}</p></div></div>
<p class="note">Trademark note: “${b.name}” was invented for this concept lab. No trademark clearance search has been done; clearance in each market/class is a production step before any real use.</p></section>

<section><h2>2 · Logo system</h2>
<div class="logo-grid">
<figure>${logoSVG(b, 'primary')}<figcaption>Primary lockup</figcaption></figure>
<figure>${logoSVG(b, 'stacked')}<figcaption>Stacked lockup</figcaption></figure>
<figure class="icon-cell">${logoSVG(b, 'icon')}<figcaption>Icon only</figcaption></figure>
<figure class="icon-cell">${logoSVG(b, 'mono-black')}<figcaption>Mono black</figcaption></figure>
<figure class="icon-cell dark">${logoSVG(b, 'mono-white')}<figcaption>Mono white on ink</figcaption></figure>
</div>
<div class="cols"><figure>${clearspaceSVG(b)}<figcaption>Clearspace = x (height of the mark’s counter) on all sides</figcaption></figure>
<div><h3>Minimum sizes</h3><ul><li>Primary lockup: 96 px digital / 28 mm print</li>
<li>Icon only: 20 px digital / 6 mm print</li><li>Below minimum, use the icon alone — never shrink the lockup</li></ul></div></div>
<h3>Misuse</h3><div class="misuse-grid">${misuse}</div></section>

<section><h2>3 · Colour</h2>
<table><thead><tr><th>Colour</th><th>Hex</th><th>RGB</th><th>CMYK approx.</th><th>Use</th></tr></thead><tbody>${swatches}</tbody></table>
<h3>Text contrast pairs (WCAG 2.1, computed)</h3>
<table><thead><tr><th>Pair</th><th>Ratio</th><th>Level</th></tr></thead><tbody>${pairRows}</tbody></table>
<p class="note">Every approved text pair above is ≥ 4.5 : 1 (AA). Accent colours are for highlights and large elements unless paired as shown.</p></section>

<section><h2>4 · Typography</h2>
<p class="type-display">Display — ${b.tagline}</p>
<p class="type-body">Body — Clear, honest information set for reading: prices, ingredients, tracking codes and instructions must survive a small screen in bright sun.</p>
<ul><li>Display stack: <code>${esc(b.type.display)}</code></li><li>Body stack: <code>${esc(b.type.body)}</code></li>
<li>Production: ${esc(b.type.production)}</li><li>${esc(b.type.rules)}</li></ul></section>

<section><h2>5 · Voice &amp; tone</h2>
<div class="cols"><div><h3>Headline</h3><p class="voice">“${esc(b.voice.headline)}”</p></div>
<div><h3>Social caption</h3><p class="voice">“${esc(b.voice.caption)}”</p></div>
<div><h3>Error message</h3><p class="voice">“${esc(b.voice.error)}”</p></div></div></section>

<section><h2>6 · Applications</h2>${applications(b)}</section>
</main>
<footer>Concept identity by Ayomide Titus Alonge, Ibadan, Nigeria — portfolio lab. Invented brand; not client work; no trademark clearance done.</footer>
</body></html>`;
}

function indexPage() {
  const cards = BRANDS.map(b => `<article class="brand-card" style="--primary:${tok(b, 'primary')};--ink:${tok(b, 'ink')};--paper:${tok(b, 'paper')};--display:${b.type.display}">
    ${logoSVG(b, 'primary')}<h2>${b.name}</h2><p class="sector">${esc(b.sector)}</p><p>“${b.tagline}”</p>
    <p>${esc(b.positioning.split(':')[0])}.</p><a href="${b.id}.html">Open concept guidelines →</a></article>`).join('');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brand Identity Case Studies (Concept) | Ayomide Titus Alonge</title>
<meta name="description" content="Three invented concept brand identities — fintech, skincare, logistics — with full guidelines. Portfolio lab, not client work.">
<link rel="stylesheet" href="styles.css"></head><body>
<header class="top"><span>Ayomide Titus Alonge · Portfolio Lab #10</span><span class="concept-badge">CONCEPT — invented brands, not client work</span></header>
<main><section class="hero"><h1>Brand Identity Case Studies</h1>
<p>Three concept identities, built strategy-first: audience and positioning before a single shape was drawn. Every mark is hand-built SVG geometry — no AI imagery, no copied trade dress — so each system is crisp at any size and explainable in an interview.</p></section>
<div class="brand-grid">${cards}</div>
<section><h2>How to read these</h2><p>Each guidelines page covers strategy, logo system with clearspace/minimum-size/misuse rules, colour with computed WCAG contrast, typography, voice, and applications mocked in HTML/CSS/SVG. Names are invented; trademark clearance has not been done and is listed as a production step.</p></section>
</main><footer>Concept work by Ayomide Titus Alonge, Ibadan, Nigeria. Real brand work (King Prime Unity, Afrprint, Zavaris, Ayanfe) is referenced in the README.</footer>
</body></html>`;
}

for (const b of BRANDS) writeFileSync(join(OUT, `${b.id}.html`), brandPage(b));
writeFileSync(join(OUT, 'index.html'), indexPage());
console.log(`Generated index.html + ${BRANDS.map(b => b.id + '.html').join(', ')}`);
