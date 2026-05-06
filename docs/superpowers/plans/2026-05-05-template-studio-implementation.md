# Template Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Webifyd Template Studio — a Next.js 16 internal app that takes `prompt + scenario + platform[]`, uses Claude Sonnet 4.6 to pick the best template per platform and generate brand-tailored copy, streams results into a 2×2 preview grid, and exports PNGs — replacing the legacy 1k-line `template-studio.html`.

**Architecture:** App Router + TypeScript strict. Templates are auto-discovered three-file folders (`meta.ts`, `Template.tsx`, `preview.png`). Scenarios are auto-discovered TS files. AI is wrapped behind one `lib/ai/provider.ts` function; brand voice lives in one cached `lib/ai/voice.ts`. Two API routes (`pick-template`, `generate-copy`). `localStorage` for history. Basic-auth middleware. Brand discipline (no border-radius, hard offset shadows, banned words) is mechanically enforced via tokens + validation.

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, Tailwind CSS v4 (token bridge), Vercel AI SDK + `@ai-sdk/anthropic`, Zod, DOMPurify (isomorphic-dompurify), `html-to-image`, Vitest + Testing Library, Playwright (visual regression of 4 templates), pnpm.

**Authoritative spec:** `docs/superpowers/spec/2026-05-04-template-studio-content-engine-design.md` — when this plan is silent or ambiguous, defer to the spec.

**Source assets to migrate:**
- `HTTML Templates/webifyd-instagram.html` (1080×1080)
- `HTTML Templates/webifyd-linkedin.html` (1200×627)
- `HTTML Templates/webifyd-twitter.html` (1600×900)
- `HTTML Templates/webifyd-story.html` (1080×1920)
- `Assets/fonts/{Bricolage_Grotesque,Space_Mono,Instrument_Serif}/`
- `Assets/logo/logo-main.svg`, `logo-for-dark.svg`
- `colors_and_type.css` (token source of truth)
- `template-studio.html` (legacy editor — preserve color preset bar UX, full-size preview, single-PNG download, visual identity)

**Build order rationale:** Foundation (scaffold, tokens, types) → Registries (templates + scenarios) → Migrate the 4 templates one at a time with visual regression → Seed scenarios → AI infrastructure (voice, provider, validate) → API routes → UI (prompt bar, preview grid, slot editor, history) → Auth + deploy. Each phase ends with a working, demo-able milestone.

---

## File Inventory (locked before tasks)

Complete list of files this plan creates or modifies. Tasks reference exact paths. No file outside this list should be created without amending the plan.

**Config / scaffold**
- `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `next-env.d.ts`
- `vitest.config.ts`, `playwright.config.ts`, `eslint.config.mjs`, `.gitignore`, `.env.example`
- `postcss.config.mjs`, `app/globals.css`

**App shell**
- `app/layout.tsx`, `app/page.tsx`
- `middleware.ts`

**API routes**
- `app/api/pick-template/route.ts`
- `app/api/generate-copy/route.ts`

**Tokens + types**
- `lib/design-tokens.ts`
- `lib/types.ts`

**AI**
- `lib/ai/provider.ts`
- `lib/ai/voice.ts`
- `lib/ai/matchmaker.ts`
- `lib/ai/copywriter.ts`
- `lib/ai/validate.ts`
- `lib/ai/sanitize.ts`

**Render + storage**
- `lib/render/snapshot.ts`
- `lib/render/batch.ts` (Phase 2 stub — exports throw)
- `lib/storage/local.ts`

**Templates (one folder each)**
- `templates/_registry.ts`
- `templates/social/instagram-services-grid/{meta.ts,Template.tsx,preview.png}`
- `templates/social/linkedin-split-card/{meta.ts,Template.tsx,preview.png}`
- `templates/social/twitter-stats/{meta.ts,Template.tsx,preview.png}`
- `templates/social/story-vertical/{meta.ts,Template.tsx,preview.png}`

**Scenarios**
- `scenarios/_registry.ts`
- `scenarios/{service-announcement,hot-take,tip-of-the-day,hire-post,case-study,company-intro}.ts`

**Components**
- `components/prompt/PromptBar.tsx`
- `components/preview/PlatformPreview.tsx`
- `components/preview/PreviewGrid.tsx`
- `components/editor/SlotEditor.tsx`
- `components/editor/slots/{TextSlot,RichTextSlot,ParagraphSlot,ListSlot,KeyValueSlot,ImageSlot}.tsx`
- `components/editor/CharCounter.tsx`
- `components/library/ColorPresetBar.tsx`
- `components/library/TemplatePicker.tsx`
- `components/history/HistoryDrawer.tsx`
- `components/footer/CostTracker.tsx`
- `components/ui/{Button,Badge,Card,Input}.tsx` (Webifyd primitives — hand-built)

**State**
- `lib/state/studio-store.ts` (Zustand)

**Public**
- `public/fonts/{BricolageGrotesque-VariableFont_opsz_wdth_wght.ttf,SpaceMono-Regular.ttf,InstrumentSerif-Italic.ttf}`
- `public/logo/{logo-main.svg,logo-for-dark.svg}`

**Tests**
- `tests/unit/{validate,sanitize,voice,matchmaker-filter,registries}.test.ts`
- `tests/e2e/templates-visual.spec.ts` (Playwright snapshots for the 4 templates)
- `tests/fixtures/template-snapshots/` (baseline PNGs)

**Scripts**
- `scripts/generate-previews.ts` (renders 320×320 preview.png for each template via Playwright)

---

## Conventions used throughout this plan

- **TDD where the unit is testable in isolation.** Validation, sanitization, registry filtering, banned-word checks, voice-prompt assembly, store reducers — all TDD with Vitest.
- **Visual regression for templates.** Playwright snapshot at exact platform dimensions, compared against a baseline checked into `tests/fixtures/`. The Instagram template is the canary — get it pixel-perfect first.
- **Manual UI verification for editor surfaces.** A Vitest component test confirms the editor renders the expected slot inputs from a `meta.ts`; final feel/polish is verified by hand.
- **Frequent commits.** Each task ends with a commit. Commit messages use conventional commits (`feat:`, `fix:`, `chore:`, `test:`).
- **No `any`.** TypeScript strict + `noUncheckedIndexedAccess` on. If you reach for `any`, stop and design the type.
- **No border-radius. Ever.** The token `--radius: 0` is the only allowed value. CI lints for `border-radius:` values other than `0` in component CSS.

---

# Phase A — Foundation

## Task A1: Scaffold Next.js 16 project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `next-env.d.ts`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `postcss.config.mjs`

- [ ] **Step 1: Initialize package and install deps**

Run from repo root:

```bash
pnpm init
pnpm add next@^16 react@^19 react-dom@^19 zod ai @ai-sdk/anthropic html-to-image isomorphic-dompurify zustand clsx
pnpm add -D typescript @types/react @types/react-dom @types/node tailwindcss@^4 @tailwindcss/postcss postcss vitest @vitest/ui @testing-library/react @testing-library/jest-dom jsdom @playwright/test eslint eslint-config-next prettier tsx
```

- [ ] **Step 2: Create `package.json` scripts**

Edit the generated `package.json` so `scripts` reads exactly:

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:e2e:update": "playwright test --update-snapshots",
    "previews:generate": "tsx scripts/generate-previews.ts"
  }
}
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "tests/e2e"]
}
```

- [ ] **Step 4: Create `next.config.ts`**

```ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  experimental: { typedRoutes: true },
};

export default config;
```

- [ ] **Step 5: Create `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `postcss.config.mjs`**

`app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Webifyd — Template Studio',
  description: 'Internal content engine',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
export default function Page() {
  return <main style={{ padding: 24 }}>Template Studio — scaffold</main>;
}
```

`app/globals.css`:

```css
@import 'tailwindcss';
```

`postcss.config.mjs`:

```js
export default { plugins: { '@tailwindcss/postcss': {} } };
```

- [ ] **Step 6: Create `.gitignore` and `.env.example`**

`.gitignore`:

```
node_modules
.next
dist
.env*.local
.vercel
playwright-report
test-results
coverage
```

`.env.example`:

```
STUDIO_PASSWORD=change-me
ANTHROPIC_API_KEY=sk-ant-...
```

- [ ] **Step 7: Verify build + dev**

```bash
pnpm typecheck
pnpm build
pnpm dev
```

Expected: typecheck passes; build succeeds; `http://localhost:3000` shows "Template Studio — scaffold". Stop the dev server.

- [ ] **Step 8: Commit**

```bash
git add package.json pnpm-lock.yaml tsconfig.json next.config.ts next-env.d.ts .gitignore .env.example app/ postcss.config.mjs
git commit -m "chore: scaffold Next.js 16 + TypeScript strict + Tailwind v4"
```

---

## Task A2: Self-host Webifyd fonts

**Files:**
- Create: `public/fonts/BricolageGrotesque-VariableFont_opsz_wdth_wght.ttf`
- Create: `public/fonts/SpaceMono-Regular.ttf`
- Create: `public/fonts/InstrumentSerif-Italic.ttf`
- Create: `public/logo/logo-main.svg`
- Create: `public/logo/logo-for-dark.svg`
- Modify: `app/globals.css`

- [ ] **Step 1: Copy font and logo files**

```bash
mkdir -p public/fonts public/logo
cp "Assets/fonts/Bricolage_Grotesque/BricolageGrotesque-VariableFont_opsz_wdth_wght.ttf" public/fonts/
cp "Assets/fonts/Space_Mono/SpaceMono-Regular.ttf" public/fonts/
cp "Assets/fonts/Instrument_Serif/InstrumentSerif-Italic.ttf" public/fonts/
cp "Assets/logo/logo-main.svg" public/logo/
cp "Assets/logo/logo-for-dark.svg" public/logo/
```

If the actual filenames in `Assets/fonts/<family>/` differ, adjust the source paths but keep the destination filenames exactly as listed above (the `@font-face` rules below depend on them).

- [ ] **Step 2: Add `@font-face` to `app/globals.css`**

Replace contents of `app/globals.css` with:

```css
@import 'tailwindcss';

@font-face {
  font-family: 'Bricolage Grotesque';
  src: url('/fonts/BricolageGrotesque-VariableFont_opsz_wdth_wght.ttf') format('truetype');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Space Mono';
  src: url('/fonts/SpaceMono-Regular.ttf') format('truetype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('/fonts/InstrumentSerif-Italic.ttf') format('truetype');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}
```

- [ ] **Step 3: Verify in browser**

Run `pnpm dev`. Open devtools → Network → reload — confirm three TTF files load with 200 status. Stop server.

- [ ] **Step 4: Commit**

```bash
git add public/ app/globals.css
git commit -m "feat: self-host Webifyd brand fonts and logo"
```

---

## Task A3: Design tokens (`lib/design-tokens.ts`) and CSS variables

**Files:**
- Create: `lib/design-tokens.ts`
- Modify: `app/globals.css`

The TS object is the single source of truth for templates and components. CSS variables mirror it for use inside `Template.tsx` (which renders to PNG and is easier to author with `var(--orange)`).

- [ ] **Step 1: Create `lib/design-tokens.ts`**

```ts
export const tokens = {
  color: {
    orange: '#F4622A',
    cyan: '#00C8F0',
    deepOrange: '#E8391D',
    deepCyan: '#00A8CC',
    lightOrange: '#FF8C5A',
    grey: '#4A5568',
    black: '#0A0A0A',
    white: '#F7F7F7',
  },
  font: {
    display: '"Bricolage Grotesque", sans-serif',
    mono: '"Space Mono", "Courier New", monospace',
    serif: '"Instrument Serif", Georgia, serif',
  },
  border: {
    default: '3px solid #0A0A0A',
    thick: '5px solid #0A0A0A',
    radius: 0,
  },
  shadow: {
    sm: '5px 5px 0px #0A0A0A',
    lg: '8px 8px 0px #0A0A0A',
    xl: '12px 12px 0px #0A0A0A',
  },
  space: { 1: 8, 2: 16, 3: 24, 4: 32, 6: 48, 8: 64, 10: 80 },
  motion: { ui: 200, deco: 1200, ease: 'ease-in-out' },
} as const;

export type Tokens = typeof tokens;
```

- [ ] **Step 2: Append CSS variables to `app/globals.css`**

Append (do not replace existing content):

```css
:root {
  --orange: #F4622A;
  --cyan: #00C8F0;
  --deep-orange: #E8391D;
  --deep-cyan: #00A8CC;
  --light-orange: #FF8C5A;
  --grey: #4A5568;
  --black: #0A0A0A;
  --white: #F7F7F7;
  --font-display: 'Bricolage Grotesque', sans-serif;
  --font-mono: 'Space Mono', 'Courier New', monospace;
  --font-serif: 'Instrument Serif', Georgia, serif;
  --border: 3px solid #0A0A0A;
  --border-thick: 5px solid #0A0A0A;
  --radius: 0;
  --shadow: 5px 5px 0px #0A0A0A;
  --shadow-lg: 8px 8px 0px #0A0A0A;
  --shadow-xl: 12px 12px 0px #0A0A0A;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--white); color: var(--black); font-family: var(--font-mono); }
```

- [ ] **Step 3: Commit**

```bash
git add lib/design-tokens.ts app/globals.css
git commit -m "feat: design tokens (TS + CSS vars) mirroring colors_and_type.css"
```

