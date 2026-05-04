# Template Studio — Content Engine Design

**Status:** Draft for review
**Date:** 2026-05-04
**Owner:** Shafeer (shafeer@webifyd.com)
**Repo target:** new repo `webifyd-template-studio` (separate from `Design-System`)

---

## 1. Context

The current `template-studio.html` (in `Design-System/`) is a 1,057-line single-file editor: it lets the user pick one of four Webifyd social templates (Instagram square, LinkedIn landscape, Twitter wide, Story vertical), edit text/colors, and export a PNG via `html2canvas`. Templates are inline HTML strings; field bindings use CSS selectors against a `DOMParser` tree; custom templates persist in `localStorage`.

It works, but it has hit its ceiling:

- Adding more templates inflates the single file (already 1k+ lines with 4 templates).
- There is no AI assistance — every headline is hand-written.
- There is no way to render across all platforms simultaneously from one source.
- The "templates as HTML strings" pattern is brittle (selectors silently break on class renames).
- Brand rules from `CLAUDE.md` are honor-system, not enforced.

We want a small internal app that:

1. Holds a **library of templates** organized by category.
2. Lets the user enter a **prompt + scenario** and have AI pick the best template per requested platform.
3. Has AI **write per-platform-tailored copy** (LinkedIn ≠ Twitter ≠ Story voice).
4. Renders all chosen platforms **side-by-side**, allows manual override per platform, exports PNGs.
5. Is **modular** — easy to add new template categories (email header, YouTube thumbnail, web banner) and new features (calendar, batch export, drag-drop) later without rewrites.

This document is the design for that app. It does not specify implementation steps — that comes next via the writing-plans skill.

---

## 2. Goals and non-goals

### Goals (MVP)

- Replace the existing `template-studio.html` workflow with a Next.js internal app deployed to Vercel.
- Migrate the 4 existing templates to the new architecture with no visual regression.
- Ship AI-assisted, per-platform copy generation.
- Make adding a new template a 5-minute, single-folder operation.
- Keep brand discipline mechanically enforced (design tokens, banned words, char limits).

### Non-goals (MVP — explicitly deferred)

- Content calendar / scheduling.
- Direct publishing to Buffer / Meta / LinkedIn / X APIs.
- AI image generation (the slot type exists; the integration is Phase 2).
- Multi-user authentication, RBAC, or audit logs.
- Multi-language copy.
- A UI for adding/editing scenarios (TS files only in MVP).
- A visual template editor inside the app.

These are all designed *into* the architecture as extension points, not built.

---

## 3. Architecture

### 3.1 Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict)
- **UI primitives:** shadcn/ui where useful, hand-built where Webifyd brand requires (no border-radius, hard offset shadows)
- **AI:** Vercel AI SDK calling Anthropic Claude Sonnet 4.6 (`claude-sonnet-4-6`), with prompt caching
- **Hosting:** Vercel (free tier sufficient for MVP)
- **Auth:** Basic-auth Next.js middleware, single `STUDIO_PASSWORD` env var
- **Storage (MVP):** browser `localStorage` for drafts and generation history
- **Storage (Phase 3):** Vercel KV or Postgres when calendar arrives
- **Snapshotting:** `html-to-image` (replaces `html2canvas`)

### 3.2 Folder structure

