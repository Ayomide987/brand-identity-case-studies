# Brand Identity Case Studies — Concept Lab

**Author:** Ayomide Titus Alonge, Ibadan, Nigeria
**Track:** Branding & graphic design (Portfolio Lab #10)
**Status: CONCEPT.** All three brands below are invented for this lab. They are
not client work, not live businesses, and no trademark clearance search has
been done. They exist to prove identity-design process end to end.

## The three concept identities

| Brand | Sector | Idea in one line |
|---|---|---|
| **Zolva Pay** | Fintech / payments for African SMEs | Transfer confirmation at market speed; Z-mark built from a payment arrow |
| **Ondelle Skin** | Premium skincare / beauty | Quiet, ingredient-literate ritual; layered-arc mark, restraint as luxury |
| **Vantrek Logistics** | Logistics / delivery | Proof as the product; V-as-road mark for livery and tracking UI |

Names are invented words chosen to be pronounceable, ownable in principle, and
free of category clichés ("glow", "swift", "express"). Each guidelines page
gives the full naming rationale.

## Process: strategy before visuals

1. **Audience + positioning first.** Each identity starts with a one-pager:
   who it serves, the gap it fills, personality, naming rationale. No shapes
   until the strategy can be said in one sentence.
2. **Mark from geometry.** Every logo is hand-built SVG (rects, paths,
   circles on a 64-unit grid) — no AI-generated imagery, no stock, no copied
   trade dress. That keeps marks crisp at any size and fully explainable:
   I can redraw each one and say why every element is there.
3. **System, not a logo.** Primary/stacked/icon lockups, mono versions,
   clearspace, minimum sizes, misuse examples, colour with computed WCAG
   contrast, typography, voice, and applications.
4. **Generated from one data source.** `generate.mjs` holds each brand's
   tokens once and emits the guidelines pages, so CSS variables, palette
   tables, CMYK approximations and contrast ratios cannot drift apart.
5. **Checked automatically.** `tests/check.mjs` recomputes every contrast
   ratio independently and verifies palette/CSS consistency, SVG validity
   and accessibility labels, concept labelling, and zero external URLs.

## What each identity proves

- **Zolva** — designing for trust + speed in a crowded fintech category;
  tabular numerals, confirmation states, app-screen application.
- **Ondelle** — premium restraint: serif display, packaging hierarchy,
  ingredient transparency as a brand device.
- **Vantrek** — identity at vehicle/signage scale: high-visibility colour,
  livery, wayfinding, monospace tracking codes.

## How to view

```bash
node generate.mjs        # regenerate pages from brand data (optional)
node server.mjs          # then open http://localhost:4173/
node tests/check.mjs     # run the automated checks
```

Or open `index.html` directly in a browser. Zero dependencies, no CDN,
system font stacks only, print-friendly CSS (guidelines print cleanly).

## Real brand work (separate from these concepts)

These concepts sit alongside real brands I have built and run — King Prime
Unity (digital agency), Afrprint (print-on-demand), Zavaris Security
Technologies, and Ayanfe (couples app) — which are covered as shipped /
in-build projects elsewhere in my portfolio. Nothing in this folder should be
read as work for those or any other client.

## Limitations

- Concept only: no client, no market testing, no sales data.
- **Trademark clearance not done** for any name or mark, in any class/market.
- Typography uses system font stacks; production equivalents are named per
  brand but not licensed here.
- CMYK values are mathematical approximations from sRGB, not press proofs.
- Applications are HTML/CSS/SVG mocks, not photography or print samples.

## Production next steps (if a concept were adopted)

1. Trademark + company-name clearance search per market and class; domain
   and social-handle checks.
2. License production fonts; redraw marks as final vector masters (AI/EPS/PDF).
3. Colour proofing: Pantone matching, print proofs on real substrates
   (carton, vinyl livery, card stock).
4. Accessibility audit with real users; app-icon and signage legibility tests
   at real sizes/distances.
5. Full brand book PDF + asset library with naming/versioning rules.

## Interview talking points

- Why strategy precedes visuals, and how the one-pager constrained each mark.
- How the Zolva Z doubles as a confirmation arrow; how Vantrek's V is a road
  converging to a delivery point; why Ondelle avoids beauty clichés.
- Why accent colours are restricted (amber/lime/gold fail as body text on
  white — the computed contrast table shows exactly where each colour may sit).
- How generating guidelines from one token source prevents the classic
  "PDF says one hex, website uses another" drift.
- What I would do next with a real client: clearance, licensing, proofs,
  user testing — and what would change after each.