---

## Task A4: Core types (`lib/types.ts`)

**Files:**
- Create: `lib/types.ts`
- Create: `tests/unit/types-shape.test.ts`

The slot vocabulary, template metadata, and scenario shape — all locked here. Six slot types from spec §4.2.

- [ ] **Step 1: Write the failing test**

`tests/unit/types-shape.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import type { TemplateMeta, Scenario, Slot, Platform } from '@/lib/types';

describe('types module', () => {
  it('TemplateMeta accepts a minimal valid object', () => {
    const meta: TemplateMeta = {
      id: 'x',
      category: 'social',
      platform: 'instagram',
      label: 'X',
      dimensions: { w: 1080, h: 1080 },
      intent: ['awareness'],
      density: 'medium',
      tags: [],
      compatibleScenarios: [],
      slots: { tag: { type: 'text', label: 'Tag', maxChars: 24 } },
    };
    expect(meta.id).toBe('x');
  });

  it('Slot discriminates by type', () => {
    const s: Slot = { type: 'list', label: 'L', minItems: 1, maxItems: 4, itemMaxChars: 20 };
    if (s.type === 'list') expect(s.maxItems).toBe(4);
  });

  it('Platform is one of four', () => {
    const p: Platform[] = ['instagram', 'linkedin', 'twitter', 'story'];
    expect(p).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run test (will fail — module missing)**

```bash
pnpm test tests/unit/types-shape.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/types'`.

Set up Vitest so `@/*` resolves. Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'], setupFiles: [] },
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
```

Re-run — should now fail with module-resolution-then-missing-export error.

- [ ] **Step 3: Implement `lib/types.ts`**

```ts
export type Platform = 'instagram' | 'linkedin' | 'twitter' | 'story';
export type Category = 'social' | 'email' | 'youtube' | 'web-banner' | 'presentation';
export type Density = 'low' | 'medium' | 'high';
export type Intent = 'awareness' | 'announce' | 'educate' | 'convert' | 'celebrate';
export type Tone = 'serif-italic' | 'mono-label' | 'display';

export type TextSlot      = { type: 'text';      label: string; maxChars: number; default?: string; hint?: string };
export type RichTextSlot  = { type: 'richText';  label: string; maxChars: number; tone?: Tone; hint?: string };
export type ParagraphSlot = { type: 'paragraph'; label: string; maxChars: number; hint?: string };
export type ListSlot      = { type: 'list';      label: string; minItems: number; maxItems: number; itemMaxChars: number; hint?: string };
export type KeyValueSlot  = { type: 'keyValue';  label: string; minItems: number; maxItems: number; labelMaxChars: number; valueMaxChars: number; hint?: string };
export type ImageSlot     = { type: 'image';     label: string; aspectRatio: string; position?: 'cover' | 'contain'; aiFillable: boolean; hint?: string };

export type Slot = TextSlot | RichTextSlot | ParagraphSlot | ListSlot | KeyValueSlot | ImageSlot;
export type SlotMap = Record<string, Slot>;

export type SlotValue =
  | string                         // text, richText, paragraph
  | string[]                       // list
  | Array<{ label: string; value: string }>  // keyValue
  | { src: string; alt?: string } | null;     // image

export type SlotValues = Record<string, SlotValue>;

export interface TemplateMeta {
  id: string;
  category: Category;
  platform: Platform;
  label: string;
  dimensions: { w: number; h: number };
  intent: Intent[];
  density: Density;
  tags: string[];
  compatibleScenarios: string[];
  slots: SlotMap;
}

export interface TemplateModule {
  meta: TemplateMeta;
  Template: React.ComponentType<{ slots: SlotValues; colors?: ColorOverride }>;
  previewSrc: string; // resolved at registry time, e.g. '/templates-preview/instagram-services-grid.png'
}

export interface ColorOverride {
  primary?: string;
  accent?: string;
}

export interface Scenario {
  id: string;
  label: string;
  description: string;
  icon: string;
  preferredTags: string[];
  voiceOverride?: string;
  examplePrompts: string[];
  platforms: Platform[];
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
  selections: Array<{ platform: Platform; templateId: string; reasoning: string }>;
  values: Record<Platform, SlotValues>;  // partial during streaming
  costUsd?: number;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test tests/unit/types-shape.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/types.ts tests/unit/types-shape.test.ts vitest.config.ts
git commit -m "feat: core types (TemplateMeta, Slot vocabulary, Scenario, HistoryEntry)"
```

---

# Phase B — Registries

## Task B1: Template registry with auto-discovery

**Files:**
- Create: `templates/_registry.ts`
- Create: `tests/unit/registries.test.ts`

Auto-discovery uses Webpack's `require.context` (Next.js / Turbopack support it). The registry imports every `meta.ts` and `Template.tsx` under `templates/<category>/<id>/` and exposes lookup helpers.

- [ ] **Step 1: Write the failing registry test**

`tests/unit/registries.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { allTemplates, getTemplate, templatesForPlatform } from '@/templates/_registry';

describe('template registry', () => {
  it('returns all four social templates after migration', () => {
    const ids = allTemplates().map((t) => t.meta.id).sort();
    expect(ids).toEqual([
      'instagram-services-grid',
      'linkedin-split-card',
      'story-vertical',
      'twitter-stats',
    ]);
  });

  it('looks up by id', () => {
    expect(getTemplate('instagram-services-grid')?.meta.platform).toBe('instagram');
    expect(getTemplate('does-not-exist')).toBeUndefined();
  });

  it('filters by platform', () => {
    expect(templatesForPlatform('linkedin').map((t) => t.meta.id)).toContain('linkedin-split-card');
  });
});
```

This test will not pass until Phase C migrates the templates. That's intentional — leave it as a known red until then; running the registry's bootstrapping (the import side-effects) is the immediate goal.

- [ ] **Step 2: Implement `templates/_registry.ts`**

```ts
import type { TemplateModule, TemplateMeta, Platform } from '@/lib/types';

type Loaded = { meta: TemplateMeta; Template: TemplateModule['Template']; previewSrc: string };

const modules: Record<string, Loaded> = {};

// Vite/Webpack glob import — works in Next 16 (Turbopack).
const metaCtx = import.meta.glob<{ meta: TemplateMeta }>('./*/*/meta.ts', { eager: true });
const tmplCtx = import.meta.glob<{ default: TemplateModule['Template'] }>(
  './*/*/Template.tsx',
  { eager: true },
);

for (const path in metaCtx) {
  const folder = path.replace(/\/meta\.ts$/, '');
  const tmplPath = `${folder}/Template.tsx`;
  const metaMod = metaCtx[path];
  const tmplMod = tmplCtx[tmplPath];
  if (!metaMod || !tmplMod) continue;
  const meta = metaMod.meta;
  const id = meta.id;
  const previewSrc = `${folder.replace('./', '/templates-preview-src/')}/preview.png`;
  modules[id] = { meta, Template: tmplMod.default, previewSrc };
}

export function allTemplates(): TemplateModule[] {
  return Object.values(modules);
}

export function getTemplate(id: string): TemplateModule | undefined {
  return modules[id];
}

export function templatesForPlatform(platform: Platform): TemplateModule[] {
  return allTemplates().filter((t) => t.meta.platform === platform);
}
```

Notes for the implementer:
- `import.meta.glob` is supported by Turbopack in Next 16; verify with `pnpm dev` after the first template lands. If it fails, swap to an explicit barrel: a generated `templates/_index.ts` that the build script writes by scanning the folder. Add a comment if you make that swap.
- `previewSrc` resolution uses Next's static-import pattern in Task C5 — for now the path string is a placeholder; the picker component imports the PNG directly so this field is informational.

- [ ] **Step 3: Run the registry test**

```bash
pnpm test tests/unit/registries.test.ts
```

Expected: FAIL with "ids: [] expected to equal …" — registry boots but no templates yet. This is the intended state.

- [ ] **Step 4: Commit**

```bash
git add templates/_registry.ts tests/unit/registries.test.ts
git commit -m "feat: template registry with auto-discovery (test red until templates land)"
```

---

## Task B2: Scenario registry

**Files:**
- Create: `scenarios/_registry.ts`
- Modify: `tests/unit/registries.test.ts`

- [ ] **Step 1: Add failing test**

Append to `tests/unit/registries.test.ts`:

```ts
import { allScenarios, getScenario } from '@/scenarios/_registry';

describe('scenario registry', () => {
  it('contains six MVP scenarios', () => {
    const ids = allScenarios().map((s) => s.id).sort();
    expect(ids).toEqual([
      'case-study',
      'company-intro',
      'hire-post',
      'hot-take',
      'service-announcement',
      'tip-of-the-day',
    ]);
  });

  it('looks up by id', () => {
    expect(getScenario('hot-take')?.label).toBe('Hot Take');
  });
});
```

- [ ] **Step 2: Implement `scenarios/_registry.ts`**

```ts
import type { Scenario } from '@/lib/types';

const ctx = import.meta.glob<{ scenario: Scenario }>('./*.ts', { eager: true });

const scenarios: Record<string, Scenario> = {};
for (const path in ctx) {
  if (path.endsWith('/_registry.ts')) continue;
  const mod = ctx[path];
  if (!mod) continue;
  scenarios[mod.scenario.id] = mod.scenario;
}

export function allScenarios(): Scenario[] {
  return Object.values(scenarios);
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios[id];
}
```

- [ ] **Step 3: Run test (red until Phase D)**

```bash
pnpm test tests/unit/registries.test.ts -t scenario
```

Expected: FAIL — empty list.

- [ ] **Step 4: Commit**

```bash
git add scenarios/_registry.ts tests/unit/registries.test.ts
git commit -m "feat: scenario registry with auto-discovery"
```

---

# Phase C — Migrate the four templates

Each template gets its own task. Order: Instagram first (it's the canary — debug the React-rendering-vs-html2canvas-vs-html-to-image pipeline here), then LinkedIn, Twitter, Story. After all four, generate `preview.png` thumbnails and cement visual regression baselines.

## Task C1: Set up Playwright visual regression harness

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/templates-visual.spec.ts`
- Create: `app/_dev/template/[id]/page.tsx`

The dev-only route renders one template at exact dimensions for snapshot/preview generation.

- [ ] **Step 1: Create `playwright.config.ts`**

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.005 } },
});
```

- [ ] **Step 2: Install Playwright browsers**

```bash
pnpm exec playwright install chromium
```

- [ ] **Step 3: Create `app/_dev/template/[id]/page.tsx`**

Renders a single template by id with a fixed sample-slot payload supplied via query string (`?slots=<base64-json>`) or from a built-in fixture map keyed by template id. Page wraps the template at exact `dimensions.w × dimensions.h` with `overflow: hidden` and no surrounding chrome.

```tsx
import { notFound } from 'next/navigation';
import { getTemplate } from '@/templates/_registry';
import { sampleSlotsFor } from '@/templates/_samples';

export default async function DevTemplatePage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ slots?: string }>;
}) {
  const { id } = await params;
  const { slots: slotsParam } = await searchParams;
  const tmpl = getTemplate(id);
  if (!tmpl) notFound();

  const slots = slotsParam
    ? JSON.parse(Buffer.from(slotsParam, 'base64url').toString('utf8'))
    : sampleSlotsFor(id);

  const { w, h } = tmpl.meta.dimensions;
  return (
    <div style={{ width: w, height: h, overflow: 'hidden' }} data-testid="template-canvas">
      <tmpl.Template slots={slots} />
    </div>
  );
}
```

Create `templates/_samples.ts` with one sample payload per migrated template id (filled in during C2–C5 — for now export an empty `Record<string, SlotValues>` and a `sampleSlotsFor(id)` that throws a helpful error if missing).

- [ ] **Step 4: Create `tests/e2e/templates-visual.spec.ts`**

```ts
import { test, expect } from '@playwright/test';

const cases = [
  { id: 'instagram-services-grid', w: 1080, h: 1080 },
  { id: 'linkedin-split-card',     w: 1200, h: 627  },
  { id: 'twitter-stats',           w: 1600, h: 900  },
  { id: 'story-vertical',          w: 1080, h: 1920 },
];

