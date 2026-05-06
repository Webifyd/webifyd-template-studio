# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository state

This repo is currently **pre-implementation**. The Next.js app described in the design doc does not exist yet — only legacy artifacts and design docs are checked in. Treat the design spec as the authoritative description of what is being built.

| Path | What it is | Status |
|---|---|---|
| `docs/superpowers/spec/2026-05-04-template-studio-content-engine-design.md` | Authoritative design for the new Next.js app | Source of truth for architecture |
| `DESIGN.md` | Webifyd brand/design system v1.0 | Source of truth for visual rules |
| `colors_and_type.css` | Design tokens (colors, fonts, borders, shadows, spacing) | Will be mirrored into `lib/design-tokens.ts` |
| `template-studio.html` | Legacy 1k+ line single-file editor (`html2canvas`, inline HTML templates, `DOMParser` selector binding, `localStorage` custom templates) | Being replaced — preserve color presets, full-size preview, single-PNG export, brand visual identity |
| `HTML Templates/` | The 4 social templates being migrated (Instagram 1080², LinkedIn landscape, Twitter wide, Story vertical, plus old variants) | Migrate to `templates/social/<id>/{Template.tsx,meta.ts,preview.png}` with no visual regression |
| `Assets/fonts/`, `Assets/logo/` | Brand fonts (Bricolage Grotesque, Space Mono, Instrument Serif) and logo | Move to `public/fonts/` when self-hosting in Phase 2 |

There is no remote; `git remote -v` is empty. Only one commit (`Initial Commit: Spec Document`).

## What is being built

A small internal Next.js 16 app (App Router, TypeScript strict) that takes `prompt + scenario + platform[]` and uses Anthropic Claude Sonnet 4.6 (via Vercel AI SDK with prompt caching) to (a) pick the best template per platform and (b) generate per-platform-tailored copy that streams into a 2×2 preview grid. Exports PNGs via `html-to-image` (replaces `html2canvas`). Single-user, basic-auth via `STUDIO_PASSWORD` env var. `localStorage` for history in MVP.

Read the design doc before any implementation work. The "Folder structure", "Extension points", and "What this architecture explicitly refuses" sections in §3 are load-bearing — do not invent a different structure.

## Architectural rules from the spec

- **Templates are three-file folders** under `templates/<category>/<id>/`: `meta.ts` (typed `TemplateMeta`), `Template.tsx` (React component receiving typed `slots`), `preview.png` (320×320 thumbnail). Auto-discovered by `templates/_registry.ts`. Do not introduce a runtime plugin loader.
- **Scenarios are single TypeScript files** under `scenarios/`. Auto-discovered. No DB-backed scenario authoring in MVP.
- **Slot vocabulary is fixed at six types**: `text`, `richText`, `paragraph`, `list`, `keyValue`, `image`. New types are additive; do not repurpose existing ones.
- **`image` slots are `aiFillable: false` in MVP** — upload-only. AI image generation (Flux/Ideogram) is Phase 2.
- **AI provider is wrapped** in `lib/ai/provider.ts` exposing one `generate({ system, prompt, schema?, cache?, stream? })` function. No code outside that file references Anthropic directly.
- **Two API routes only** for MVP: `POST /api/pick-template` (matchmaker, single call, structured output via Zod) and `POST /api/generate-copy` (per-platform copywriter, streamed, one call per platform fired in parallel from the client).
- **Brand voice lives in `lib/ai/voice.ts`** — single file, prompt-cached, contains voice rules + banned words + service catalog + tagline library + few-shot examples. Edit this to tighten generation; do not duplicate voice context elsewhere.
- **Validation is one-retry-max** in `lib/ai/validate.ts` (char limits, banned words, `richText` sanitized to `<br>`/`<em>` only via DOMPurify strict allowlist, `list` count/length, `image` always null from model). Never silently drop validation; if retry fails, surface warnings inline.
- **Storage abstraction**: `lib/storage/local.ts` (MVP `localStorage`) is swappable for a future `vercel-kv.ts` — calendar/Phase 3 work flips this single file.

## Brand discipline (mechanically enforced)

These are hard rules from `DESIGN.md` — violations should never reach a generated PNG or a UI component:

- **No `border-radius`. Ever.** Not on buttons, cards, inputs, images. The token `--radius: 0` in `colors_and_type.css` exists to make this enforceable.
- **Hard offset shadows only**: `Xpx Xpx 0px #0A0A0A`. No blur, no spread, no colored shadows.
- **Three fonts, three jobs**: Bricolage Grotesque (display), Space Mono (body/data/labels), Instrument Serif (italic only — taglines, accent words inside headlines via `<em>`). Body copy is always Space Mono. Instrument Serif upright is forbidden.
- **Letter-spacing**: negative on display (−2px to −3px), positive on ALL CAPS labels (2–4px).
- **Banned words in copy** (live in `voice.ts` banned-word list): `leverage`, `synergy`, `seamless`, `cutting-edge`, `end-to-end` (without irony).
- **Color roles**: Orange leads (hero/primary CTA — never as 10% tint), Cyan signals (live/active — never wallpaper), Black structures, Grey supports. Never pair Cyan background with Orange (signal collision).
- **Spacing is multiples of 8.** No exceptions.
- **Hover/active interaction pattern** (preserve in any new components): hover translates `−3px,−3px` and shadow grows; active snaps to `0,0` with no shadow. This is the "physical button" feel.

## Commands

There is no build system in this repo yet (no `package.json`, no `next.config.*`). Commands will be standard Next.js once scaffolded:

- Open the legacy editor: open `template-studio.html` directly in a browser (no server needed; pulls fonts and `html2canvas` from CDN).
- Open a single legacy template at exact dimensions: open the file under `HTML Templates/` directly (each is a self-contained HTML page sized to the target platform).

When the Next.js app is scaffolded, expected commands per the spec stack: `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck`. Update this section once `package.json` lands.

## Environment

- Single env var for MVP: `STUDIO_PASSWORD` (basic-auth middleware).
- Anthropic API key via Vercel AI SDK provider env (`ANTHROPIC_API_KEY`).
- Anthropic console hard cap: **$20/month** — set this when wiring the key. Cost tracker in app footer is part of the UX, not optional.

## What to preserve vs drop from `template-studio.html`

**Preserve in the new app:** color preset switching with primary/accent custom pickers; per-template "open full size" preview (iframe in new tab); single-platform PNG download; orange topbar / hard offset shadows / sharp corners visual identity.

**Drop:** the paste-HTML "Add Template" modal (replaced by dropping a folder under `templates/`); class-name field auto-detection (replaced by typed `meta.ts` slots).

## Today's date context

Today's date is 2026-05-05. The spec was authored 2026-05-04. The repo is one day old.
