// Automated checks for the concept brand guidelines. Node built-ins only.
// Run: node tests/check.mjs   (exit code 1 on any failure)
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (cond, label) => { cond ? pass++ : fail++; if (!cond) console.log('FAIL:', label); };

/* WCAG contrast, recomputed independently of the generator */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function lum(h) {
  const [r, g, b] = rgb(h).map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const pages = ['index.html', 'zolva.html', 'ondelle.html', 'vantrek.html'];
const html = {};
for (const p of pages) {
  ok(existsSync(join(root, p)), `${p} exists`);
  html[p] = readFileSync(join(root, p), 'utf8');
  ok(/concept/i.test(html[p]), `${p} labelled concept`);
  ok((html[p].match(/concept/gi) || []).length >= 3, `${p} concept label repeated (>=3)`);
  ok(!/https?:\/\//i.test(html[p]), `${p} has no external URLs`);
  ok(!/<img\b/i.test(html[p]), `${p} uses no raster/AI imagery (<img>)`);
  ok(/<meta name="viewport"/.test(html[p]), `${p} responsive viewport`);
  // SVG validity basics: balanced tags, viewBox, accessible name
  const svgs = html[p].match(/<svg\b[^>]*>[\s\S]*?<\/svg>/g) || [];
  ok(svgs.length >= 3, `${p} has >=3 inline SVGs (found ${svgs.length})`);
  ok((html[p].match(/<svg\b/g) || []).length === (html[p].match(/<\/svg>/g) || []).length, `${p} svg tags balanced`);
  for (const [i, s] of svgs.entries()) {
    ok(/viewBox="[\d.\s-]+"/.test(s), `${p} svg#${i} has viewBox`);
    ok(/role="img"/.test(s) && /aria-label="[^"]+"/.test(s), `${p} svg#${i} has role=img + aria-label`);
    ok(!/<image\b|<script\b/.test(s), `${p} svg#${i} contains no image/script`);
  }
}
const css = readFileSync(join(root, 'styles.css'), 'utf8');
ok(!/https?:\/\/|@import|url\(/i.test(css), 'styles.css has no external references');
ok(/@media print/.test(css), 'styles.css is print-friendly');

for (const p of pages.slice(1)) {
  const page = html[p];
  // palette consistency: guideline table hex == CSS token value
  const tokens = [...page.matchAll(/data-token="(\w+)" data-hex="(#[0-9A-F]{6})"/g)];
  ok(tokens.length === 6, `${p} lists 6 palette colours (found ${tokens.length})`);
  for (const [, name, hex] of tokens)
    ok(page.includes(`--${name}:${hex};`), `${p} CSS token --${name} matches guideline ${hex}`);
  // contrast pairs: recomputed, >= 4.5, displayed value accurate
  const pairs = [...page.matchAll(/data-fg="(#[0-9A-F]{6})" data-bg="(#[0-9A-F]{6})" data-ratio="([\d.]+)"/g)];
  ok(pairs.length === 6, `${p} lists 6 contrast pairs (found ${pairs.length})`);
  for (const [, fg, bg, shown] of pairs) {
    const r = ratio(fg, bg);
    ok(r >= 4.5, `${p} contrast ${fg} on ${bg} = ${r.toFixed(2)} >= 4.5`);
    ok(Math.abs(r - Number(shown)) < 0.01, `${p} displayed ratio ${shown} matches computed ${r.toFixed(2)}`);
  }
  // required guideline sections + applications
  for (const s of ['Strategy one-pager', 'Logo system', 'Clearspace', 'Minimum sizes', 'Misuse',
    'Colour', 'Typography', 'Voice', 'Applications', 'Business card', 'App icon',
    'Email header', 'Social templates', 'trademark'])
    ok(page.toLowerCase().includes(s.toLowerCase()), `${p} includes "${s}"`);
  for (const v of ['primary lockup', 'stacked lockup', 'icon only', 'mono black', 'mono white'])
    ok(page.toLowerCase().includes(v), `${p} logo variant "${v}"`);
}
ok(existsSync(join(root, 'README.md')), 'README.md exists');
ok(existsSync(join(root, 'server.mjs')), 'server.mjs exists');
ok(existsSync(join(root, '.gitignore')), '.gitignore exists');

console.log(`\n${pass} passed, ${fail} failed (${pass + fail} checks)`);
process.exit(fail ? 1 : 0);