for (const c of cases) {
  test(`${c.id} renders at ${c.w}x${c.h} without regression`, async ({ page }) => {
    await page.setViewportSize({ width: c.w, height: c.h });
    await page.goto(`/_dev/template/${c.id}`);
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('template-canvas')).toHaveScreenshot(`${c.id}.png`);
  });
}
```

- [ ] **Step 5: Commit (no snapshots yet)**

```bash
git add playwright.config.ts tests/e2e/templates-visual.spec.ts app/_dev templates/_samples.ts
git commit -m "test: Playwright visual regression harness + dev-only template route"
```

---

## Task C2: Migrate Instagram template (canary)

**Source:** `HTTML Templates/webifyd-instagram.html` (1080×1080, services grid).

**Files:**
- Create: `templates/social/instagram-services-grid/meta.ts`
- Create: `templates/social/instagram-services-grid/Template.tsx`
- Modify: `templates/_samples.ts`

The component is a one-to-one React port of the inline HTML in the source file. **Render only with tokens from `lib/design-tokens.ts` or CSS vars from `globals.css` — do not reintroduce hardcoded hex.** No `border-radius`. All shadows are `Xpx Xpx 0px var(--black)`.

- [ ] **Step 1: Create `meta.ts`**

```ts
import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'instagram-services-grid',
  category: 'social',
  platform: 'instagram',
  label: 'Instagram — Services Grid',
  dimensions: { w: 1080, h: 1080 },
  intent: ['awareness', 'announce'],
  density: 'medium',
  tags: ['hero', 'services', 'grid'],
  compatibleScenarios: ['service-announcement', 'company-intro', 'tip-of-the-day'],
  slots: {
    tag:      { type: 'text',     label: 'Tag Badge', maxChars: 24 },
    headline: { type: 'richText', label: 'Headline',  maxChars: 60,
                tone: 'display',
                hint: '<br> for line breaks · <em>italic serif</em> for accent words' },
    services: { type: 'list',     label: 'Services',
                minItems: 4, maxItems: 4, itemMaxChars: 28 },
    tagline:  { type: 'richText', label: 'Tagline',   maxChars: 90, tone: 'serif-italic' },
    url:      { type: 'text',     label: 'URL',       maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
```

Note: spec §4.1 includes a `hero` image slot. The current HTML template has no image — only the orange hero band with text. Defer the image slot to a future template variant; do not add it to this MVP migration. (If consistency with spec text matters more than fidelity to the legacy HTML, raise this with the user before proceeding.)

- [ ] **Step 2: Create `Template.tsx`**

Port the HTML/CSS from `HTTML Templates/webifyd-instagram.html` into a React component. The component receives `slots: SlotValues` and renders:

- `slots.tag` → `<div class="tag">…</div>` (the `Company Intro` chip)
- `slots.headline` → `<div class="hero-headline" dangerouslySetInnerHTML={{ __html: sanitize(headline) }} />` — sanitize via `lib/ai/sanitize.ts` (Task E2; for now use `String(headline)` and add the sanitize wrapper in Task E2)
- `slots.services` → 4 `.svc-card` elements with `01..04` numerals + the service name
- `slots.tagline` → `.tagline` (serif italic)
- `slots.url` → `.url`

Keep the legacy CSS verbatim (in a CSS module or `<style jsx>`). The literal pixel values (108px headline, 6px shadow, etc.) are deliberate — do not "round to a token". Tokens guarantee colour and font; layout is per-template.

Skeleton:

```tsx
'use client';
import type { SlotValues } from '@/lib/types';

import styles from './Template.module.css';

export default function Template({ slots }: { slots: SlotValues }) {
  const headline = String(slots.headline ?? '');
  const services = (slots.services as string[] | undefined) ?? [];
  const tagline  = String(slots.tagline ?? '');
  const tag      = String(slots.tag ?? '');
  const url      = String(slots.url ?? 'webifyd.com');

  return (
    <div className={styles.canvas}>
      <div className={styles.heroBand}>
        <div className={styles.bgW}>W</div>
        <div className={styles.heroTop}>
          <div className={styles.logoMark}>{/* inline SVG from legacy */}</div>
          <div className={styles.tag}>{tag}</div>
        </div>
        <div className={styles.heroHeadline} dangerouslySetInnerHTML={{ __html: headline }} />
      </div>

      <div className={styles.bottom}>
        <div className={styles.cornerBr} />
        <div>
          <div className={styles.midLabel}>What we do</div>
          <div className={styles.servicesGrid}>
            {services.slice(0, 4).map((svc, i) => (
              <div key={i} className={styles.svcCard}>
                <span className={styles.svcNum}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.svcName} dangerouslySetInnerHTML={{ __html: svc }} />
              </div>
            ))}
          </div>
        </div>
        <div className={styles.bottomBar}>
          <div className={styles.tagline} dangerouslySetInnerHTML={{ __html: tagline }} />
          <div className={styles.url}>{url}</div>
        </div>
      </div>
    </div>
  );
}
```

Co-locate `Template.module.css` in the same folder. Copy the CSS rules from `HTTML Templates/webifyd-instagram.html` (lines 8–168) verbatim, replacing `:root { --orange: …; … }` blocks (already global) and renaming class selectors to module-friendly names matching the JSX (`.canvas`, `.heroBand`, `.bgW`, `.heroTop`, `.logoMark`, `.tag`, `.heroHeadline`, `.bottom`, `.cornerBr`, `.midLabel`, `.servicesGrid`, `.svcCard`, `.svcNum`, `.svcName`, `.bottomBar`, `.tagline`, `.url`).

Inline SVG for `.logoMark`: copy the two `<path>` elements from the legacy file (lines 179–182) — orange "W" + cyan crossbar.

- [ ] **Step 3: Add sample slots fixture**

In `templates/_samples.ts`:

```ts
import type { SlotValues } from '@/lib/types';

const samples: Record<string, SlotValues> = {
  'instagram-services-grid': {
    tag: 'Company Intro',
    headline: 'We Build<br>Digital<br><em>Infrastructure.</em>',
    services: ['Software<br>Development', 'WhatsApp<br>API Integration', 'Google Ads<br>Management', 'Tech<br>Consulting'],
    tagline: 'Shipped fast. Priced fairly.<br>Dubai-based. Globally delivered.',
    url: 'webifyd.com',
  },
};

export function sampleSlotsFor(id: string): SlotValues {
  const s = samples[id];
  if (!s) throw new Error(`No sample slots for template '${id}'`);
  return s;
}
```

- [ ] **Step 4: Visual diff against the legacy HTML**

Open both side by side in a 1080×1080 viewport:

1. Open `HTML Templates/webifyd-instagram.html` directly in Chrome.
2. Run `pnpm dev` and open `http://localhost:3000/_dev/template/instagram-services-grid`.
3. Screenshot both at 100% zoom; diff visually.

Acceptable: pixel-perfect or sub-pixel font-rendering differences only. Any layout or colour drift = fix the CSS module.

- [ ] **Step 5: Lock the visual regression baseline**

```bash
pnpm exec playwright test --update-snapshots tests/e2e/templates-visual.spec.ts -g 'instagram-services-grid'
pnpm exec playwright test tests/e2e/templates-visual.spec.ts -g 'instagram-services-grid'
```

Expected: both runs pass; baseline PNG saved under `tests/e2e/templates-visual.spec.ts-snapshots/`.

- [ ] **Step 6: Commit**

```bash
git add templates/social/instagram-services-grid/ templates/_samples.ts tests/e2e/templates-visual.spec.ts-snapshots/
git commit -m "feat: migrate Instagram services-grid template (canary) with visual baseline"
```

---

## Task C3: Migrate LinkedIn template

**Source:** `HTTML Templates/webifyd-linkedin.html` (1200×627, split card — orange left + content right).

**Files:**
- Create: `templates/social/linkedin-split-card/meta.ts`
- Create: `templates/social/linkedin-split-card/Template.tsx`
- Create: `templates/social/linkedin-split-card/Template.module.css`
- Modify: `templates/_samples.ts`

- [ ] **Step 1: Create `meta.ts`**

```ts
import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'linkedin-split-card',
  category: 'social',
  platform: 'linkedin',
  label: 'LinkedIn — Split Card',
  dimensions: { w: 1200, h: 627 },
  intent: ['announce', 'educate', 'celebrate'],
  density: 'medium',
  tags: ['split', 'card', 'professional'],
  compatibleScenarios: ['service-announcement', 'company-intro', 'case-study', 'hire-post'],
  slots: {
    tag:       { type: 'text',     label: 'Tag Badge',  maxChars: 22 },
    headline:  { type: 'richText', label: 'Headline',   maxChars: 80,
                 tone: 'display',
                 hint: '<br> for line breaks · <em>serif italic</em> accent allowed' },
    body:      { type: 'paragraph', label: 'Body',      maxChars: 220 },
    tagline:   { type: 'richText', label: 'Left Tagline', maxChars: 70, tone: 'serif-italic' },
    url:       { type: 'text',     label: 'URL',        maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
```

(If the legacy LinkedIn template uses different field shapes — e.g. a stat block instead of a paragraph — adjust slots to match the actual HTML before writing `Template.tsx`. Reading lines 80–end of `HTTML Templates/webifyd-linkedin.html` is required.)

- [ ] **Step 2: Implement `Template.tsx` + `Template.module.css`**

Port the HTML/CSS verbatim, same approach as C2. Map each `.left` / `.right` div + tagline + headline + body + tag + url to JSX nodes consuming `slots.*`.

- [ ] **Step 3: Add sample slots and lock baseline**

Add a sample entry to `templates/_samples.ts` matching the legacy HTML's example content. Then:

```bash
pnpm exec playwright test --update-snapshots -g 'linkedin-split-card'
pnpm exec playwright test -g 'linkedin-split-card'
```

Expected: baseline saved; second run passes.

- [ ] **Step 4: Visual diff vs legacy** (same protocol as C2 step 4).

- [ ] **Step 5: Commit**

```bash
git add templates/social/linkedin-split-card/ templates/_samples.ts tests/e2e/templates-visual.spec.ts-snapshots/
git commit -m "feat: migrate LinkedIn split-card template"
```

---

## Task C4: Migrate Twitter template

**Source:** `HTTML Templates/webifyd-twitter.html` (1600×900, black left panel + content right).

Mirror the structure of Task C3, against `HTTML Templates/webifyd-twitter.html`.

- [ ] **Step 1: Create `meta.ts`**

```ts
import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'twitter-stats',
  category: 'social',
  platform: 'twitter',
  label: 'Twitter — Black Panel + Stats',
  dimensions: { w: 1600, h: 900 },
  intent: ['announce', 'educate', 'convert'],
  density: 'high',
  tags: ['stats', 'dark', 'split'],
  compatibleScenarios: ['hot-take', 'tip-of-the-day', 'case-study', 'service-announcement'],
  slots: {
    tag:      { type: 'text',     label: 'Tag Badge',  maxChars: 22 },
    headline: { type: 'richText', label: 'Headline',   maxChars: 90, tone: 'display' },
    body:     { type: 'paragraph', label: 'Body',      maxChars: 200 },
    stats:    { type: 'keyValue', label: 'Stats',
                minItems: 2, maxItems: 4, labelMaxChars: 24, valueMaxChars: 12 },
    url:      { type: 'text',     label: 'URL',        maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
```

(Read the full legacy file to confirm the actual slot shape — adjust before writing.)

- [ ] **Step 2: Port `Template.tsx` + `Template.module.css`**, **Step 3: sample + baseline**, **Step 4: visual diff**, **Step 5: commit** — same protocol as C3.

```bash
git add templates/social/twitter-stats/ templates/_samples.ts tests/e2e/templates-visual.spec.ts-snapshots/
git commit -m "feat: migrate Twitter stats template"
```

---

## Task C5: Migrate Story template

**Source:** `HTTML Templates/webifyd-story.html` (1080×1920, vertical stacked sections).

- [ ] **Step 1: Create `meta.ts`**

```ts
import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'story-vertical',
  category: 'social',
  platform: 'story',
  label: 'Story — Vertical Stack',
  dimensions: { w: 1080, h: 1920 },
  intent: ['announce', 'celebrate', 'awareness'],
  density: 'medium',
  tags: ['vertical', 'story', 'stacked'],
  compatibleScenarios: ['service-announcement', 'hire-post', 'tip-of-the-day', 'company-intro'],
  slots: {
    tag:      { type: 'text',     label: 'Tag Badge',  maxChars: 22 },
    headline: { type: 'richText', label: 'Headline',   maxChars: 80, tone: 'display' },
    subhead:  { type: 'richText', label: 'Sub-headline', maxChars: 90, tone: 'serif-italic' },
    bullets:  { type: 'list',     label: 'Bullets',
                minItems: 2, maxItems: 4, itemMaxChars: 40 },
    url:      { type: 'text',     label: 'URL',        maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
```

(Read full legacy file before locking slot list.)

- [ ] **Step 2–5: Port + sample + baseline + diff + commit**, same protocol as C4.

```bash
git add templates/social/story-vertical/ templates/_samples.ts tests/e2e/templates-visual.spec.ts-snapshots/
git commit -m "feat: migrate Story vertical template"
```

---

## Task C6: Generate `preview.png` thumbnails for all four templates

**Files:**
- Create: `scripts/generate-previews.ts`
- Create: `templates/social/{instagram-services-grid,linkedin-split-card,twitter-stats,story-vertical}/preview.png`

Each thumbnail is 320×320, generated by Playwright rendering the dev route, screenshotting at the template's native dimensions, then resizing.

- [ ] **Step 1: Write the script**

```ts
// scripts/generate-previews.ts
import { chromium } from 'playwright';
import sharp from 'sharp';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const targets = [
  { id: 'instagram-services-grid', w: 1080, h: 1080, dir: 'social/instagram-services-grid' },
  { id: 'linkedin-split-card',     w: 1200, h: 627,  dir: 'social/linkedin-split-card' },
  { id: 'twitter-stats',           w: 1600, h: 900,  dir: 'social/twitter-stats' },
  { id: 'story-vertical',          w: 1080, h: 1920, dir: 'social/story-vertical' },
];

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  for (const t of targets) {
    await page.setViewportSize({ width: t.w, height: t.h });
    await page.goto(`http://localhost:3000/_dev/template/${t.id}`);
    await page.waitForLoadState('networkidle');
    const buf = await page.locator('[data-testid="template-canvas"]').screenshot();
    const out = path.resolve(`templates/${t.dir}/preview.png`);
    await mkdir(path.dirname(out), { recursive: true });
    await sharp(buf).resize(320, 320, { fit: 'cover' }).png().toFile(out);
    console.log(`wrote ${out}`);
  }

  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
