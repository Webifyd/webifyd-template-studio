# Webifyd Design System
**Version 1.0 — Webifyd Technology LLC, Dubai UAE**

> Neo-brutalism with bright colours and humour-infused professional tone.
> We take our work seriously. We don't take our aesthetics seriously.

---

## 01 — Philosophy

Webifyd's visual language is built on one core tension: **serious technology, unserious aesthetics**. The design should be loud enough to be remembered and tight enough to be trusted.

We draw from neo-brutalism — raw structure, visible borders, no decorative fluff — and combine it with a brand personality that knows the best sales tool is a well-placed smirk.

### We are

- Bold, direct, chunky — border-first design
- Humorous without being unprofessional
- High contrast, high legibility
- Systematically inconsistent (intentionally)
- Using monospace for data, display for impact

### We are not

- Gradient-heavy SaaS purple & white
- "Clean minimal" with nothing to say
- Corporate stock-photo energy
- Helvetica-on-white-background tech bros
- Rounded corners trying to look friendly

---

## 02 — Colour System

No muted tones. No apologies. Each colour has a defined role — use them with intent, not decoration.

### Primary Palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--orange` | Webifyd Orange | `#F4622A` | Primary — hero backgrounds, primary CTAs, key UI moments |
| `--cyan` | Webifyd Cyan | `#00C8F0` | Signal — live indicators, accents, motion highlights |
| `--black` | Void Black | `#0A0A0A` | Structure — all borders, shadows, type on light |
| `--white` | Clean White | `#F7F7F7` | Canvas — page background, card backgrounds |
| `--grey` | Steel Grey | `#4A5568` | Neutral — secondary text, wordmark "TECHNOLOGY" |

### Extended Palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--deep-orange` | Deep Orange | `#E8391D` | Alert states, destructive actions |
| `--deep-cyan` | Deep Cyan | `#00A8CC` | Trust, secondary informational elements |
| `--light-orange` | Light Orange | `#FF8C5A` | Tints, hover states, soft accents |

### Usage Rules

- **Webifyd Orange** is the hero colour. It owns the page header. Never dilute it with transparency.
- **Webifyd Cyan** is the signal colour. Use it to draw attention to live states, success, or key interactions — never as background wallpaper.
- **Black borders come first.** Colour is accent, not structure. Structure is black.
- Never use colour as a substitute for hierarchy. Use size and weight first.
- Do not introduce new brand colours without a defined role. If you can't name the job, it doesn't belong.

### CSS Variables

```css
:root {
  --orange:       #F4622A;  /* Primary */
  --cyan:         #00C8F0;  /* Signal */
  --deep-orange:  #E8391D;  /* Alert */
  --deep-cyan:    #00A8CC;  /* Trust */
  --light-orange: #FF8C5A;  /* Tint */
  --grey:         #4A5568;  /* Neutral */
  --black:        #0A0A0A;  /* Structure */
  --white:        #F7F7F7;  /* Canvas */
}
```

---

## 03 — Typography

Three fonts. Three jobs. Don't mix them randomly.

### Typefaces

| Font | Source | Role |
|---|---|---|
| **Bricolage Grotesque** | Google Fonts | Display — headlines, CTAs, UI labels |
| **Space Mono** | Google Fonts | Body — body copy, data, labels, fine print |
| **Instrument Serif** | Google Fonts | Editorial italic — taglines, pull quotes, contrast moments |

### Font Pairing Logic

**Bricolage Grotesque** is the workhorse. It screams at weight 800 with tight letter-spacing. Every headline uses it. Every button uses it.

**Space Mono** says "we are technical people who checked the logs." Use it for body copy, metadata, labels, and anything that should feel precise. It also makes pricing tables look like you mean business.

**Instrument Serif** (italic only) is the editorial contrast. It's used when we want a moment of warmth or editorial flair — a tagline, a pull quote, a word inside a headline that needs to breathe differently. Never use it upright. Never use it for body copy.

### Type Scale

| Level | Font | Size | Weight | Tracking | Line Height |
|---|---|---|---|---|---|
| Hero H1 | Bricolage Grotesque | `clamp(48px, 8vw, 96px)` | 800 | `-3px` | `0.95` |
| Section H2 | Bricolage Grotesque | `clamp(36px, 5vw, 64px)` | 800 | `-2px` | `1.0` |
| Display Serif | Instrument Serif | `clamp(32px, 4vw, 56px)` | 400 italic | `0` | `1.1` |
| Card Title H4 | Bricolage Grotesque | `20px` | 800 | `-0.5px` | `1.2` |
| Body / Labels | Space Mono | `13–15px` | 400 | `0` | `1.7–1.85` |
| Tags / Badges | Space Mono | `9–11px` | 700 | `2–3px` | — |
| Section Label | Space Mono | `13px` | 400 | `4px` | — |