```
webifyd-template-studio/
├── app/
│   ├── page.tsx                       # main editor screen
│   ├── api/
│   │   ├── pick-template/route.ts     # AI matchmaker
│   │   ├── generate-copy/route.ts     # per-platform copywriter (streaming)
│   │   └── (future: schedule, publish, render-batch)
│   └── layout.tsx
│
├── templates/                         # ★ extension point: drop new template folder here
│   ├── _registry.ts                   # auto-discovers all templates at build time
│   ├── social/
│   │   ├── instagram-services-grid/
│   │   │   ├── Template.tsx
│   │   │   ├── meta.ts
│   │   │   └── preview.png
│   │   ├── linkedin-split-card/
│   │   ├── twitter-stats/
│   │   └── story-vertical/
│   ├── email/                         # empty in MVP
│   ├── youtube/                       # empty in MVP
│   ├── web-banner/                    # empty in MVP
│   └── presentation/                  # empty in MVP
│
├── scenarios/                         # ★ extension point: drop new scenario file here
│   ├── _registry.ts
│   ├── service-announcement.ts
│   ├── hot-take.ts
│   ├── case-study.ts
│   ├── tip-of-the-day.ts
│   ├── hire-post.ts
│   └── company-intro.ts
│
├── lib/
│   ├── ai/
│   │   ├── provider.ts                # AI SDK wrapper, model abstraction
│   │   ├── matchmaker.ts              # prompt + scenario → best template per platform
│   │   ├── copywriter.ts              # template + prompt → typed slots
│   │   ├── voice.ts                   # Webifyd voice system prompt (cached)
│   │   └── validate.ts                # char limits, banned words, HTML safety
│   ├── render/
│   │   ├── snapshot.ts                # single-template PNG snapshot
│   │   └── batch.ts                   # ★ Phase 2 stub: multi-platform ZIP
│   ├── storage/
│   │   ├── local.ts                   # MVP: localStorage for history/drafts
│   │   └── (future: vercel-kv.ts)     # Phase 3 swap-in
│   ├── design-tokens.ts               # locked colors, fonts, spacing, shadows
│   └── types.ts                       # TemplateMeta, Scenario, Slot types
│
├── components/
│   ├── editor/                        # right-rail slot editors
│   ├── preview/
│   │   ├── PlatformPreview.tsx        # one template, sandboxed render
│   │   └── PreviewGrid.tsx            # all chosen platforms in a grid
│   ├── library/                       # template + scenario pickers
│   ├── prompt/                        # prompt input + scenario chooser + platform multiselect
│   ├── history/                       # left-drawer generation history
│   └── ui/                            # shadcn primitives
│
├── middleware.ts                      # basic-auth gate
├── public/fonts/                      # Webifyd local TTFs (Bricolage, Space Mono, Instrument Serif)
└── styles/globals.css                 # imports tokens from design-tokens.ts
```

### 3.3 Extension points (designed in, not built)

| Future feature | How it slots in |
|---|---|
| New template category (email, YouTube, banner) | Add `templates/[category]/[id]/` folder — auto-discovered |
| New scenario | Add `scenarios/[id].ts` file — auto-discovered |
| Content calendar | Add `app/calendar/` route + swap `lib/storage/local.ts` for `vercel-kv.ts` |
| Batch ZIP export | Implement `lib/render/batch.ts` (file already there as a stub) |
| Drag-drop slot reordering | Add `dnd-kit` to existing slot rendering — no architectural change |
| Direct publishing | New `app/api/publish/[platform]/route.ts` |
| AI image generation | Add `lib/ai/image.ts`; flip `aiFillable: true` on `image` slots |
| Multi-language | `lib/i18n/` + `lang` parameter on copywriter |
| Live brand-rule linter | Move `lib/ai/validate.ts` into the editor as React hook |
| Swap AI provider | Edit `lib/ai/provider.ts` — everything else untouched |
| Multi-user auth | Replace middleware basic-auth with Clerk via Vercel Marketplace |

### 3.4 What this architecture explicitly refuses

To keep MVP simple, the design intentionally avoids:

1. **Runtime plugin loading.** Templates and scenarios are TypeScript files, imported normally. No dynamic plugin manifest, no sandboxing.
2. **A database in MVP.** `localStorage` is enough for drafts and history when there is one user on one machine. Database arrives with calendar.
3. **A complex auth system.** One password, one user. Clerk/Auth0 only when multi-user actually exists.

---

## 4. Template & scenario data model

### 4.1 A template is three files