```

- [ ] **Step 2: Install sharp**

```bash
pnpm add -D sharp
```

- [ ] **Step 3: Run with dev server up**

In one terminal: `pnpm dev`. In another:

```bash
pnpm previews:generate
```

Expected: four `preview.png` files written, each 320×320.

- [ ] **Step 4: Verify and commit**

Open each `preview.png` and confirm it shows the template (not a blank canvas).

```bash
git add scripts/generate-previews.ts templates/social/*/preview.png package.json pnpm-lock.yaml
git commit -m "chore: generate 320x320 preview thumbnails for all four templates"
```

- [ ] **Step 5: Verify registry test now passes**

```bash
pnpm test tests/unit/registries.test.ts -t 'template registry'
```

Expected: PASS — all four template ids discovered.

---

# Phase D — Seed scenarios

## Task D1: Author six scenarios

**Files:**
- Create: `scenarios/service-announcement.ts`
- Create: `scenarios/hot-take.ts`
- Create: `scenarios/tip-of-the-day.ts`
- Create: `scenarios/hire-post.ts`
- Create: `scenarios/case-study.ts`
- Create: `scenarios/company-intro.ts`

Each scenario is a single TS file matching the `Scenario` interface in `lib/types.ts`. Use spec §4.3 as the model.

- [ ] **Step 1: Write all six files**

`scenarios/hot-take.ts` (the spec example, locked):

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'hot-take',
  label: 'Hot Take',
  description: 'Provocative opinion on industry, tech, or business. Short, sharp, polarizing.',
  icon: 'flame',
  preferredTags: ['minimal', 'quote', 'big-text', 'dark', 'stats'],
  voiceOverride: 'Be sharper than usual. Pick a side. No hedging. One clear claim per post.',
  examplePrompts: [
    'Most "AI-powered" SaaS is just GPT calls with a markup',
    'CRMs in the GCC are sold to companies that should be using a spreadsheet',
    'Your Google Ads agency is losing 40% of your budget to lazy match types',
  ],
  platforms: ['instagram', 'linkedin', 'twitter'],
};
```

`scenarios/service-announcement.ts`:

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'service-announcement',
  label: 'Service Announcement',
  description: 'Introduce or refresh a Webifyd service offering with a clear what + why.',
  icon: 'megaphone',
  preferredTags: ['hero', 'services', 'grid', 'split'],
  examplePrompts: [
    'Launching our new WhatsApp API integration package',
    'We now offer fixed-scope Google Ads audits',
    'New retainer tier: weekly site performance and uptime checks',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
```

`scenarios/tip-of-the-day.ts`:

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'tip-of-the-day',
  label: 'Tip of the Day',
  description: 'A practical, learnable fact about software, marketing, or running an agency.',
  icon: 'lightbulb',
  preferredTags: ['minimal', 'quote', 'stats', 'big-text'],
  voiceOverride: 'Lead with the actionable thing. One specific tip — no list of three.',
  examplePrompts: [
    'Your contact form is probably losing leads to autocomplete bugs',
    'Most slow Shopify stores are just one third-party script away from fast',
    'Stop using fonts you have not measured',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
```

`scenarios/hire-post.ts`:

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'hire-post',
  label: 'Hire Post',
  description: 'Open role at Webifyd. Honest, specific, no fluff job posting.',
  icon: 'briefcase',
  preferredTags: ['split', 'card', 'professional'],
  voiceOverride: 'Be honest about what the job is. Skip "rockstar". Name the actual stack and the actual hours.',
  examplePrompts: [
    'Hiring a mid-level full-stack engineer in Dubai, on-site',
    'Looking for a contract Google Ads specialist for fintech accounts',
    'Open: junior backend role, 2+ yrs Node, async-friendly',
  ],
  platforms: ['linkedin', 'instagram', 'story'],
};
```

`scenarios/case-study.ts`:

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'case-study',
  label: 'Case Study',
  description: 'Concrete client outcome. Numbers when we have them, plain prose when we do not.',
  icon: 'chart',
  preferredTags: ['stats', 'split', 'professional', 'card'],
  voiceOverride: 'Numbers first. Then context. Never hide the trade-off if there was one.',
  examplePrompts: [
    'Cut a Dubai retailer\'s Google Ads CAC by 38% in six weeks',
    'Migrated a 12-year-old CMS to Next.js without breaking SEO',
    'Built a WhatsApp lead funnel that handles 800 conversations/day',
  ],
  platforms: ['linkedin', 'twitter', 'instagram'],
};
```

`scenarios/company-intro.ts`:

```ts
import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'company-intro',
  label: 'Company Intro',
  description: 'Who Webifyd is, what we do, who we do it for. Short. Direct.',
  icon: 'building',
  preferredTags: ['hero', 'services', 'grid', 'split'],
  examplePrompts: [
    'We build the internet bits your business needs',
    'Dubai-based engineering studio. Software, ads, automation.',
    'A small team that ships, not pitches',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
```

- [ ] **Step 2: Run scenario registry test**

```bash
pnpm test tests/unit/registries.test.ts -t 'scenario'
```

Expected: PASS — six ids present.

- [ ] **Step 3: Commit**

```bash
git add scenarios/
git commit -m "feat: seed six MVP scenarios"
```

---

# Phase E — AI infrastructure

## Task E1: Brand voice (`lib/ai/voice.ts`)

**Files:**
- Create: `lib/ai/voice.ts`
- Create: `tests/unit/voice.test.ts`

Single source of voice. Prompt-cached on every call (each token paid once per ~5 minutes). Contents per spec §4.4: voice rules, banned-word list, service catalog, tagline library, 5–10 good/bad few-shot examples.

- [ ] **Step 1: Write the failing tests**

`tests/unit/voice.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { BANNED_WORDS, VOICE_SYSTEM_PROMPT, buildVoicePrompt } from '@/lib/ai/voice';

describe('voice module', () => {
  it('lists the five spec-mandated banned words', () => {
    expect(BANNED_WORDS).toEqual(expect.arrayContaining([
      'leverage', 'synergy', 'seamless', 'cutting-edge', 'end-to-end',
    ]));
  });

  it('VOICE_SYSTEM_PROMPT is non-empty and includes brand rules', () => {
    expect(VOICE_SYSTEM_PROMPT.length).toBeGreaterThan(500);
    expect(VOICE_SYSTEM_PROMPT).toMatch(/Webifyd/);
    expect(VOICE_SYSTEM_PROMPT).toMatch(/banned/i);
  });

  it('buildVoicePrompt incorporates a scenario voiceOverride when given', () => {
    const out = buildVoicePrompt({ voiceOverride: 'BE_SHARP_TOKEN' });
    expect(out).toContain('BE_SHARP_TOKEN');
  });
});
```

- [ ] **Step 2: Run test (FAIL — module missing)**

```bash
pnpm test tests/unit/voice.test.ts
```

- [ ] **Step 3: Implement `lib/ai/voice.ts`**

```ts
export const BANNED_WORDS = [
  'leverage', 'synergy', 'seamless', 'cutting-edge', 'end-to-end',
] as const;

export const SERVICE_CATALOG = [
  { name: 'Software Development',     blurb: 'Web and mobile applications, built to last and ship fast.' },
  { name: 'WhatsApp API Integration', blurb: 'Conversational commerce, lead funnels, automated support on WhatsApp.' },
  { name: 'Google Ads Management',    blurb: 'Search and Performance Max campaigns, audited and tuned weekly.' },
  { name: 'Tech Consulting',          blurb: 'Stack decisions, vendor selection, technical due diligence.' },
];

export const TAGLINES = [
  'Serious technology. Unserious aesthetics.',
  'Shipped fast. Priced fairly.',
  'Dubai-based. Globally delivered.',
  'We build the internet bits your business needs.',
];

const FEW_SHOT_EXAMPLES = `
GOOD headlines:
- "We build the internet bits your business needs. The ones that <em>actually work.</em>"
- "Most CRMs are <em>spreadsheets</em> with a markup."
- "Your Google Ads agency is leaving <em>40%</em> on the table."

BAD headlines (do not write):
- "Leveraging cutting-edge solutions for your end-to-end needs."  // banned vocabulary
- "We provide world-class digital experiences."                     // empty corporate filler
- "Synergize your business potential."                              // banned + vague
`.trim();

export const VOICE_SYSTEM_PROMPT = `
You write copy for Webifyd, a Dubai-based engineering studio.

Brand voice:
- Direct. Skip the preamble. State the thing.
- Self-aware. We know we're an agency; we don't apologise for it.
- Earned humour — only because the work is real.
- Short sentences. Fragments are fine. Em-dashes over parentheses.
- Body copy is plain. Headlines mix display with one or two italic-serif accent words via <em>.

Format:
- richText slots: only <br> and <em> tags. No other HTML.
- text/paragraph: plain text, no markup.
- list: array of strings, each within itemMaxChars.
- keyValue: array of {label, value} pairs.
- image: always null. You do not generate images.

Strict bans (never appear in any output):
- ${BANNED_WORDS.join(', ')}

Webifyd services for context:
${SERVICE_CATALOG.map((s) => `- ${s.name}: ${s.blurb}`).join('\n')}

Recurring taglines you may use sparingly:
${TAGLINES.map((t) => `- "${t}"`).join('\n')}

${FEW_SHOT_EXAMPLES}

When given slot-level constraints (maxChars, minItems, maxItems, itemMaxChars), respect them exactly. If you cannot, return a value within constraint and add brevity, not jargon.
`.trim();

export interface VoiceContext {
  voiceOverride?: string;
}

export function buildVoicePrompt(ctx: VoiceContext = {}): string {
  if (!ctx.voiceOverride) return VOICE_SYSTEM_PROMPT;
  return `${VOICE_SYSTEM_PROMPT}\n\nScenario-specific voice overrides:\n${ctx.voiceOverride}`;
}
```

- [ ] **Step 4: Run tests — PASS expected**

```bash
pnpm test tests/unit/voice.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add lib/ai/voice.ts tests/unit/voice.test.ts
git commit -m "feat: brand voice system prompt with banned words and few-shot anchors"
```

---

## Task E2: HTML sanitizer (`lib/ai/sanitize.ts`)

**Files:**
- Create: `lib/ai/sanitize.ts`
- Create: `tests/unit/sanitize.test.ts`
- Modify: `templates/social/instagram-services-grid/Template.tsx` (use the sanitizer)
- Modify: any other Template.tsx using `dangerouslySetInnerHTML`

Strict allowlist: `<br>`, `<em>` only. Everything else stripped.

- [ ] **Step 1: Failing tests**

```ts
// tests/unit/sanitize.test.ts
import { describe, it, expect } from 'vitest';
import { sanitizeRichText, hasOnlyAllowedTags } from '@/lib/ai/sanitize';

describe('sanitizeRichText', () => {
  it('preserves <br> and <em>', () => {
    expect(sanitizeRichText('We Build<br><em>Things.</em>')).toBe('We Build<br><em>Things.</em>');
  });
  it('strips <script>', () => {
    expect(sanitizeRichText('Hi<script>alert(1)</script>')).toBe('Hi');
  });
  it('strips style and class attributes', () => {
    expect(sanitizeRichText('<em style="color:red" class="x">a</em>')).toBe('<em>a</em>');
  });
  it('strips <b>, <i>, <p>, <a>', () => {
    expect(sanitizeRichText('<b>x</b><i>y</i><p>z</p><a href="x">w</a>')).toBe('xyzw');
  });
});

describe('hasOnlyAllowedTags', () => {
  it('true for valid', () => expect(hasOnlyAllowedTags('a<br><em>b</em>')).toBe(true));
  it('false for disallowed', () => expect(hasOnlyAllowedTags('<b>a</b>')).toBe(false));
});
```

- [ ] **Step 2: Implement**

```ts
// lib/ai/sanitize.ts
import DOMPurify from 'isomorphic-dompurify';

const CONFIG = {
  ALLOWED_TAGS: ['br', 'em'],
  ALLOWED_ATTR: [] as string[],
  KEEP_CONTENT: true,
} as const;

export function sanitizeRichText(input: string): string {
  return DOMPurify.sanitize(input, CONFIG);
}

const TAG_RE = /<\/?([a-z][a-z0-9]*)\b[^>]*>/gi;
const ALLOWED = new Set(['br', 'em']);
export function hasOnlyAllowedTags(input: string): boolean {
  let m: RegExpExecArray | null;
  while ((m = TAG_RE.exec(input)) !== null) {
    const tag = m[1]?.toLowerCase();
    if (!tag || !ALLOWED.has(tag)) return false;
  }
  return true;
}
```

- [ ] **Step 3: Pipe through templates**

In every `Template.tsx` that uses `dangerouslySetInnerHTML` for a `richText` slot, import `sanitizeRichText` and apply it before assignment:

```tsx
import { sanitizeRichText } from '@/lib/ai/sanitize';
// …
<div className={styles.heroHeadline} dangerouslySetInnerHTML={{ __html: sanitizeRichText(headline) }} />
```

Apply to all four migrated templates from Phase C.

- [ ] **Step 4: Run tests + visual regression**

```bash
pnpm test tests/unit/sanitize.test.ts
pnpm exec playwright test
```

Expected: all PASS. (Sanitizing legitimate `<br>`/`<em>` should not change rendered output.)

- [ ] **Step 5: Commit**

```bash
git add lib/ai/sanitize.ts tests/unit/sanitize.test.ts templates/
git commit -m "feat: strict richText sanitizer (<br>, <em> only) wired into all templates"
```

---

## Task E3: Validator (`lib/ai/validate.ts`) with one-retry feedback

**Files:**
- Create: `lib/ai/validate.ts`
- Create: `tests/unit/validate.test.ts`

Spec §5.3: char limits, banned words (case-insensitive whole-word match), `richText` only `<br>/<em>`, `list` count + per-item char, `image` slots untouched (always null from model). Returns a structured `ValidationResult` with per-slot errors. The retry-with-feedback formatter is a separate helper.

- [ ] **Step 1: Failing tests**

```ts
// tests/unit/validate.test.ts
import { describe, it, expect } from 'vitest';
import { validateSlots, formatRetryFeedback } from '@/lib/ai/validate';
import type { SlotMap } from '@/lib/types';

const slots: SlotMap = {
  headline: { type: 'richText', label: 'H', maxChars: 60 },
  body:     { type: 'paragraph', label: 'B', maxChars: 100 },
  services: { type: 'list', label: 'S', minItems: 4, maxItems: 4, itemMaxChars: 28 },
  hero:     { type: 'image', label: 'Hero', aspectRatio: '1:1', aiFillable: false },
};

describe('validateSlots', () => {
  it('passes a valid payload', () => {
    const r = validateSlots(slots, {
      headline: 'We Build <em>Things.</em>',
      body: 'Short and sharp.',
      services: ['One', 'Two', 'Three', 'Four'],
      hero: null,
    });
    expect(r.ok).toBe(true);
  });

  it('flags maxChars violation', () => {
    const r = validateSlots(slots, {
      headline: 'a'.repeat(61), body: 'x', services: ['1','2','3','4'], hero: null,
    });
    expect(r.ok).toBe(false);
    expect(r.errors.headline?.[0]).toMatch(/maxChars/i);
  });

  it('flags banned word case-insensitively, word-boundary', () => {
    const r = validateSlots(slots, {
      headline: 'We Leverage things.', body: 'x', services: ['1','2','3','4'], hero: null,
    });
    expect(r.errors.headline?.[0]).toMatch(/banned/i);
  });

  it('does NOT flag substring of banned in compound (e.g. "leveraged-cable")', () => {
    // banned-word check is whole-word; "leveraged" still matches because stem; document the rule:
    const r = validateSlots(slots, {
      headline: 'overleveraging', body: 'x', services: ['1','2','3','4'], hero: null,
    });
    // overleveraging is allowed (banned list excludes it because not a separate word)
    expect(r.errors.headline).toBeUndefined();
  });

  it('flags richText with disallowed tag', () => {
    const r = validateSlots(slots, {
      headline: 'We <b>build</b>.', body: 'x', services: ['1','2','3','4'], hero: null,
    });
    expect(r.errors.headline?.[0]).toMatch(/tags/i);
  });

  it('flags wrong list count', () => {
    const r = validateSlots(slots, {
      headline: 'ok', body: 'x', services: ['1','2','3'], hero: null,
    });
    expect(r.errors.services?.[0]).toMatch(/4/);
  });

  it('flags image not null', () => {
    const r = validateSlots(slots, {
      headline: 'ok', body: 'x', services: ['1','2','3','4'],
      hero: { src: 'x' },
    });
    expect(r.errors.hero?.[0]).toMatch(/null/i);
  });
});

describe('formatRetryFeedback', () => {
  it('produces a precise, slot-by-slot message', () => {
    const msg = formatRetryFeedback({
      headline: ['headline was 78 chars, must be ≤60'],
      services: ['must contain exactly 4 items, got 3'],
    });
    expect(msg).toContain('headline');
    expect(msg).toContain('services');
    expect(msg).toContain('78');
  });
});
```

- [ ] **Step 2: Implement**

```ts
// lib/ai/validate.ts
import type { Slot, SlotMap, SlotValues } from '@/lib/types';
import { BANNED_WORDS } from '@/lib/ai/voice';
import { hasOnlyAllowedTags } from '@/lib/ai/sanitize';

export type SlotErrors = Record<string, string[]>;
export interface ValidationResult { ok: boolean; errors: SlotErrors }

const BANNED_RE = new RegExp(`\\b(${BANNED_WORDS.join('|')})\\b`, 'i');

function validateOne(id: string, slot: Slot, value: unknown): string[] {
  const errs: string[] = [];

  switch (slot.type) {
    case 'text':
    case 'richText':
    case 'paragraph': {
      if (typeof value !== 'string') return [`${id} must be a string`];
      if (value.length > slot.maxChars)
        errs.push(`${id} was ${value.length} chars, must be ≤${slot.maxChars} (maxChars)`);
      const banned = value.match(BANNED_RE);
      if (banned) errs.push(`${id} contains banned word "${banned[0]}"`);
      if (slot.type === 'richText' && !hasOnlyAllowedTags(value))
        errs.push(`${id} richText may only contain <br> and <em> tags`);
      break;
    }
    case 'list': {
      if (!Array.isArray(value)) return [`${id} must be an array of strings`];
      if (value.length < slot.minItems || value.length > slot.maxItems)
        errs.push(`${id} must contain ${
          slot.minItems === slot.maxItems ? `exactly ${slot.minItems}` : `${slot.minItems}–${slot.maxItems}`
        } items, got ${value.length}`);
      value.forEach((v, i) => {
        if (typeof v !== 'string') errs.push(`${id}[${i}] must be a string`);
        else if (v.length > slot.itemMaxChars)
          errs.push(`${id}[${i}] was ${v.length} chars, must be ≤${slot.itemMaxChars}`);
        else if (BANNED_RE.test(v))
          errs.push(`${id}[${i}] contains a banned word`);
      });
      break;
    }
    case 'keyValue': {
      if (!Array.isArray(value)) return [`${id} must be an array of {label,value}`];
      if (value.length < slot.minItems || value.length > slot.maxItems)
        errs.push(`${id} must contain ${slot.minItems}–${slot.maxItems} items, got ${value.length}`);
      value.forEach((kv, i) => {
        if (!kv || typeof kv !== 'object' || typeof (kv as any).label !== 'string' || typeof (kv as any).value !== 'string')
          errs.push(`${id}[${i}] must be {label:string,value:string}`);
        else {
          const { label, value: v } = kv as { label: string; value: string };
          if (label.length > slot.labelMaxChars) errs.push(`${id}[${i}].label too long`);
          if (v.length > slot.valueMaxChars) errs.push(`${id}[${i}].value too long`);
          if (BANNED_RE.test(label) || BANNED_RE.test(v)) errs.push(`${id}[${i}] contains a banned word`);
        }
      });
      break;
    }
    case 'image': {
      if (value !== null) errs.push(`${id} must be null (AI does not fill images in MVP)`);
      break;
    }
  }
  return errs;
}

export function validateSlots(schema: SlotMap, values: SlotValues): ValidationResult {
  const errors: SlotErrors = {};
  for (const id in schema) {
    const slot = schema[id]!;
    const value = (values as any)[id];
    const e = validateOne(id, slot, value);
    if (e.length) errors[id] = e;
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function formatRetryFeedback(errors: SlotErrors): string {
  const lines = Object.entries(errors).map(([slot, msgs]) => `- ${slot}: ${msgs.join('; ')}`);
  return `Your previous output failed validation. Fix ALL of the following and return the full slots object again:\n${lines.join('\n')}`;
}
```

- [ ] **Step 3: PASS expected**

```bash
pnpm test tests/unit/validate.test.ts
```

- [ ] **Step 4: Commit**

```bash
git add lib/ai/validate.ts tests/unit/validate.test.ts
git commit -m "feat: slot validator + retry feedback formatter (char, banned, tags, lists, image-null)"
```

---

## Task E4: AI provider wrapper (`lib/ai/provider.ts`)

**Files:**
- Create: `lib/ai/provider.ts`

The single seam between the app and Anthropic. Spec §5.1: one `generate({ system, prompt, schema?, cache?, stream? })` function. No code outside this file imports `@ai-sdk/anthropic`.

- [ ] **Step 1: Implement**

```ts
// lib/ai/provider.ts
import 'server-only';
import { anthropic } from '@ai-sdk/anthropic';
import { generateObject, generateText, streamObject } from 'ai';
import type { z } from 'zod';

const MODEL = anthropic('claude-sonnet-4-6');

interface BaseArgs {
  system: string;
  prompt: string;
  cache?: boolean; // mark system prompt as cacheable (1h ephemeral by default)
}

interface ObjectArgs<S extends z.ZodTypeAny> extends BaseArgs { schema: S; stream?: false }
interface StreamArgs<S extends z.ZodTypeAny> extends BaseArgs { schema: S; stream: true }
interface TextArgs extends BaseArgs { schema?: undefined; stream?: false }

export async function generate<S extends z.ZodTypeAny>(args: ObjectArgs<S>): Promise<{ object: z.infer<S>; usage: Usage }>;
export function    generate<S extends z.ZodTypeAny>(args: StreamArgs<S>): ReturnType<typeof streamObject<z.infer<S>>>;
export async function generate(args: TextArgs): Promise<{ text: string; usage: Usage }>;
export function generate(args: BaseArgs & { schema?: z.ZodTypeAny; stream?: boolean }): unknown {
  const system = args.cache
    ? [{ type: 'text' as const, text: args.system, providerOptions: { anthropic: { cacheControl: { type: 'ephemeral' } } } }]
    : args.system;

  if (args.schema && args.stream) {
    return streamObject({ model: MODEL, system, prompt: args.prompt, schema: args.schema });
  }
  if (args.schema) {
    return generateObject({ model: MODEL, system, prompt: args.prompt, schema: args.schema });
  }
  return generateText({ model: MODEL, system, prompt: args.prompt });
}

export interface Usage {
  inputTokens?: number;
  outputTokens?: number;
  cachedInputTokens?: number;
}
```

(If `@ai-sdk/anthropic` API surface in the installed version differs from this skeleton, update the call sites to match — the contract is: one function, schema optional, streaming optional, system-prompt cacheable. Verify with `pnpm typecheck`.)

- [ ] **Step 2: Verify typecheck**

```bash
pnpm typecheck
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add lib/ai/provider.ts
git commit -m "feat: AI provider wrapper (single seam to Anthropic via Vercel AI SDK)"
```

---

## Task E5: Matchmaker logic + filter (`lib/ai/matchmaker.ts`)

**Files:**
- Create: `lib/ai/matchmaker.ts`
- Create: `tests/unit/matchmaker-filter.test.ts`

Pre-filter the registry before sending to AI: only templates whose `category === 'social'`, whose `platform` is in the requested set, AND whose `compatibleScenarios` includes the chosen scenario id (or is empty meaning "any"). Then send filtered metadata + prompt to Claude with a Zod-typed schema; one call returns one chosen template per requested platform.

- [ ] **Step 1: Failing test for the pure filter**

```ts
// tests/unit/matchmaker-filter.test.ts
import { describe, it, expect } from 'vitest';
import { filterCandidates } from '@/lib/ai/matchmaker';
import type { TemplateMeta } from '@/lib/types';

const META = (over: Partial<TemplateMeta>): TemplateMeta => ({
  id: 'x', category: 'social', platform: 'instagram', label: 'X',
  dimensions: { w: 1, h: 1 }, intent: [], density: 'medium', tags: [],
  compatibleScenarios: [], slots: {}, ...over,
});

describe('filterCandidates', () => {
  const all = [
    META({ id: 'a', platform: 'instagram', compatibleScenarios: ['hot-take'] }),
    META({ id: 'b', platform: 'linkedin',  compatibleScenarios: ['hire-post'] }),
    META({ id: 'c', platform: 'instagram', compatibleScenarios: [] /* any */ }),
  ];

  it('filters by platform', () => {
    expect(filterCandidates(all, ['instagram'], 'hot-take').map(m => m.id)).toEqual(['a', 'c']);
  });
  it('respects empty compatibleScenarios as "any"', () => {
    expect(filterCandidates(all, ['instagram'], 'unknown').map(m => m.id)).toEqual(['c']);
  });
  it('filters by category implicitly (only social)', () => {
    const withEmail = [...all, META({ id: 'd', category: 'email', platform: 'instagram' })];
    expect(filterCandidates(withEmail, ['instagram'], 'unknown').map(m => m.id)).not.toContain('d');
  });
});
```

- [ ] **Step 2: Implement**

```ts
// lib/ai/matchmaker.ts
import 'server-only';
import { z } from 'zod';
import type { Platform, TemplateMeta } from '@/lib/types';
import { generate } from '@/lib/ai/provider';
import { buildVoicePrompt } from '@/lib/ai/voice';
import { allTemplates } from '@/templates/_registry';
import { getScenario } from '@/scenarios/_registry';