### Usage Rules

- Headlines mix Bricolage and Instrument Serif italic via `<em>` tags — the serif word carries emotional weight, the grotesque carries the structural argument.
- Body text is always Space Mono. No exceptions. Size 13–15px, line-height 1.7 minimum.
- ALL CAPS is for labels and tags only — never for headlines or body text.
- Letter-spacing on large display type: always negative (−2px to −3px). On mono labels: always positive (2–4px).

### Google Fonts Import

```html
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
```

```css
--font-display: 'Bricolage Grotesque', sans-serif;
--font-mono:    'Space Mono', monospace;
--font-serif:   'Instrument Serif', serif;
```

---

## 04 — Borders & Shadows

Borders are the DNA of neo-brutalism. They are structural, not decorative. Every UI element has a visible black border. Every interactive element has a hard offset shadow.

### Border Scale

```css
--border:       3px solid #0A0A0A;   /* Default — cards, inputs, badges */
--border-thick: 5px solid #0A0A0A;   /* Emphasis — section dividers, hero */
```

### Shadow Scale

```css
--shadow:    5px 5px 0px #0A0A0A;    /* Default interactive elements */
--shadow-lg: 8px 8px 0px #0A0A0A;   /* Cards, type blocks */
--shadow-xl: 12px 12px 0px #0A0A0A; /* Featured cards, modals */
```

### Rules

- **No border-radius. Ever.** Not on buttons, not on cards, not on inputs, not on images. Sharp corners only.
- Shadows are always hard offset — no blur radius, no spread. `box-shadow: Xpx Xpx 0px #0A0A0A`.
- On hover, interactive elements translate `−3px, −3px` and shadow grows. On active/press, they snap back to `0,0` and shadow disappears. This creates physical button feel.
- Borders replace dividers. A 3px black border between sections is more honest than a 1px grey line pretending to be invisible.

---

## 05 — Components

### Buttons

Five button variants. All share: `3px solid black border`, `no border-radius`, `Bricolage Grotesque 700`, `14px`.

| Variant | Background | Text | Use Case |
|---|---|---|---|
| Primary | `#F4622A` | White | Main CTAs — Get Started, Submit, Deploy |
| Cyan | `#00C8F0` | Black | Success / confirmation actions |
| Danger | `#E8391D` | White | Destructive — Delete, Cancel, Remove |
| Ghost | Transparent | Black | Secondary — Maybe Later, Skip |
| Dark | `#0A0A0A` | White | Dark sections — Deploy, API actions |

**Interaction:**
```css
/* Rest */
box-shadow: 5px 5px 0px #0A0A0A;

/* Hover */
transform: translate(-3px, -3px);
box-shadow: 8px 8px 0px #0A0A0A;

/* Active */
transform: translate(0, 0);
box-shadow: none;
```

### Badges & Tags

Space Mono, ALL CAPS, 2px border, no border-radius. Padding: `5px 14px`. Letter-spacing: `2px`.

| Variant | Background | Text | Use Case |
|---|---|---|---|
| Orange | `#F4622A` | White | New, Featured, Hot |
| Cyan | `#00C8F0` | Black | Live, Active, Online |
| Deep Orange | `#E8391D` | White | Urgent, Critical |
| Deep Cyan | `#00A8CC` | White | Beta, Info |
| Light Orange | `#FF8C5A` | Black | Soft accent, tint state |
| Black | `#0A0A0A` | White | API, Technical, Version |

### Content Cards

Structure:
1. Top accent bar — 8px tall, colour signals card type (Cyan for tech, Orange for marketing)
2. Card body — white background, `3px solid black` border, `12px 12px 0px black` shadow
3. Tag (Space Mono, ALL CAPS, orange background, 2px border)
4. Title (Bricolage Grotesque, 20px, 800 weight)
5. Body copy (Space Mono, 12px, 1.7 line-height, 70% opacity)

### Form Inputs

```css
border: 3px solid #0A0A0A;
box-shadow: 5px 5px 0px #0A0A0A;
border-radius: 0;
font-family: 'Space Mono', monospace;
font-size: 13px;
background: #F7F7F7;

/* Focus state */
box-shadow: 8px 8px 0px #0A0A0A;
transform: translate(-2px, -2px);
```

