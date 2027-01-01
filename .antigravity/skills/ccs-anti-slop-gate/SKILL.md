---
name: ccs-anti-slop-gate
description: Pre-ship Anti-AI-Slop, UI/UX, and responsive quality gate tailored to CraftEgon Corporate Services (CCS) under DESIGN.md.
---

# CCS Anti-Slop & UI Craft Gate

Use alongside existing in-repo skills (`.agents/skills/ui-ux-audit` and `.agents/skills/ux-decisions-audit`) before any PR or public build.

## 1. Brand & Aesthetic Lock (`DESIGN.md` Authority)
- Preserve `DESIGN.md` (Modern Institutional & Sovereign Advisory, `ENERGY 1 / RHYTHM 2 / MOTION 1`) — never override with dark generic SaaS templates or heavy WebGL/animation bundles.
- Core tokens ([tokens.css](../../../assets/css/tokens.css)): Deep Slate-Navy `#0F1F24`, Forest Emerald `#165B44`, Archival Off-White `#F7F8F5`, White `#FFFFFF`, Sage Tint `#EBF1ED`, Antique Brass accent `#8F6A28` / `#6E501A`.
- Font triad: `Plus Jakarta Sans` (headings/UI), `Inter` (body), `JetBrains Mono` (statutory codes, tables, indices).

## 2. Mandatory Pre-Ship Anti-Slop Checklist
1. **No AI Filler Copy:** Reject empty phrases ("Unlock potential", "Seamless synergy", "In today's fast-paced world"). Write concrete Indian corporate/regulatory scope copy.
2. **Zero Fabricated Social Proof or Claims:** Never invent testimonials, client counts, turnarounds, fake API connectors, or unverified legal/pricing stats.
3. **Zero Rendered Template Leaks:** Strip `/* sanitized */` inside backtick template literals, raw `#hash` URL fragments in labels, and awkward LLM em dashes (`—`) in SEO metadata/headings.
4. **Responsive & Touch Geometry (`360px`/`390px` & `1440px`):**
   - `0px` horizontal overflow across viewports.
   - Interactive buttons, tabs, filter chips, checkboxes, radios, and footer/modal close controls maintain `>= 44x44px` hit targets.
   - Prefer crisp `2`- or `3`-column wrap grids over narrow mobile carousels that clip label text mid-word.
   - Maintain single crisp `:focus-within` rings (avoid double focus borders inside pill containers).
5. **Minimal Asset & Dependency Footprint:** Reuse native HTML/CSS/Vanilla JS and inline SVGs; do not install CSS/UI bloat or background daemons on the 8 GB host.

## 3. Required Gate Commands
- `npm run build && npm run test:build`
- `npm test && npm run test:seo-a11y`
