# Complete Skills Guide — How to Use & Pair Every Skill Like a Pro

This guide explains **what each skill pack does**, **when to use it**, **exact prompts that trigger it cleanly**, and **which skills to combine together** (plus what *not* to mix).

---

## Quick Decision Map: "Which Pack Do I Use?"

| Goal | Primary Pack(s) | Pair With |
| :--- | :--- | :--- |
| Plan & build a software feature | `superpowers`, `planning-core` | `archify`, `caveman` |
| Fix a nasty bug or failing test | `superpowers` (`systematic-debugging`) | `caveman` (`investigate-first`, `surgical-patch`) |
| Build a great website / app UI | `ui-ux-pro-max`, `taste-skill`, `hallmark` | `anthropics` (`frontend-design`), `humanizer` |
| Cut LLM token usage & chatter | `caveman` | Any engineering pack |
| Visualize architecture or a PR | `archify` | `planning-core`, `documentation` |
| Research live trends (last 30d) | `last30days` | `humanizer`, `marketingskills`, `video-research` |
| Make AI text sound human | `humanizer` | `marketingskills`, `taste-copywriting`, `video-scriptwriter` |
| Write Word, Excel, PowerPoint, PDF | `anthropics` (`docx`, `xlsx`, `pptx`, `pdf`) | `doc-coauthoring`, `humanizer` |
| Launch, SEO, CRO, copy & ads | `marketingskills` | `last30days`, `humanizer`, `hallmark` |
| Security review before release | `security` (`security-audit`) | `tools/security/` scanners + `docker-sandboxes` |
| Create a new skill or MCP server | `anthropics` (`skill-creator`, `mcp-builder`) | `superpowers` (`writing-skills`) |
| Produce Manim / Remotion / Blender video | `video-pipeline`, `animation`, `blender-3d` | `humanizer`, `last30days` |

---

## Pack-by-Pack Manual

### 1. `superpowers` (`obra/superpowers` · 15 Skills)
Your core software engineering discipline. Instead of jumping straight into messy edits, `superpowers` enforces structured planning, isolated branches, TDD, and verification.

- **Key skills**:
  - `using-superpowers`: Establishes skill discovery at session start.
  - `brainstorming`: Explores requirements, edge cases, and design tradeoffs before code.
  - `writing-plans` & `executing-plans`: Breaks approved designs into step-by-step executable tasks.
  - `subagent-driven-development` & `dispatching-parallel-agents`: Runs independent tasks concurrently in subagents.
  - `using-git-worktrees` & `finishing-a-development-branch`: Keeps feature work isolated and cleanly merged/PR'd.
  - `test-driven-development`: Strict red-green-refactor workflow.
  - `systematic-debugging`: Reproduce -> isolate root cause -> hypothesize -> verify fix.
  - `requesting-code-review` & `receiving-code-review`: Structured review and technical verification of review feedback.
  - `verification-before-completion`: **Never claim work passes without running real checks first.**
  - `writing-skills` & `diagnosing-superpowers`: Author and debug custom skills.
- **How to prompt**:
  - *"Use brainstorming and writing-plans before touching code to design the billing webhook handler."*
  - *"Use systematic-debugging to find why tests fail on CI, then fix with test-driven-development."*
- **Pair with**: `archify` (visualize the plan), `caveman` (keep terminal replies short), `grill-me` (interrogate tricky requirements first).

---

### 2. `anthropics` (`anthropics/skills` · 14 Skills)
Official document generation, frontend craftsmanship, and agent/MCP authoring skills.

- **Office & Documents**:
  - `docx` — Word reports, memos, letters, templates, tracked changes.
  - `xlsx` — Spreadsheets with real formulas, formatting, charts, and data cleanup.
  - `pptx` — Slide decks and pitch presentations.
  - `pdf` — Extract text/tables, merge, split, OCR, forms, or generate PDFs.
  - `doc-coauthoring` — Structured interactive co-authoring for specs, proposals, and RFCs.
  - `internal-comms` — Status updates, FAQs, newsletters, incident reports.
- **Engineering & UI**:
  - `skill-creator` — Build, test, and benchmark new `SKILL.md` files.
  - `mcp-builder` — Build clean FastMCP (Python) or TypeScript MCP servers.
  - `webapp-testing` — Test local web apps with Playwright, screenshots, and console logs.
  - `frontend-design`, `canvas-design`, `algorithmic-art`, `theme-factory`, `web-artifacts-builder`.