Labels: Space Mono, 10px, ALL CAPS, `3px` letter-spacing, 700 weight.

---

## 06 — Tone of Voice

The brand voice is a senior developer who is also secretly funny at dinner parties. Never sarcastic to the client. Always self-aware. Humour lives in the copy, not the work quality.

### Core Principles

**Direct.** Say the thing. Skip the preamble. "We build WhatsApp automations" not "We provide innovative conversational commerce solutions leveraging messaging platforms."

**Self-aware.** We know we're an agency. We know you've talked to other agencies. We acknowledge that without being defensive about it.

**Earned humour.** The joke earns its place because the substance is real. We can be funny about timelines because we actually hit ours.

**Never self-deprecating about quality.** The humour is about the industry, not our work. We don't joke about bugs making it to production. We joke about clients who don't reply for 3 weeks then need it by Friday.

### Before / After Examples

**Headlines**
- ❌ "We provide end-to-end digital solutions for your business."
- ✓ "We build the internet bits your business needs. The ones that actually work."

**CTAs**
- ❌ "Submit your enquiry today."
- ✓ "Let's talk. We promise not to pitch you for 20 minutes first."

**Error States**
- ❌ "An error has occurred. Please try again."
- ✓ "Something broke. Not your fault. Probably. Try again?"

**Value Props**
- ❌ "Fast turnaround and competitive pricing."
- ✓ "Shipped fast. Priced fairly. Guaranteed to not disappear after launch."

**Empty States**
- ❌ "No data found."
- ✓ "Nothing here yet. Which either means things are going well, or very badly."

### Formatting Rules for Copy

- Short sentences. Fragments are fine. Intentionally.
- Em-dashes over parentheses — they're faster.
- Full stops at the end of one-liners for punch.
- Never use "leverage", "synergy", "ecosystem", "end-to-end", "seamless", or "cutting-edge" without irony.
- Questions in CTAs are allowed. Commands are better.

---

## 07 — Motion

Motion should feel physical, not magical. Things bounce, snap, and slide — like real objects being handled by real hands. Nothing floats. Nothing dissolves gently into the void.

### Principles

- **Physical.** Objects have weight. They don't glide — they move with momentum.
- **Fast.** No easing longer than `300ms` for UI transitions. Animations for decorative elements can go longer (1–1.5s) but must loop cleanly.
- **Purposeful.** Every animation communicates state. Bounce = success. Shake = error. Pulse = live. Slide = navigation.

### Animation Library

| Name | Keyframe | Duration | Easing | Use Case |
|---|---|---|---|---|
| Bounce | `translateY(0) → translateY(-20px) → translateY(0)` with slight rotation | `1.2s` | `ease-in-out` | Success states, loading indicators |
| Slide | `translateX(-12px) → translateX(12px)` | `1.5s` | `ease-in-out` | Carousels, page transitions |
| Pulse | `scale(1) → scale(1.15)` + glow | `1.0s` | `ease-in-out` | Live indicators, primary CTAs |
| Shake | `rotate(-4deg) → rotate(4deg)` | `0.8s` | `ease-in-out` | Error states, warnings, form validation |

### Scroll Reveal

All major sections use a scroll-triggered reveal:

```css
.reveal {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.reveal.visible {
  opacity: 1;
  transform: none;
}
```

Trigger threshold: `8%` of element in viewport. Unobserve after trigger — sections don't re-animate on scroll-back.

### Rules

- No `transition-duration` over `300ms` for interactive UI feedback (hover, focus, active).
- Decorative animations loop infinitely with `ease-in-out` — never `linear` (feels mechanical).
- No `animation-delay` stacks over `600ms` total on page load.
- Prefer `transform` and `opacity` for all animations — never animate `width`, `height`, `top`, or `left`.

---

## 08 — Spacing System

Base unit: `8px`. Everything is a multiple of 8. No exceptions.

### Scale

| Token | Value | Use |
|---|---|---|
| `--space-1` | `8px` | Icon gaps, tight inline spacing |
| `--space-2` | `16px` | Element padding, small gaps |
| `--space-3` | `24px` | Component internal spacing |
| `--space-4` | `32px` | Grid gaps, card padding |
| `--space-6` | `48px` | Section sub-elements, generous padding |
| `--space-8` | `64px` | Between major elements |
| `--space-10` | `80px` | Section padding (top/bottom) |

### Section Layout

All page sections: `padding: 80px 60px`. On mobile: `padding: 48px 24px`.