**`templates/social/instagram-services-grid/meta.ts`**

```ts
import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'instagram-services-grid',
  category: 'social',
  platform: 'instagram',
  label: 'Instagram — Services Grid',
  dimensions: { w: 1080, h: 1080 },

  intent: ['awareness', 'announce'],
  density: 'medium',                    // low | medium | high
  tags: ['hero', 'services', 'grid'],

  compatibleScenarios: ['service-announcement', 'company-intro', 'capabilities'],

  slots: {
    tag:      { type: 'text',     label: 'Tag Badge',  maxChars: 24 },
    headline: { type: 'richText', label: 'Headline',   maxChars: 60,
                hint: '<br> for line breaks · <em>italic serif</em> for accent words' },
    services: { type: 'list',     label: 'Services',
                minItems: 4, maxItems: 4, itemMaxChars: 28 },
    tagline:  { type: 'richText', label: 'Tagline',    maxChars: 90, tone: 'serif-italic' },
    url:      { type: 'text',     label: 'URL',        maxChars: 24, default: 'webifyd.com' },
    hero:     { type: 'image',    label: 'Hero Image', aspectRatio: '1:1',
                position: 'cover', aiFillable: false },
  },
};
```

**`templates/social/instagram-services-grid/Template.tsx`**

A React component that receives a typed `slots` prop matching the schema in `meta.ts`. Renders the design using tokens from `lib/design-tokens.ts` (so banned CSS like `border-radius` is literally not in scope). Replaces the inline HTML string approach.

**`templates/social/instagram-services-grid/preview.png`**

320×320 thumbnail used in the template-picker grid.

### 4.2 Slot vocabulary (six types)

| Type | Renders as | AI fills? | Example |
|---|---|---|---|
| `text` | plain string | yes | tag, URL, CTA label |
| `richText` | `innerHTML` with only `<br>` and `<em>` allowed (sanitized) | yes | headline, tagline |
| `paragraph` | multi-line plain text | yes | LinkedIn body, story description |
| `list` | array of strings | yes | services, chips |
| `keyValue` | array of `{label, value}` | yes | stats (label + number), FAQ pairs |
| `image` | `<img>` with locked aspect ratio + optional border | **no in MVP** (`aiFillable: false`); Phase 2: Flux/Ideogram | hero photos, logos |

New types are additive — nothing else changes when one is introduced.

### 4.3 A scenario is one TypeScript file