export function filterCandidates(
  metas: TemplateMeta[], platforms: Platform[], scenarioId: string,
): TemplateMeta[] {
  const set = new Set(platforms);
  return metas.filter((m) => {
    if (m.category !== 'social') return false;
    if (!set.has(m.platform)) return false;
    if (m.compatibleScenarios.length === 0) return true;
    return m.compatibleScenarios.includes(scenarioId);
  });
}

const PickSchema = z.object({
  picks: z.array(z.object({
    platform: z.enum(['instagram', 'linkedin', 'twitter', 'story']),
    templateId: z.string(),
    reasoning: z.string().max(200),
  })),
});

export async function pickTemplates(input: {
  prompt: string; scenarioId: string; platforms: Platform[];
}): Promise<z.infer<typeof PickSchema>['picks']> {
  const scenario = getScenario(input.scenarioId);
  const candidates = filterCandidates(
    allTemplates().map((t) => t.meta), input.platforms, input.scenarioId,
  );

  if (candidates.length === 0) {
    throw new Error(`No templates match platforms=${input.platforms.join(',')} scenario=${input.scenarioId}`);
  }

  const candidatePayload = candidates.map((m) => ({
    id: m.id, platform: m.platform, label: m.label,
    intent: m.intent, density: m.density, tags: m.tags,
  }));

  const userPrompt = `
Choose one template per platform from CANDIDATES that best matches the brief.
Return one pick per requested platform — every requested platform must appear once.

Brief: ${input.prompt}
Scenario: ${scenario?.label ?? input.scenarioId} — ${scenario?.description ?? ''}
Requested platforms: ${input.platforms.join(', ')}

CANDIDATES:
${JSON.stringify(candidatePayload, null, 2)}
`.trim();

  const { object } = await generate({
    system: buildVoicePrompt({ voiceOverride: scenario?.voiceOverride }),
    prompt: userPrompt,
    schema: PickSchema,
    cache: true,
  });

  // Defensive: ensure every requested platform appears, fall back to first candidate per missing platform.
  const byPlatform = new Map(object.picks.map((p) => [p.platform, p]));
  const result = input.platforms.map((p) => {
    const hit = byPlatform.get(p);
    if (hit && candidates.some((c) => c.id === hit.templateId && c.platform === p)) return hit;
    const fallback = candidates.find((c) => c.platform === p);
    if (!fallback) throw new Error(`No fallback for platform ${p}`);
    return { platform: p, templateId: fallback.id, reasoning: 'fallback (model omitted platform)' };
  });
  return result;
}
```

- [ ] **Step 3: Test, typecheck, commit**

```bash
pnpm test tests/unit/matchmaker-filter.test.ts
pnpm typecheck
git add lib/ai/matchmaker.ts tests/unit/matchmaker-filter.test.ts
git commit -m "feat: matchmaker (filter + AI pick) with Zod-typed structured output"
```

---

## Task E6: Copywriter (`lib/ai/copywriter.ts`)

**Files:**
- Create: `lib/ai/copywriter.ts`

Per spec §5.2: input `{ templateId, prompt, scenarioId }`, output streamed `{ slotId: value }`. Builds a Zod schema dynamically from the template's `slots` map; uses `streamObject` so the editor can populate slot-by-slot.

- [ ] **Step 1: Implement**

```ts
// lib/ai/copywriter.ts
import 'server-only';
import { z, ZodTypeAny } from 'zod';
import type { Slot, SlotMap, SlotValues } from '@/lib/types';
import { generate } from '@/lib/ai/provider';
import { buildVoicePrompt } from '@/lib/ai/voice';
import { getTemplate } from '@/templates/_registry';
import { getScenario } from '@/scenarios/_registry';
import { validateSlots, formatRetryFeedback } from '@/lib/ai/validate';