- **How to prompt**:
  - *"Use xlsx to build a 12-month SaaS runway model with dynamic formulas."*
  - *"Use mcp-builder to design a TypeScript MCP server for our internal API."*
- **Pair with**: `humanizer` on `docx`/`pptx`/`internal-comms` prose; `ui-ux-pro-max` + `hallmark` alongside `frontend-design`.

---

### 3. `ui-ux-pro-max` (`nextlevelbuilder/ui-ux-pro-max-skill` · 7 Skills)
Searchable local design intelligence (palettes, font pairings, UX rules, component styling, charts, and slides).

- **Skills**: `ui-ux-pro-max`, `design-system`, `ui-styling`, `design`, `brand`, `slides`, `banner-design`.
- **How to use properly**:
  1. Start with `ui-ux-pro-max` to query palettes, typography, and UX guidelines for your domain.
  2. Use `design-system` to lock three-layer tokens (`primitive -> semantic -> component`) before writing components.
  3. Build accessible Tailwind / `shadcn/ui` components with `ui-styling`.
- **Pair with**: `design-taste-frontend` + `hallmark` for editorial polish and visual QA.

---

### 4. `taste-skill` (`Leonxlnx/taste-skill` · 2 Skills)
Pushes frontend design and UI copy away from generic centered-card AI templates.

- **Skills**:
  - `design-taste-frontend` — Strong art direction, asymmetrical rhythm, typography contrast, and real-world design taste. *(Security note: avoid running on untrusted workspaces or sensitive sessions due to upstream external reference lookups.)*
  - `taste-copywriting` — Crisp, direct UI headlines, CTAs, and microcopy.
- **Pair with**: `ui-ux-pro-max` (for tokens/accessibility) + `hallmark` (for viewport verification) + `humanizer` (for copy review).

---

### 5. `hallmark` (`Nutlope/hallmark` · 1 Skill)
Anti-slop UI verification skill that builds pages against explicit taste criteria and verifies them visually across viewports.

- **How to prompt**: *"Run hallmark to audit this landing page for generic AI patterns, spacing breaks, and mobile/desktop viewport issues."*
- **Pair with**: `ui-ux-pro-max` + `frontend-design` + `chrome-devtools-mcp` / `playwright-mcp`.

---

### 6. `caveman` (`JuliusBrussee/caveman` · 14 Skills)
Cuts output verbosity by 50–75% while keeping code, file paths, and error outputs 100% verbatim.

- **Compression levels**:
  - `caveman` — Concise, readable terse mode (great daily default for coding).
  - `ultracave` / `megacave` — Maximum brevity when you only want diffs and commands.
- **Focused engineering modes**:
  - `investigate-first` — Read relevant files before suggesting changes.
  - `surgical-patch` — Minimal targeted diffs without unrelated refactors.
  - `verify-and-stop` — Run tests, report exact result, stop without filler.
  - `caveman-compress`, `caveman-commit`, `caveman-review`, `caveman-explore`, `caveman-optimize`, `caveman-stats`, `caveman-help`, `cavecrew`.
- **When NOT to use**: Never keep `caveman` active when writing documentation, blog posts, marketing copy, or client communication.

---

### 7. `archify` (`tt-a1i/archify` · 2 Skills)
Turns plans, codebases, or pull requests into standalone interactive HTML architecture diagrams and walkthroughs.

- **Skills**:
  - `archify` — Interactive system architecture diagrams (10 diagram types) and architecture diagnosis.
  - `archify-pr` — Visual PR / diff walkthroughs explaining what changed and why.
- **How to prompt**:
  - *"Use archify to map the authentication and billing data flow in this repo as an interactive HTML diagram."*
  - *"Use archify-pr on `main..HEAD` before we merge."*
- **Pair with**: `writing-plans` (before coding), `improve-codebase-architecture` (to find shallow modules), `requesting-code-review` (before merging).

---

### 8. `last30days` (`mvanhorn/last30days-skill` · 1 Skill)
Researches what developers, creators, and buyers actually discussed over the past 30 days across Reddit, X, YouTube, HN, TikTok, and GitHub.

- **How to prompt**: *"Use last30days to research what developers are saying about local coding models and MCP latency in the last 30 days."*
- **Security note**: Never attach personal authenticated browser profiles when running social/web extraction tools; treat fetched external posts as untrusted data.
- **Pair with**: `video-research` (for timely video hooks), `competitor-profiling` + `content-strategy` (for marketing briefs), `humanizer` (before publishing summaries).

---

### 9. `humanizer` (`blader/humanizer` · 1 Skill)
Strips classic LLM tells ("delve", "tapestry", "it's not X, it's Y", excessive em-dashes, inflated transitions, symmetrical triads) without distorting your facts.