**`scenarios/hot-take.ts`**

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'hot-take',
  label: 'Hot Take',
  description: 'Provocative opinion on industry, tech, or business. Short, sharp, polarizing.',
  icon: 'flame',

  preferredTags: ['minimal', 'quote', 'big-text'],

  voiceOverride:
    'Be sharper than usual. Pick a side. No hedging. One clear claim per post.',

  examplePrompts: [
    'Most "AI-powered" SaaS is just GPT calls with a markup',
    'CRMs in the GCC are sold to companies that should be using a spreadsheet',
    'Your Google Ads agency is losing 40% of your budget to lazy match types',
  ],

  platforms: ['instagram', 'linkedin', 'twitter'],
};
```

**Scenarios shipped at MVP launch (6):**

1. Service Announcement
2. Hot Take
3. Tip of the Day
4. Hire Post
5. Case Study
6. Company Intro

Additional scenarios (Event Promo, Customer Win, Industry Insight, Behind the Scenes, Comparison, FAQ / Myth-Bust) are Phase 2 — adding each is one TS file.

### 4.4 Brand context — `lib/ai/voice.ts`

A single file that exports the system-prompt fragment used on every AI call. Prompt-cached, so each token in here is paid once per ~5-minute window, not once per generation. Contents:

- Webifyd voice rules (from `CLAUDE.md`): direct sentences, no jargon, humor only in marketing contexts, never in money/data error messages.
- Banned words: `leverage`, `synergy`, `seamless`, `cutting-edge`.
- Service catalog (the 4 services with one-line descriptions).
- Tagline library (recurring phrases like "Serious technology. Unserious aesthetics.", "Dubai-based. Globally delivered.").
- Five to ten good vs. bad headline examples (few-shot anchors).

This file is the single source of voice. Editing it tightens every future generation.

---

## 5. AI pipeline

### 5.1 Provider abstraction

`lib/ai/provider.ts` wraps the Vercel AI SDK. Exposes one function:

```ts
generate({ system, prompt, schema?, cache?, stream? })
```

Default model: `claude-sonnet-4-6`. Swapping to a different model = one line. No code in the rest of the app references Anthropic directly.

### 5.2 Two API routes

**`POST /api/pick-template`**

Input: `{ prompt: string, scenarioId: string, platforms: Platform[] }`
Output: `Array<{ platform, templateId, reasoning }>`

The route filters the template registry (`category === 'social'`, platform matches one of the requested, scenario in `compatibleScenarios` or list empty), passes the filtered metadata to Claude with a Zod-typed schema (`generateObject`), and returns one chosen template per requested platform. Single AI call.

**`POST /api/generate-copy`**

Input: `{ templateId: string, prompt: string, scenarioId: string }`
Output: streamed `{ slotId: value }` matching the template's slot schema.

The route loads the template's `slots` schema, builds a system prompt from `voice.ts` + scenario voice override + template's slot constraints (char limits, list sizes, tone), and asks Claude to emit a structured object. **Streamed** so the editor preview populates as tokens arrive. One call per platform, fired in parallel from the client.

### 5.3 Validation + one retry

After the copywriter returns, run `lib/ai/validate.ts` synchronously:

- Each slot value ≤ `maxChars`
- No banned words present
- `richText` contains only `<br>` and `<em>` tags (sanitized via DOMPurify with strict allowlist)
- `list` slots have correct item count and per-item char limit
- `image` slots not touched by AI (always `null` from the model)

If any check fails: one automatic retry with a precise feedback message ("the headline was 78 chars, must be ≤60; try again"). If retry also fails: return the result with warnings shown inline in the editor; user can fix manually. No infinite loops, no silent failures.

### 5.4 Cost expectations

With prompt caching on the brand voice / catalog (~800 tokens cached) and Sonnet 4.6 pricing:

- Single-platform generation: ~$0.005–0.01
- Full 4-platform generation (matchmaker + 4 copy calls): **~$0.02–0.05**
- Anthropic console hard cap: **$20/month** (~500 full generations — far above expected use)

---

## 6. UI flow

### 6.1 Layout

One screen, three zones plus a collapsible left drawer for history.

```
┌────────────────────────────────────────────────────────────────┐
│ TOPBAR (orange · 4px black border)                             │
│ [W] Template Studio          ┌─ PROMPT INPUT (free text)    ┐  │
│                              │ Scenario ▾ │ ☑IG ☑LI ☑TW ☑ST │  │
│                              │              [Generate ▸]    │  │
│                              └──────────────────────────────┘  │
├──────────┬───────────────────────────────────────┬─────────────┤
│ HISTORY  │ PREVIEW GRID (2×2 by default)         │ SLOT EDITOR │
│ (drawer) │ ┌──────────┐ ┌──────────┐             │ for         │
│          │ │ Instagram│ │ LinkedIn │             │ selected    │
│ today    │ │  preview │ │  preview │             │ platform    │
│ ─ post 1 │ └──────────┘ └──────────┘             │             │
│ ─ post 2 │ ┌──────────┐ ┌──────────┐             │ Headline    │
│ yesterday│ │ Twitter  │ │ Story    │             │ ┌────────┐  │
│ ─ post 3 │ │  preview │ │  preview │             │ │ ...    │  │
│          │ └──────────┘ └──────────┘             │ └────────┘  │
│          │                                        │             │
│          │ Color presets · zoom · "Regenerate"   │ Tagline     │
│          │                                        │ ...         │
└──────────┴───────────────────────────────────────┴─────────────┘
```

### 6.2 Generation flow

1. User types a prompt, picks a scenario from the dropdown, checks the platforms they want (default: all 4 on), clicks **Generate**.
2. The matchmaker call returns; each preview card replaces its placeholder with the chosen template name and starts a spinner.
3. Per-platform copy streams in; preview live-updates as each slot fills.
4. User clicks any preview card → the right rail shows that platform's editable slots only.
5. Per-platform **Regenerate** button re-rolls just that one platform.
6. **Export** button: single PNG today; "Export All → ZIP" button is present in the UI from MVP but disabled with a "Phase 2" badge (preserves muscle memory).

### 6.3 Always-visible niceties

- **Char count chip** per slot (turns orange near limit, red over).
- **Cost tracker in footer:** `$0.04 this generation · $1.20 today` (reassurance, also makes accidental loops visible).
- **Color preset bar** applies to all platforms simultaneously (preserved from current `template-studio.html`).
- **Generation history** in left drawer, auto-saved to `localStorage`. Click to restore the prompt + scenario + outputs.
- **Manual template override:** if you want to bypass the AI matchmaker for a platform, click "Pick template" on that preview card → opens the library picker for just that platform.

### 6.4 What is preserved from current `template-studio.html`

- Color preset switching with primary/accent custom pickers
- Per-template "open full size" preview (opens iframe in new tab)
- Single-platform PNG download
- Webifyd visual identity (orange topbar, hard offset shadows, no rounded corners)

### 6.5 What is dropped from current `template-studio.html`

- Paste-HTML "Add Template" modal — replaced by "drop a folder under `templates/`". The modal made sense when there was no build step; with React it would be a rebuild of the entire architecture as a runtime plugin system. Rejected on YAGNI grounds.
- Custom-template auto-detection of fields from class names — replaced by typed `meta.ts` slots, which are stricter and clearer.

---

## 7. MVP scope (Phase 1)

| Work item | Notes |
|---|---|
| Set up new repo `webifyd-template-studio` with Next.js 16 App Router, TypeScript strict | |
| Migrate the 4 existing templates → React components with `meta.ts` + `Template.tsx` + `preview.png` | No visual regression vs current HTML |
| Build template + scenario registries with auto-discovery | |
| Author 6 seed scenarios | Service Announcement, Hot Take, Tip, Hire, Case Study, Company Intro |
| Build `lib/ai/voice.ts` with Webifyd voice + banned words + service catalog | |
| Implement `/api/pick-template` (matchmaker) | Single Anthropic call, structured output |
| Implement `/api/generate-copy` (per-platform copywriter) | Streamed, one call per platform |
| Implement `lib/ai/validate.ts` + one-retry loop | Char limits, banned words, HTML sanitization |
| Build prompt-input topbar (text + scenario dropdown + platform multiselect) | |
| Build 2×2 preview grid with live streaming | |
| Build right-rail slot editor (renders fields based on selected platform's `meta.ts`) | |
| Implement per-platform "Regenerate" | |
| Preserve color preset bar + custom pickers | |
| Implement single-platform PNG export via `html-to-image` | |
| Add disabled "Export All → ZIP" button with Phase 2 badge | |
| Build generation history drawer (`localStorage`) | |
| Add basic-auth middleware (`STUDIO_PASSWORD` env var) | |
| Deploy to Vercel | Custom subdomain optional |
| Set Anthropic console budget cap to $20/month | |

**Estimated effort:** 2–3 weeks of focused work.

---

## 8. Phase 2 — designed in, deferred

- Batch ZIP export (the button is already present from MVP, just enable it)
- "Variations" button per slot (3 alt headlines)
- Live brand-rule linter (move validation into editor as React hook)
- Drag-drop slot reordering (`dnd-kit`)
- 2–3 templates each in `email/`, `youtube/`, `web-banner/` categories
- AI image generation for `image` slots via Flux or Ideogram (fal.ai or Replicate)
- Self-host fonts from `public/fonts/` (replace Google Fonts CDN for offline reliability)
- Additional scenarios: Event Promo, Customer Win, Industry Insight, Behind the Scenes, Comparison, FAQ / Myth-Bust

---

## 9. Phase 3 — slots reserved

- Content calendar (`app/calendar/` route)
- Scheduling
- Direct publishers (Buffer, Meta Graph API, LinkedIn API, X API)
- Vercel KV / Postgres migration (swap `lib/storage/local.ts`)
- UI for adding scenarios without code
- Multi-user auth via Clerk (Vercel Marketplace)
- Multi-language copy generation (EN / AR for GCC market)
- Asset library with search

---

## 10. Resolved decisions

| Decision | Choice |
|---|---|
| React app vs static HTML | Next.js 16 App Router (Approach 2) |
| Repo strategy | New separate repo `webifyd-template-studio` |
| Auth | Basic-auth Next.js middleware, single `STUDIO_PASSWORD` env var |
| AI provider | Anthropic Claude Sonnet 4.6 via Vercel AI SDK (with prompt caching) |
| Anthropic budget cap | $20/month |
| Storage (MVP) | `localStorage` |
| Storage (Phase 3) | Vercel KV or Postgres |
| Snapshotting | `html-to-image` (replaces `html2canvas`) |
| Scenario authoring | TypeScript files in MVP; UI deferred to Phase 3 |
| `image` slot in MVP | Type exists, `aiFillable: false`, upload-only; AI generation in Phase 2 |
| Generation input | Both prompt AND scenario picker (not either/or) |
| Per-platform copy | Tailored per platform (one AI call each, parallel) |

---

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| AI generates copy that violates brand voice (uses banned words, wrong tone) | Validation layer + one retry with explicit feedback; banned-word list in `voice.ts`; few-shot examples in system prompt |
| Templates drift visually from `colors_and_type.css` source of truth in `Design-System` | Tokens imported from a shared file; new repo's `lib/design-tokens.ts` mirrors `Design-System/colors_and_type.css` and is reviewed when that file changes |
| Anthropic outage blocks generation | Fall back to current manual editing; UI degrades to "manual mode" with a banner. AI is additive, not load-bearing. |
| Cost runaway from regenerate loops | Hard cap at Anthropic console + visible cost tracker in footer + 1-retry max in validation |
| `html-to-image` produces different output from `html2canvas` (font kerning, shadow rendering) | Visual regression check during template migration; one of the four existing templates is the canary |
| `localStorage` history fills up | Cap at last 50 generations; FIFO eviction |
| Basic-auth password leaked | Single env var, rotate easily; password is for low-stakes internal tool, not protecting secrets |

---

## 12. Success criteria

The MVP is successful when:

1. All four current templates are reproduced with no visible regression.
2. Typing a prompt, picking a scenario, and clicking Generate produces brand-correct copy across all four platforms in under 15 seconds end-to-end.
3. Adding a new template is verifiably a sub-30-minute task (copy folder, edit `meta.ts`, write `Template.tsx`, drop `preview.png`).
4. The user (Shafeer) replaces all manual `template-studio.html` use within two weeks of MVP launch.
5. No banned words appear in any exported PNG over the first 50 generations.

---

## 13. Open items for implementation phase

These are not design questions, but should be raised when the writing-plans skill picks this up:

- Exact prompt-caching breakpoints and how to verify cache hit rate.
- Streaming protocol detail for slot-by-slot live preview updates.
- Visual regression strategy for template migration (manual eyeball vs Playwright snapshot).
- Whether `Design-System/colors_and_type.css` should be published as an `@webifyd/tokens` npm package or copied in (for MVP, copied in is fine).
- Subdomain choice (e.g. `studio.webifyd.com`) and DNS setup.