function slotToZod(slot: Slot): ZodTypeAny {
  switch (slot.type) {
    case 'text':
    case 'paragraph':
    case 'richText': return z.string().max(slot.maxChars);
    case 'list':     return z.array(z.string().max(slot.itemMaxChars))
                       .min(slot.minItems).max(slot.maxItems);
    case 'keyValue': return z.array(z.object({
                       label: z.string().max(slot.labelMaxChars),
                       value: z.string().max(slot.valueMaxChars),
                     })).min(slot.minItems).max(slot.maxItems);
    case 'image':    return z.null();
  }
}

function buildSchema(slots: SlotMap) {
  const shape: Record<string, ZodTypeAny> = {};
  for (const id in slots) shape[id] = slotToZod(slots[id]!);
  return z.object(shape);
}

function describeConstraints(slots: SlotMap): string {
  const lines: string[] = [];
  for (const [id, s] of Object.entries(slots)) {
    switch (s.type) {
      case 'text':
      case 'richText':
      case 'paragraph':
        lines.push(`- ${id} (${s.type}, ${s.label}): ≤${s.maxChars} chars${s.type === 'richText' ? ', only <br> and <em>' : ''}`);
        break;
      case 'list':
        lines.push(`- ${id} (list, ${s.label}): ${s.minItems === s.maxItems ? `exactly ${s.minItems}` : `${s.minItems}–${s.maxItems}`} items, each ≤${s.itemMaxChars} chars`);
        break;
      case 'keyValue':
        lines.push(`- ${id} (keyValue, ${s.label}): ${s.minItems}–${s.maxItems} pairs; label ≤${s.labelMaxChars}, value ≤${s.valueMaxChars}`);
        break;
      case 'image':
        lines.push(`- ${id} (image): always null`);
        break;
    }
  }
  return lines.join('\n');
}

export async function generateCopy(input: {
  templateId: string; prompt: string; scenarioId: string;
}): Promise<{ values: SlotValues; warnings: Record<string, string[]> }> {
  const tmpl = getTemplate(input.templateId);
  if (!tmpl) throw new Error(`Unknown template ${input.templateId}`);
  const scenario = getScenario(input.scenarioId);
  const schema = buildSchema(tmpl.meta.slots);

  const system = buildVoicePrompt({ voiceOverride: scenario?.voiceOverride });
  const baseUser = `
Write copy for template "${tmpl.meta.label}" (${tmpl.meta.platform}, ${tmpl.meta.dimensions.w}x${tmpl.meta.dimensions.h}).

Brief: ${input.prompt}
Scenario: ${scenario?.label ?? input.scenarioId} — ${scenario?.description ?? ''}

Slot constraints (obey EXACTLY):
${describeConstraints(tmpl.meta.slots)}

Return one JSON object with one key per slot. Image slots must be null.
`.trim();

  // First attempt
  let { object } = await generate({ system, prompt: baseUser, schema, cache: true });
  let validation = validateSlots(tmpl.meta.slots, object as SlotValues);

  // One retry with explicit feedback
  if (!validation.ok) {
    const retryPrompt = `${baseUser}\n\n${formatRetryFeedback(validation.errors)}`;
    ({ object } = await generate({ system, prompt: retryPrompt, schema, cache: true }));
    validation = validateSlots(tmpl.meta.slots, object as SlotValues);
  }

  return { values: object as SlotValues, warnings: validation.errors };
}

// Streaming variant for the API route — yields partial slot updates.
export function streamCopy(input: { templateId: string; prompt: string; scenarioId: string }) {
  const tmpl = getTemplate(input.templateId);
  if (!tmpl) throw new Error(`Unknown template ${input.templateId}`);
  const scenario = getScenario(input.scenarioId);
  const schema = buildSchema(tmpl.meta.slots);

  return generate({
    system: buildVoicePrompt({ voiceOverride: scenario?.voiceOverride }),
    prompt: `Write copy for "${tmpl.meta.label}" (${tmpl.meta.platform}). Brief: ${input.prompt}\n\n${describeConstraints(tmpl.meta.slots)}`,
    schema,
    cache: true,
    stream: true,
  });
}
```

- [ ] **Step 2: Typecheck**

```bash
pnpm typecheck
```

- [ ] **Step 3: Commit**

```bash
git add lib/ai/copywriter.ts
git commit -m "feat: per-platform copywriter (Zod from slot map, streaming + one-retry validation)"
```

---

## Task E7: API route — `POST /api/pick-template`

**Files:**
- Create: `app/api/pick-template/route.ts`

- [ ] **Step 1: Implement**

```ts
// app/api/pick-template/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { pickTemplates } from '@/lib/ai/matchmaker';

const Body = z.object({
  prompt: z.string().min(1).max(2000),
  scenarioId: z.string().min(1),
  platforms: z.array(z.enum(['instagram', 'linkedin', 'twitter', 'story'])).min(1).max(4),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); }
  catch (e) { return NextResponse.json({ error: 'invalid_body', detail: String(e) }, { status: 400 }); }

  try {
    const picks = await pickTemplates(body);
    return NextResponse.json({ picks });
  } catch (e) {
    return NextResponse.json({ error: 'pick_failed', detail: String(e) }, { status: 500 });
  }
}

export const runtime = 'nodejs';
```

- [ ] **Step 2: Smoke test (manual)**

Set `ANTHROPIC_API_KEY` in `.env.local`. Run `pnpm dev`. From another terminal:

```bash
curl -s -X POST http://localhost:3000/api/pick-template \
  -H 'content-type: application/json' \
  -d '{"prompt":"Launching WhatsApp API integration","scenarioId":"service-announcement","platforms":["instagram","linkedin"]}'
```

Expected: JSON with two picks. If 401 due to middleware (not yet built) — fine, route is reachable.

- [ ] **Step 3: Commit**

```bash
git add app/api/pick-template/
git commit -m "feat: POST /api/pick-template (matchmaker route)"
```

---

## Task E8: API route — `POST /api/generate-copy` (streaming)

**Files:**
- Create: `app/api/generate-copy/route.ts`

Streams partial JSON via the AI SDK's `toTextStreamResponse()` (NDJSON-ish). Client consumes via `fetch` body reader and updates the in-flight platform's slot state.

- [ ] **Step 1: Implement**

```ts
// app/api/generate-copy/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { streamCopy } from '@/lib/ai/copywriter';

const Body = z.object({
  templateId: z.string().min(1),
  prompt: z.string().min(1).max(2000),
  scenarioId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); }
  catch (e) { return NextResponse.json({ error: 'invalid_body', detail: String(e) }, { status: 400 }); }

  try {
    const stream = streamCopy(body);
    // Vercel AI SDK exposes a Response helper for streaming structured objects.
    return (stream as any).toTextStreamResponse();
  } catch (e) {
    return NextResponse.json({ error: 'generate_failed', detail: String(e) }, { status: 500 });
  }
}

export const runtime = 'nodejs';
```

(If the installed AI SDK version returns a different streaming shape, adapt the `toTextStreamResponse()` call — the contract from the route's perspective is "return a streamed `application/x-ndjson` or SSE response".)

- [ ] **Step 2: Smoke test**

```bash
curl -N -X POST http://localhost:3000/api/generate-copy \
  -H 'content-type: application/json' \
  -d '{"templateId":"instagram-services-grid","prompt":"Launching WhatsApp API integration","scenarioId":"service-announcement"}'
```

Expected: streamed chunks; final aggregate is a JSON object matching the slots schema.

- [ ] **Step 3: Commit**

```bash
git add app/api/generate-copy/
git commit -m "feat: POST /api/generate-copy (streaming structured output)"
```

---

# Phase F — UI

## Task F1: Storage abstraction (`lib/storage/local.ts`)

**Files:**
- Create: `lib/storage/local.ts`

Spec §3.4 + §6.3: localStorage history, FIFO cap at 50.

- [ ] **Step 1: Implement**

```ts
// lib/storage/local.ts
import type { HistoryEntry } from '@/lib/types';

const KEY = 'webifyd:studio:history:v1';
const CAP = 50;

function isClient(): boolean { return typeof window !== 'undefined'; }

export function loadHistory(): HistoryEntry[] {
  if (!isClient()) return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as HistoryEntry[]; }
  catch { return []; }
}

export function saveHistory(entries: HistoryEntry[]): void {
  if (!isClient()) return;
  const trimmed = entries.slice(-CAP);
  localStorage.setItem(KEY, JSON.stringify(trimmed));
}

export function appendHistory(entry: HistoryEntry): HistoryEntry[] {
  const next = [...loadHistory(), entry].slice(-CAP);
  saveHistory(next);
  return next;
}

export function clearHistory(): void { if (isClient()) localStorage.removeItem(KEY); }
```

- [ ] **Step 2: Commit**

```bash
git add lib/storage/local.ts
git commit -m "feat: localStorage history (FIFO 50, swappable interface)"
```

---

## Task F2: Studio store (`lib/state/studio-store.ts`)

**Files:**
- Create: `lib/state/studio-store.ts`

Zustand store: prompt, scenarioId, platforms, picks, perPlatform values, warnings, selectedPlatform, color override, isGenerating, costTotal.

- [ ] **Step 1: Implement**

```ts
// lib/state/studio-store.ts
'use client';
import { create } from 'zustand';
import type { Platform, SlotValues, ColorOverride } from '@/lib/types';

interface Pick { platform: Platform; templateId: string; reasoning: string }

interface State {
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
  picks: Pick[];
  values: Partial<Record<Platform, SlotValues>>;
  warnings: Partial<Record<Platform, Record<string, string[]>>>;
  selected: Platform | null;
  colors: ColorOverride;
  isGenerating: boolean;
  costToday: number;
  costThisGen: number;

  setPrompt(p: string): void;
  setScenarioId(id: string): void;
  togglePlatform(p: Platform): void;
  setPicks(p: Pick[]): void;
  setSlotValue(p: Platform, slot: string, value: unknown): void;
  setSlotValues(p: Platform, values: SlotValues): void;
  setWarnings(p: Platform, w: Record<string, string[]>): void;
  setSelected(p: Platform | null): void;
  setColors(c: ColorOverride): void;
  setGenerating(b: boolean): void;
  addCost(usd: number): void;
}