Borders count as visual space. A 3px black border between sections replaces the need for subtle grey lines or excessive margin. Use thick borders to separate zones, not colour alone.

### Grid

No fixed grid system. Layouts use CSS Grid with `auto-fill` and `minmax()` for natural responsiveness:

```css
/* Cards */
grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
gap: 32px;

/* Colour swatches */
grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
gap: 0; /* Border creates separation */
```

---

## 09 — Do's and Don'ts

### Visual

| Do | Don't |
|---|---|
| Use thick black borders as structure | Use 1px grey dividers that apologise for existing |
| Hard offset shadows (`5px 5px 0px black`) | Soft blurred shadows (`0 4px 20px rgba(0,0,0,0.1)`) |
| Sharp corners (0 border-radius) | Rounded corners on anything |
| Negative tracking on large type (−2px to −3px) | Loose tracking on headlines |
| Positive tracking on ALL CAPS labels (2–4px) | Untracked all-caps labels |
| Mix Bricolage + Instrument Serif em in headlines | Use serif for body copy |
| Monochrome black shadows | Coloured shadows (they soften the brutalist structure) |

### Colour

| Do | Don't |
|---|---|
| Use Webifyd Orange as the dominant section fill | Use it as a 10% tint background |
| Use Webifyd Cyan to signal action / live states | Use it as wallpaper or full-page background |
| Pair Cyan with Black text | Pair Cyan with Orange (too much signal) |
| Use Steel Grey for secondary / supporting text | Use it as a primary typeface colour |

### Copy

| Do | Don't |
|---|---|
| Short direct sentences | Long winding preambles before the point |
| Acknowledge the obvious with a wink | Try to be funny in technical documentation |
| Use humour in marketing copy and UI microcopy | Use humour in error messages that affect money |
| Name the benefit plainly | Hide behind jargon to sound credible |

---

## 10 — Brand Marks & Logo Usage

The Webifyd logo consists of two elements:

1. **Icon mark** — A geometric "W" formed from two hexagonal shapes, one in Webifyd Orange (`#F4622A`) and one in Webifyd Cyan (`#00C8F0`), with Void Black (`#0A0A0A`) structural outline.
2. **Wordmark** — "WEBIFYD" in Void Black, heavy weight / "TECHNOLOGY" in Steel Grey (`#4A5568`), lighter weight below.

### Logo Clearspace

Minimum clearspace on all sides: equal to the height of the "W" icon mark.

### Logo Variants

| Variant | When to Use |
|---|---|
| Full colour on white/light | Default — marketing, web, print |
| Full colour on black (logo-for-dark) | Dark backgrounds, night mode, dark sections |
| Icon mark only | Favicon, app icon, avatar, small placements |
| Wordmark only | When icon mark is already present nearby |

### Logo Don'ts

- Do not recolour the icon mark
- Do not place the logo on Webifyd Orange backgrounds (clashes with icon)
- Do not stretch, rotate, or add effects to the logo
- Do not use the wordmark below 80px width

---

## Appendix — Quick Reference

### CSS Design Tokens

```css
/* Colours */
--orange:       #F4622A;
--cyan:         #00C8F0;
--deep-orange:  #E8391D;
--deep-cyan:    #00A8CC;
--light-orange: #FF8C5A;
--grey:         #4A5568;
--black:        #0A0A0A;
--white:        #F7F7F7;

/* Typography */
--font-display: 'Bricolage Grotesque', sans-serif;
--font-mono:    'Space Mono', monospace;
--font-serif:   'Instrument Serif', serif;

/* Borders */
--border:       3px solid #0A0A0A;
--border-thick: 5px solid #0A0A0A;

/* Shadows */
--shadow:    5px 5px 0px #0A0A0A;
--shadow-lg: 8px 8px 0px #0A0A0A;
--shadow-xl: 12px 12px 0px #0A0A0A;

/* Spacing */
--space-1:  8px;
--space-2:  16px;
--space-3:  24px;
--space-4:  32px;
--space-6:  48px;
--space-8:  64px;
--space-10: 80px;
```

### One-Line Reminders

- **No border-radius. Ever.**
- **Hard shadows only. No blur.**
- **Mono for data. Display for impact. Serif italic for moments.**
- **Orange leads. Cyan signals. Black structures. Grey supports.**
- **Humour in copy. Precision in code. Seriousness in delivery.**

---

*Webifyd Technology LLC — Dubai, UAE*
*Design System v1.0 — 2025*
*For internal use and design direction*
