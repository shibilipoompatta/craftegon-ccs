# ARCHITECTURE MANIFEST — CraftEgon Corporate Services (CCS)

**Entity:** CraftEgon LLP (`LLPIN: ACO-0239`) — CraftEgon Corporate Services (`ccs.craftegon.com`)  
**Detected Vertical:** Vertical #3 — **Websites, UI/UX & Digital Products** *(secondary: Vertical #4 — Legal Tech & Compliance)*  
**Design Authority:** [DESIGN.md](./DESIGN.md) (`#0F1F24` / `#165B44` / `#F7F8F5` Institutional Light Palette, `Plus Jakarta Sans` / `Inter` / `JetBrains Mono`)  
**Host Safety Profile:** Windows 11 · Intel i3 / 8 GB RAM · Zero-bloat, zero new `npm` / `pip` dependencies, zero background daemons.

---

## 1. Active Components & Tooling

| Component | Location | Role |
|---|---|---|
| **Static Web & Bundle Generator** | `index.html`, `services/`, `verticals/`, `bundles/`, `conversion/`, `knowledge/`, `legal/`, `scripts/build-public.js` | Static-first HTML5/CSS3/ES6+ frontend compiled into Cloudflare Pages artifact `dist-public/` |
| **Edge Functions & Routes** | `functions/api/v1/enquiries.js`, `functions/api/v1/portal/*.js`, `_headers`, `_redirects`, `robots.txt`, `sitemap.xml` | Fail-closed Cloudflare Pages API routes and security headers |
| **Existing UI/UX Skills** | `.agents/skills/ui-ux-audit/`, `.agents/skills/ux-decisions-audit/` | Installed automated UI & UX heuristic audit references |
| **Modular Antigravity Skills** | `.antigravity/skills/ccs-anti-slop-gate/SKILL.md`, `.antigravity/skills/legal-citation-print-guard/SKILL.md` | Pre-ship Anti-AI-Slop gate, `DESIGN.md` enforcement, Indian statutory citation rules, and `@media print` guidance |
| **Verification & Compliance Suite** | `scripts/test-*.js`, `scripts/validate-phase-2-registry.js`, `.github/workflows/ccs-foundation-ci.yml` | Automated links, orphans, SEO, schemas, Kerala bundles, chat engine, form fallbacks, E2E & smoke verification |

---

## 2. Protected Infrastructure & Split-Plane Deployment Boundary
- **Tier 1 — Public Edge Showcase & Lead Plane (`dist-public/` + `functions/api/v1/enquiries.js`, `functions/api/v1/health.js`, `functions/api/v1/ai/query.js`, `functions/api/chat.js`):** Deployed to Cloudflare Pages (`ccs.craftegon.com`). Excludes all private portal/admin HTML (`portal/`, `admin/`), internal pricing registers (`data/pricing.json`), and gated edge portal handlers (`functions/api/v1/portal/*`).
- **Tier 2 — Private Client & Admin Application Plane (`src/backend/`, `portal/`, `admin/`, `functions/api/v1/portal/*`):** Must only be enabled behind verified authentication (`PORTAL_JWT_SECRET` >= 32 chars or Cloudflare Access RS256 JWKS) + bound D1/R2 storage (`DB`, `VAULT_BUCKET`, `VAULT_UPLOAD_SECRET`) + matching schema migrations.
- **GitHub & Branches:** Remote `origin` (`https://github.com/shibilipoompatta/craftegon-ccs.git`), branch `main` untouched; work isolated to `feat/autonomous-ui-ux-10-of-10` without auto-merging or deploying.
- **Cloudflare Pages Config:** `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `functions/api/v1/*.js`.
- **Governance & Secret Boundaries:** `DESIGN.md`, `README.md`, `assets/js/config.js` (strict `isStatic: true` guard on monolithic backend routes while decoupling live `/api/v1/enquiries` edge intake, `advertising.enabled: false`), `data/pricing.json` (`54` owner-approved records excluded from `dist-public/`), `scripts/validate-phase-2-registry.js` (`0 / 153` pending external practitioner sign-off).
- **External Ecosystem Pipelines:** Video (`render_from_spec.py`), `n8n` webhooks, and `TOOLORA_STUDIO` Drive/Sheets paths reside outside this web repo and remain untouched.

---

## 3. Reference-Only Patterns (No Clones / No Installs)
- `ui-ux-pro-max-skill`, `taste-skill`, `huashu-design` — Typography/layout inspiration constrained to `DESIGN.md` (`ENERGY 1 / RHYTHM 2 / MOTION 1`).
- `promptfoo/promptfoo` — Evaluation structure reference; executed natively via zero-bloat `scripts/test-phase-5-ai.js` and `scripts/test-chat-engine.js`.
- `BerriAI/litellm`, `NVIDIA/auto-ontology` — Gateway & grounding architectural references only (runtime remains fail-closed static in public builds).

---

## 4. SILENT / NOT REQUIRED (Muted to Protect RAM, Disk & Context)
All non-applicable modules, heavy installs, and unused sub-agents remain strictly inactive (zero clones, zero `npm`/`pip` installs, zero background processes): `mattpocock/skills`, `sickn33/agentic-awesome-skills`, `Graphify-Labs/graphify`, `DietrichGebert/ponytail`, `RTK`, `tt-a1i/archify`, `stablyai/orca`, `paperclipai/paperclip`, `deepseek-ai/deepseek-harness`, `karpathy/autoresearch`, `morluto/rea`, `codebase-memory-mcp`, `openwiki`, `OmniRoute`, `claude-mem`, `modelcontextprotocol/servers`, `firecrawl`, `browser-use`, `langfuse`, `ComposioHQ/composio`, `oat`, `daisyui`, `shadcn/ui`, `mrdoob/three.js`, `anime.js`, `GSAP`, `hyperframes`, `remotion`, `manim`, `stickman-video-director`, `PopostAI/popost`, `MoneyPrinterTurbo`, `gemini-youtube-automation`, `video-shotcraft`, `openfilm`, `narrator-ai-cli-skill`, `Orkas-VideoStudio`, `youtube-automation-agent`, `FFmpeg`, `ComfyUI`, `FramePack`, `AniSora`, `ToonCrafter`, `WhisperX`, `Blender`, `reportlab`, and unrelated Vertical #1/#2/#5/#6 tooling (`QuizEgon`, `NIEG`).