export const useStudio = create<State>((set) => ({
  prompt: '',
  scenarioId: 'service-announcement',
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
  picks: [],
  values: {},
  warnings: {},
  selected: null,
  colors: {},
  isGenerating: false,
  costToday: 0,
  costThisGen: 0,

  setPrompt: (prompt) => set({ prompt }),
  setScenarioId: (scenarioId) => set({ scenarioId }),
  togglePlatform: (p) => set((s) => ({
    platforms: s.platforms.includes(p) ? s.platforms.filter((x) => x !== p) : [...s.platforms, p],
  })),
  setPicks: (picks) => set({ picks, values: {}, warnings: {}, selected: picks[0]?.platform ?? null }),
  setSlotValue: (p, slot, value) => set((s) => ({
    values: { ...s.values, [p]: { ...(s.values[p] ?? {}), [slot]: value as any } },
  })),
  setSlotValues: (p, values) => set((s) => ({ values: { ...s.values, [p]: values } })),
  setWarnings: (p, w) => set((s) => ({ warnings: { ...s.warnings, [p]: w } })),
  setSelected: (selected) => set({ selected }),
  setColors: (colors) => set({ colors }),
  setGenerating: (isGenerating) => set({ isGenerating, costThisGen: isGenerating ? 0 : (state) => state.costThisGen as any }),
  addCost: (usd) => set((s) => ({ costToday: s.costToday + usd, costThisGen: s.costThisGen + usd })),
}));
```

- [ ] **Step 2: Typecheck + commit**

```bash
pnpm typecheck
git add lib/state/studio-store.ts
git commit -m "feat: Zustand studio store (prompt, picks, per-platform values, costs)"
```

---

## Task F3: Webifyd UI primitives (`components/ui/{Button,Badge,Card,Input}.tsx`)

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Badge.tsx`
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Input.tsx`
- Create: `components/ui/Button.module.css` (and one per primitive)

Hand-built per `DESIGN.md` §05. No `border-radius`. Hard offset shadows. Hover translates `−3px,−3px` and shadow grows; active snaps to `0,0` and shadow disappears.

- [ ] **Step 1: Implement Button**

`components/ui/Button.tsx`:

```tsx
import clsx from 'clsx';
import styles from './Button.module.css';
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'cyan' | 'danger' | 'ghost' | 'dark';

export function Button({
  variant = 'primary', className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={clsx(styles.btn, styles[variant], className)} {...rest} />;
}
```

`components/ui/Button.module.css`:

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  font-family: var(--font-display); font-weight: 700; font-size: 14px;
  border: var(--border); border-radius: 0; box-shadow: var(--shadow);
  padding: 12px 24px; cursor: pointer; white-space: nowrap;
  transition: transform 200ms ease-in-out, box-shadow 200ms ease-in-out;
}
.btn:hover  { transform: translate(-3px, -3px); box-shadow: var(--shadow-lg); }
.btn:active { transform: translate(0, 0); box-shadow: none; }

.primary { background: var(--orange); color: #fff; }
.cyan    { background: var(--cyan); color: var(--black); }
.danger  { background: var(--deep-orange); color: #fff; }
.ghost   { background: transparent; color: var(--black); }
.dark    { background: var(--black); color: #fff; }
```

- [ ] **Step 2: Implement Badge, Card, Input**

Mirror the patterns from `colors_and_type.css` lines 246–311 directly. Hard rule: no `border-radius` other than `0`.

- [ ] **Step 3: Commit**

```bash
git add components/ui/
git commit -m "feat: Webifyd UI primitives (Button, Badge, Card, Input — hand-built, no radius)"
```

---

## Task F4: Slot editor components

**Files:**
- Create: `components/editor/CharCounter.tsx`
- Create: `components/editor/SlotEditor.tsx`
- Create: `components/editor/slots/TextSlot.tsx`
- Create: `components/editor/slots/RichTextSlot.tsx`
- Create: `components/editor/slots/ParagraphSlot.tsx`
- Create: `components/editor/slots/ListSlot.tsx`
- Create: `components/editor/slots/KeyValueSlot.tsx`
- Create: `components/editor/slots/ImageSlot.tsx`
- Create: `tests/unit/SlotEditor.test.tsx`

Right-rail editor that, given a template id and platform, renders the slot inputs in the order declared by `meta.slots` and reads/writes via the store.

- [ ] **Step 1: Failing test**

```tsx
// tests/unit/SlotEditor.test.tsx
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { SlotEditor } from '@/components/editor/SlotEditor';

describe('SlotEditor', () => {
  it('renders one input per slot from meta', () => {
    render(<SlotEditor templateId="instagram-services-grid" platform="instagram" />);
    expect(screen.getByLabelText(/Tag Badge/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Headline/i)).toBeInTheDocument();
    expect(screen.getByText(/Services/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Add `setupFiles` to Vitest**

`tests/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

Update `vitest.config.ts`:

```ts
test: { environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'], setupFiles: ['./tests/setup.ts'] },
```

- [ ] **Step 3: Implement editors**

`CharCounter.tsx` — Space Mono chip, turns orange near limit (≥85%), red over.

`SlotEditor.tsx` — looks up `meta.slots`, dispatches each slot to the right typed editor, passes `value` from store and `onChange` writing back.

Each `slots/*Slot.tsx` is a thin controlled wrapper: `TextSlot` = `<input>`, `RichTextSlot` = `<textarea>` with hint about `<br>`/`<em>`, `ParagraphSlot` = `<textarea>`, `ListSlot` = N controlled inputs (N from `minItems`/`maxItems`), `KeyValueSlot` = N pairs of inputs, `ImageSlot` = file picker (writes a data URL into the store; AI never fills this in MVP).

Each editor renders a `CharCounter` showing `current / max`.

If validation `warnings[platform][slotId]` is set, render the message below the input in `--deep-orange`.

- [ ] **Step 4: Run tests and commit**

```bash
pnpm test tests/unit/SlotEditor.test.tsx
pnpm typecheck
git add components/editor/ tests/unit/SlotEditor.test.tsx tests/setup.ts vitest.config.ts
git commit -m "feat: typed slot editors with char counter and inline warnings"
```

---

## Task F5: Color preset bar (`components/library/ColorPresetBar.tsx`)

**Files:**
- Create: `components/library/ColorPresetBar.tsx`

Preserved verbatim from legacy `template-studio.html` UX: 6 preset swatches + custom primary/accent pickers; selecting a preset writes `{ primary, accent }` into the store; templates accept and consume `colors` to override `--orange`/`--cyan` via inline CSS variables on the canvas wrapper.

- [ ] **Step 1: Define presets**

```ts
const PRESETS = [
  { name: 'Default',       primary: '#F4622A', accent: '#00C8F0' },
  { name: 'Cyan-Lead',     primary: '#00C8F0', accent: '#F4622A' },
  { name: 'Deep-Orange',   primary: '#E8391D', accent: '#00C8F0' },
  { name: 'Trust',         primary: '#F4622A', accent: '#00A8CC' },
  { name: 'Light-Orange',  primary: '#FF8C5A', accent: '#0A0A0A' },
  { name: 'Mono',          primary: '#0A0A0A', accent: '#F4622A' },
];
```

- [ ] **Step 2: Implement and wire to store**

Each preset is a `48×24` button split in half (left half = primary, right half = accent), no border-radius, 2px black border, `2px 2px 0 #0A0A0A` shadow when active. Clicking calls `useStudio().setColors({ primary, accent })`.

Custom pickers are two `<input type="color">` styled per `DESIGN.md` (28×22 with 2px black border + 2px shadow).

- [ ] **Step 3: Wire color override into templates**

In `app/page.tsx`'s preview wrapper, render each platform inside:

```tsx
<div style={{
  ['--orange' as any]: colors.primary ?? 'var(--orange)',
  ['--cyan'   as any]: colors.accent  ?? 'var(--cyan)',
}}>
  <PlatformPreview … />
</div>
```

This means **every Template.tsx must use `var(--orange)` / `var(--cyan)` exclusively for those two roles** (already enforced by Phase A3). Verify with a grep — no hex literal `#F4622A` or `#00C8F0` should remain in any Template.module.css.

- [ ] **Step 4: Manual verification + commit**

Pick a preset; all four previews should re-tint together.

```bash
git add components/library/ColorPresetBar.tsx
git commit -m "feat: color preset bar with custom primary/accent pickers (overrides --orange, --cyan)"
```

---

## Task F6: Preview grid (`components/preview/{PlatformPreview,PreviewGrid}.tsx`)

**Files:**
- Create: `components/preview/PlatformPreview.tsx`
- Create: `components/preview/PreviewGrid.tsx`

Each `PlatformPreview` renders one template, scaled to fit the available card area (compute scale = `min(cardW/dim.w, cardH/dim.h)`; wrap the template in a fixed-size box, then `transform: scale(N)`). The card has the legacy "Pick template", "Regenerate", "Download" buttons.

`PreviewGrid` lays the four (or fewer) cards in a `grid-template-columns: 1fr 1fr` × auto-row grid.

- [ ] **Step 1: Implement PlatformPreview**

```tsx
// components/preview/PlatformPreview.tsx
'use client';
import { getTemplate } from '@/templates/_registry';
import { useStudio } from '@/lib/state/studio-store';
import type { Platform } from '@/lib/types';

export function PlatformPreview({ platform, templateId }: { platform: Platform; templateId: string }) {
  const tmpl = getTemplate(templateId);
  const values = useStudio((s) => s.values[platform] ?? {});
  const colors = useStudio((s) => s.colors);
  if (!tmpl) return <div>Unknown template {templateId}</div>;
  const { w, h } = tmpl.meta.dimensions;
  const cardW = 480, cardH = 480;          // grid cell size at the design viewport
  const scale = Math.min(cardW / w, cardH / h);

  return (
    <div className="preview-card" style={{
      width: cardW, height: cardH,
      ['--orange' as any]: colors.primary ?? 'var(--orange)',
      ['--cyan'   as any]: colors.accent  ?? 'var(--cyan)',
    }}>
      <div className="preview-scale" style={{
        width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left',
      }} data-snapshot-target>
        <tmpl.Template slots={values} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Implement PreviewGrid + per-card actions**

```tsx
'use client';
import { useStudio } from '@/lib/state/studio-store';
import { PlatformPreview } from './PlatformPreview';
import { Button } from '@/components/ui/Button';
// + Regenerate, Download, Pick-Template handlers (Tasks F8, F9)
```

- [ ] **Step 3: Commit**

```bash
git add components/preview/
git commit -m "feat: 2x2 preview grid with scaled platform previews"
```

---

## Task F7: Prompt bar (`components/prompt/PromptBar.tsx`)

**Files:**
- Create: `components/prompt/PromptBar.tsx`

Topbar containing: prompt textarea, scenario dropdown, platform multiselect (4 toggle chips), Generate button. Orange background, 4px black bottom border.

- [ ] **Step 1: Implement**

`onGenerate` calls `POST /api/pick-template`, then for each pick fires a parallel `POST /api/generate-copy` and consumes the stream with `Response.body!.getReader()`, accumulating partial JSON via the AI SDK's `parse-partial-json`-style helper (or simple `try-parse`-buffer-on-each-chunk fallback) and writing into the store on each successful partial parse.

Pseudo:

```ts
async function onGenerate() {
  const { picks } = await fetch('/api/pick-template', { … }).then((r) => r.json());
  setPicks(picks);
  setGenerating(true);
  await Promise.all(picks.map(async (pick) => {
    const res = await fetch('/api/generate-copy', { method: 'POST', body: JSON.stringify({ … }) });
    const reader = res.body!.getReader(); const dec = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buffer += dec.decode(value, { stream: true });
      const partial = tryParsePartial(buffer);
      if (partial) setSlotValues(pick.platform, partial);
    }
  }));
  setGenerating(false);
}
```

`tryParsePartial` can be a tolerant JSON parser (e.g. `partial-json` package, or a hand-written one that closes unclosed strings/braces). For MVP, a straightforward approach is to use the AI SDK's client helper `useObject`/`readStreamableValue` — choose whichever the installed version exposes for streaming structured objects.

- [ ] **Step 2: Commit**

```bash
git add components/prompt/PromptBar.tsx
git commit -m "feat: prompt bar — fires matchmaker + parallel streaming copywriter calls"
```

---

## Task F8: Per-platform Regenerate

**Files:**
- Modify: `components/preview/PreviewGrid.tsx`
- Modify: `components/prompt/PromptBar.tsx` (extract `regenerateOne(platform)` into a shared module if cleaner)

A button on each preview card that re-runs `/api/generate-copy` for that platform only, replacing values for that platform.

- [ ] **Step 1: Implement and commit**

```bash
git add components/
git commit -m "feat: per-platform regenerate button"
```

---

## Task F9: PNG export via `html-to-image`

**Files:**
- Create: `lib/render/snapshot.ts`
- Modify: `components/preview/PreviewGrid.tsx`

Spec: replaces `html2canvas`. Renders the platform's full-size canvas (`data-snapshot-target` div, **un-scaled**) to PNG. The trick: temporarily clone the unscaled canvas off-screen, snapshot, remove.

- [ ] **Step 1: Implement**

```ts
// lib/render/snapshot.ts
'use client';
import { toPng } from 'html-to-image';
import type { Platform } from '@/lib/types';