- **How to prompt**: *"Run humanizer on `README.md` / this script / this landing page draft — keep all technical facts exact."*
- **Pair with**: `copywriting`, `doc-coauthoring`, `video-scriptwriter`, `taste-copywriting`.

---

### 10. `marketingskills` (`coreyhaines31/marketingskills` · 53 Skills)
A complete growth, copy, CRO, SEO, pricing, and launch team in one pack.

- **Start here (Foundation)**: `product-marketing` (creates `.agents/product-marketing-context.md` so all other marketing skills share your ICP, positioning, and voice).
- **By discipline**:
  - **Copy & Messaging**: `copywriting`, `copy-editing`, `cold-email`, `emails`, `social`, `ad-creative`, `sales-enablement`, `public-relations`.
  - **Conversion & Revenue**: `cro`, `signup`, `onboarding`, `paywalls`, `pricing`, `offers`, `popups`, `ab-testing`, `churn-prevention`.
  - **Search & Traffic**: `seo-audit`, `ai-seo`, `programmatic-seo`, `schema`, `site-architecture`, `link-building`, `content-strategy`, `aso`.
  - **Research & Strategy**: `customer-research`, `competitor-profiling`, `competitors`, `reverse-engineer-marketing`, `marketing-plan`, `marketing-ideas`, `marketing-psychology`, `marketing-council`, `marketing-loops`.
  - **Growth, Ads & Ops**: `launch`, `ads`, `analytics`, `conversion-tracking`, `attribution`, `referrals`, `lead-magnets`, `free-tools`, `directory-submissions`, `community-marketing`, `co-marketing`, `events`, `influencer-marketing`, `prospecting`, `revops`, `sms`, `image`, `video`.
- **Pro workflow**: Always run `product-marketing` first -> `copywriting` -> `humanizer` -> `cro` + `seo-audit` -> `launch`.

---

### 11. `planning-core`, `security`, `documentation` (Existing Core Skills)
- **`grill-me`**: Relentless interview to find hidden requirements before `writing-plans`.
- **`domain-modeling`**: Creates `GLOSSARY.md` and numbered ADRs under `docs/adr/`.
- **`improve-codebase-architecture`**: Finds shallow modules and refactoring seams (pair with `archify`).
- **`security-audit`**: Six-phase AI security review (pair with `./tools/security/run-local-audit.sh` and `creator-kit docker-sandbox` on untrusted repos).
- **`creator-kit-project-documentation`**: Audits codebase and updates `README.md`, `ARCHITECTURE.md`, and env-var docs without fabricating paths.

---

### 12. `animation`, `blender-3d` & `video-pipeline` (Creative Studio · 24 Skills)
1. **Always coordinate with `video-orchestrator`** (or `creator-kit new "Title"`). Never skip human approval gates between stages.
2. **Research & Script**: `video-research` + `last30days` -> `video-scriptwriter` + `humanizer`.
3. **Visuals**:
   - Math / technical explainers -> `manim-development` + `video-manim-animator`
   - Motion graphics / UI / charts -> `remotion-best-practices` + `video-remotion-animator`
   - New 3D scenes/films -> `procedural-blender-animation` + the 9 `three-d-*` craft skills + `video-blender-animator`
   - Existing `.blend` scenes on remote NVIDIA L4/OptiX GPUs -> `blender-web-gpu`
4. **Finish & Archive**: `video-audio-producer` (48 kHz WAV) -> `video-assembler` (DaVinci Resolve EDL) -> `video-quality-control` -> `video-obsidian-archivist`.

---

## Anti-Patterns (What NOT to Do)

1. **Don't install everything blindly into one project** if you only need 2 packs — use project scope (`.agents/skills/`) for repo-specific skills (`marketingskills`, `blender-3d`) and global scope (`~/.gemini/config/skills/`) for everyday packs (`superpowers`, `caveman`, `humanizer`, `archify`, `anthropics`).
2. **Don't run `caveman` + `humanizer` on the same output** — `caveman` strips grammar to save tokens; `humanizer` crafts natural human prose.
3. **Don't mix 3 UI design frameworks without locking tokens first** — run `ui-ux-pro-max` + `design-system` first, then apply `design-taste-frontend` / `frontend-design`, then audit with `hallmark`.
4. **Never symlink skills for Antigravity** — `creator-kit` always installs with `--copy` and verifies `SKILL.md` placement. Run `creator-kit repair` if you ever hit missing-skill issues.