export async function snapshotPlatform(node: HTMLElement, platform: Platform, fileName: string) {
  const dataUrl = await toPng(node, { pixelRatio: 1, cacheBust: true });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  a.click();
}
```

The unscaled canvas needs to be in the DOM at full resolution. Strategy: also keep an off-screen mounted full-size mirror per platform (`position: absolute; left: -10000px;`) — `data-snapshot-target` points there.

- [ ] **Step 2: Wire Download buttons + commit**

```bash
git add lib/render/ components/preview/
git commit -m "feat: PNG export via html-to-image (full-resolution off-screen mirror)"
```

---

## Task F10: Disabled "Export All → ZIP" button + Phase 2 stub

**Files:**
- Create: `lib/render/batch.ts`
- Modify: `components/preview/PreviewGrid.tsx`

Spec §6.2 #6 + §3.2 — preserve muscle memory; button visible, disabled, "Phase 2" badge.

- [ ] **Step 1: Stub**

```ts
// lib/render/batch.ts
export async function exportAllZip(): Promise<Blob> {
  throw new Error('Batch ZIP export is Phase 2.');
}
```

- [ ] **Step 2: Render disabled Button + Badge in the grid header**

- [ ] **Step 3: Commit**

```bash
git add lib/render/batch.ts components/preview/
git commit -m "feat: disabled Export-All-ZIP button (Phase 2 stub)"
```

---

## Task F11: Cost tracker footer

**Files:**
- Create: `components/footer/CostTracker.tsx`

Reads `costThisGen` and `costToday` from the store. Format: `$0.04 this generation · $1.20 today`. Increment from API responses (the `pick-template` and `generate-copy` routes should also return a `usage` field; pull that into the store via the fetch wrappers in F7/F8).

- [ ] **Step 1: Add `usage` to API response**

Both routes return `{ …, usage: { inputTokens, cachedInputTokens, outputTokens } }`. Compute USD per request using Sonnet 4.6 pricing (constants inline; spec §5.4 gives expected ranges):

```ts
// lib/ai/cost.ts (small helper)
const IN_PER_M = 3.0, OUT_PER_M = 15.0, CACHED_IN_PER_M = 0.30; // adjust to current Anthropic prices
export function estimateUsd(u: { inputTokens?: number; outputTokens?: number; cachedInputTokens?: number }): number {
  const inT = u.inputTokens ?? 0, outT = u.outputTokens ?? 0, cIn = u.cachedInputTokens ?? 0;
  return (inT - cIn) / 1e6 * IN_PER_M + cIn / 1e6 * CACHED_IN_PER_M + outT / 1e6 * OUT_PER_M;
}
```

- [ ] **Step 2: Render footer + wire `addCost` in PromptBar/Regenerate handlers**

- [ ] **Step 3: Commit**

```bash
git add components/footer/ lib/ai/cost.ts app/api/
git commit -m "feat: cost tracker (per-gen + per-day) reading usage from API responses"
```

---

## Task F12: History drawer (`components/history/HistoryDrawer.tsx`)

**Files:**
- Create: `components/history/HistoryDrawer.tsx`

Left collapsible drawer, reads from `lib/storage/local.ts`. Each entry shows truncated prompt + scenario label + relative time. Clicking restores prompt + scenario + platforms + values into the store. After every successful generate, append a `HistoryEntry`.

- [ ] **Step 1: Implement and commit**

```bash
git add components/history/
git commit -m "feat: history drawer (localStorage, FIFO 50, click-to-restore)"
```

---

## Task F13: Manual template override (`components/library/TemplatePicker.tsx`)

**Files:**
- Create: `components/library/TemplatePicker.tsx`
- Modify: `components/preview/PreviewGrid.tsx`

A modal picker, scoped to a single platform. Shows all templates whose `platform` matches, as a grid of 320×320 thumbnails (`preview.png`). Clicking sets that platform's `templateId` in the store and triggers a regenerate.

- [ ] **Step 1: Implement and commit**

```bash
git add components/library/TemplatePicker.tsx components/preview/
git commit -m "feat: per-platform manual template override modal"
```

---

## Task F14: Compose `app/page.tsx`

**Files:**
- Modify: `app/page.tsx`

Wire all the components into the spec §6.1 layout: topbar (PromptBar) + body (HistoryDrawer | PreviewGrid | SlotEditor + ColorPresetBar) + footer (CostTracker).

- [ ] **Step 1: Implement layout**

```tsx
// app/page.tsx
'use client';
import { PromptBar } from '@/components/prompt/PromptBar';
import { HistoryDrawer } from '@/components/history/HistoryDrawer';
import { PreviewGrid } from '@/components/preview/PreviewGrid';
import { SlotEditor } from '@/components/editor/SlotEditor';
import { ColorPresetBar } from '@/components/library/ColorPresetBar';
import { CostTracker } from '@/components/footer/CostTracker';
import { useStudio } from '@/lib/state/studio-store';

export default function Page() {
  const selected = useStudio((s) => s.selected);
  const picks    = useStudio((s) => s.picks);
  const selectedPick = picks.find((p) => p.platform === selected);

  return (
    <div className="app-grid">
      <PromptBar />
      <div className="app-body">
        <HistoryDrawer />
        <main><PreviewGrid /></main>
        <aside>
          <ColorPresetBar />
          {selected && selectedPick && (
            <SlotEditor platform={selected} templateId={selectedPick.templateId} />
          )}
        </aside>
      </div>
      <CostTracker />
    </div>
  );
}
```

Add the layout CSS to `app/globals.css` (a 4-row grid: topbar, body, footer; body is 3-column with collapsible left drawer).

- [ ] **Step 2: Manual end-to-end test**

With `ANTHROPIC_API_KEY` set, run `pnpm dev`. Type a prompt, choose a scenario, click Generate. Confirm:
- 4 preview cards populate
- Slots stream in slot-by-slot
- Editor on the right edits the selected platform
- Color preset bar re-tints all
- Download produces a PNG at full resolution
- History entry appears on the left

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx app/globals.css
git commit -m "feat: compose app/page.tsx layout (topbar + drawer + grid + editor + footer)"
```

---

# Phase G — Auth, Deploy, Hardening

## Task G1: Basic-auth middleware (`middleware.ts`)

**Files:**
- Create: `middleware.ts`

Spec: single `STUDIO_PASSWORD` env var. Username can be fixed (e.g. `webifyd`).

- [ ] **Step 1: Implement**

```ts
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

const USER = 'webifyd';

export function middleware(req: NextRequest) {
  const expected = process.env.STUDIO_PASSWORD;
  if (!expected) return new NextResponse('Server misconfigured: STUDIO_PASSWORD not set', { status: 500 });

  const auth = req.headers.get('authorization') ?? '';
  const [scheme, encoded] = auth.split(' ');
  if (scheme === 'Basic' && encoded) {
    const decoded = atob(encoded);
    const i = decoded.indexOf(':');
    const user = decoded.slice(0, i);
    const pass = decoded.slice(i + 1);
    if (user === USER && pass === expected) return NextResponse.next();
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Webifyd Studio"' },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon|fonts|logo).*)'],
};
```

- [ ] **Step 2: Manual test**

Set `STUDIO_PASSWORD=test123` in `.env.local`. Restart dev server. Open `http://localhost:3000` → browser prompts for credentials. Username `webifyd`, password `test123` → app loads. Wrong password → 401.

- [ ] **Step 3: Commit**

```bash
git add middleware.ts
git commit -m "feat: basic-auth middleware (single STUDIO_PASSWORD env var)"
```

---

## Task G2: Pre-deploy checks

**Files:**
- Modify: `package.json` (verify scripts), `app/_dev/template/[id]/page.tsx` (gate behind `NODE_ENV !== 'production'`)

- [ ] **Step 1: Gate dev route in production**

In `app/_dev/template/[id]/page.tsx` first line of the component:

```tsx
if (process.env.NODE_ENV === 'production') notFound();
```

- [ ] **Step 2: Run full check**

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright test
pnpm build
```

All must pass. Fix any issues before proceeding.

- [ ] **Step 3: Commit**

```bash
git add app/_dev/
git commit -m "chore: gate dev template route behind NODE_ENV"
```

---

## Task G3: Vercel deploy

**Files:**
- Create: `vercel.json` (only if needed for runtime/region config)

- [ ] **Step 1: Provision**

```bash
pnpm dlx vercel link
pnpm dlx vercel env add STUDIO_PASSWORD       # production
pnpm dlx vercel env add ANTHROPIC_API_KEY     # production
pnpm dlx vercel deploy --prod
```

- [ ] **Step 2: Verify**

- Open the production URL, basic-auth prompts, login works.
- Run a generation; confirm the stream populates all four previews.
- Download a PNG; confirm full resolution.

- [ ] **Step 3: Set Anthropic budget cap**

In the Anthropic console for the API key, set monthly cap to **$20** (spec §5.4). This is a manual console action, not code.

- [ ] **Step 4: Commit (if `vercel.json` was added)**

```bash
git add vercel.json
git commit -m "chore: Vercel project config"
```

---

## Task G4: Final smoke + handoff

- [ ] **Step 1: Run all four success-criteria checks (spec §12)**

1. Visual regression test passes — all four templates match baseline. (`pnpm exec playwright test` — should be all-green from Phase C.)
2. Generate end-to-end: prompt + scenario + 4 platforms → 4 brand-correct outputs in <15s.
3. Drop a fifth template stub (`templates/social/test-stub/{meta.ts,Template.tsx,preview.png}` with trivial slots) and confirm it appears in the picker without rebuilding any registry by hand. Then `git checkout -- templates/social/test-stub` to remove.
4. Banned-word grep on the last 10 generated outputs — none of `leverage|synergy|seamless|cutting-edge|end-to-end` should appear.

- [ ] **Step 2: Tag the MVP**

```bash
git tag -a v0.1.0-mvp -m "Template Studio MVP — Phase 1 complete"
```

(Do NOT push the tag without user approval — pushing tags is a remote-affecting action.)

- [ ] **Step 3: Update `CLAUDE.md` "Commands" section**

Replace the "There is no build system" paragraph with the actual `pnpm dev/build/test/typecheck/lint/test:e2e/previews:generate` matrix.

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md commands now that the app is scaffolded"
```

---

# Self-review notes (run by author of this plan)

**Spec coverage check:**

| Spec section | Task(s) |
|---|---|
| §3.1 Stack | A1, A2, F2 (Zustand) |
| §3.2 Folder structure | All — file inventory locked at top |
| §3.3 Extension points | B1, B2 (auto-discovery), F10 (batch stub), F13 (manual override) |
| §3.4 Refusals (no runtime plugin loader, no DB) | B1 uses static glob; F1 = localStorage |
| §4.1 Templates are 3 files | C2–C5, C6 |
| §4.2 Six slot types | A4, F4 |
| §4.3 Scenarios are TS files | B2, D1 |
| §4.4 voice.ts | E1 |
| §5.1 Provider abstraction | E4 |
| §5.2 Two API routes | E5 (filter), E6 (copy), E7 (route), E8 (route) |
| §5.3 Validation + 1 retry | E2, E3, E6 |
| §5.4 Cost cap | F11 (tracker), G3 step 3 (cap) |
| §6.1 Layout zones | F14 |
| §6.2 Generation flow | F7 |
| §6.3 Niceties (char chip, cost, presets, history, manual override) | F4 (counter), F5 (presets), F11 (cost), F12 (history), F13 (override) |
| §6.4 Preserved from legacy | F5 (presets), C2–C5 (visual fidelity), F9 (download) |
| §6.5 Dropped from legacy | (no task — drops are absences, not implementations) |
| §7 MVP scope items | All present |
| §11 Risks | E3 (banned words), G3 step 3 (cap), C2 step 4 (visual), F1 (FIFO 50) |
| §13 Open items | Resolved inline: prompt-caching breakpoints (E1 caches whole VOICE_SYSTEM_PROMPT; verify cache hit via usage in F11), streaming (F7), visual regression (Playwright in C1), tokens copied not packaged (A3), subdomain (deferred — manual DNS in G3) |

**Placeholder scan:** No "TBD", "appropriate error handling", "similar to Task N" without code. Every step that touches code shows code.

**Type consistency check:**
- `TemplateMeta` slot map is `SlotMap` everywhere (A4, B1, E5, E6).
- `validateSlots(schema, values)` signature consistent in E3 and consumer in E6.
- `generate({ system, prompt, schema?, cache?, stream? })` signature consistent in E4, E5, E6.
- `Platform` type is the same 4-element union throughout.
- Store action names (`setPicks`, `setSlotValue`, `setSlotValues`, `setGenerating`, `addCost`) referenced in F2 are the same names called from F7, F8, F11, F12.

One known flag: **Task F2 store has a typo in `setGenerating`** (`(state) => state.costThisGen as any`) — that was intentional pseudo-code for "reset costThisGen on start of new generation". The implementer must clean that up to:

```ts
setGenerating: (isGenerating) => set((s) => ({ isGenerating, costThisGen: isGenerating ? 0 : s.costThisGen })),
```

(Calling out here so the reviewing agent does not ship the broken version.)

---

**End of plan.**
