# Ángel Ortiz — Portfolio · Design System (First Edition)

An editorial, cinematic, monochrome one-page portfolio with subtle Japanese
detailing and an anime/illustration identity. The system favours **typography,
whitespace and rhythm over decoration**. Everything is authored, not assembled.

---

## 1. Brand & voice

- **Name / wordmark:** `ÁNGEL ORTIZ` (nav, uppercase, Inter 800) · `Portfolio`
  (Pinyon Script display) · `ポートフォリオ` (Noto Sans JP 900).
- **Tone:** personal, artistic, technical, alive. Confident but never loud.
- **Microcopy rules:** short, declarative, lower-noise. Mono labels are reserved
  for true metadata (years, tags, captions). Avoid filler labels
  (`FIG. 01`, `BASED IN`, `EDITION`, `FIRST EDITION`, etc.).
- **Signature line:** *"I build what looks good and works even better."*

## 2. Color (warm monochrome — no loud color, ever)

| Token        | Value                | Use                                  |
|--------------|----------------------|--------------------------------------|
| `--paper`    | `#f4f2ec`            | Primary background (warm off-white)  |
| `--paper-2`  | `#eceae3`            | Hover panels / deeper surface        |
| `--ink`      | `#0c0b0a`            | Text, fills, black sections          |
| `--ink-soft` | `#1a1917`            | Body copy on paper                   |
| `--gray`     | `#8d8a82`            | Captions, eyebrows, meta             |
| `--gray-2`   | `#b6b3aa`            | Tertiary / dashes / outlines on dark |
| `--line`     | `rgba(12,11,10,.14)` | Hairline dividers                    |
| `--line-2`   | `rgba(12,11,10,.30)` | Section-top dividers                 |

No gradients, no glass, no neon. Contrast comes from **ink ↔ paper** inversion
(hero band, black transition, philosophy section, capability hover).

## 3. Typography

| Family            | Variable    | Role                                              |
|-------------------|-------------|---------------------------------------------------|
| Inter             | `--sans`    | UI, nav, display headlines, body (700–900 / 400–500) |
| Pinyon Script     | `--script`  | Romantic display accents (`Portfolio`, `memorable`) |
| Noto Sans JP      | `--jp`      | Japanese detailing (`ポートフォリオ`, `識別`, `哲学`) |
| IBM Plex Mono     | `--mono`    | Metadata: eyebrows, tags, captions, numbers       |

Rules:
- Display headings: Inter **700–800**, `letter-spacing:-.03em`, tight line-height (.9–1.04).
- Nav: Inter **500**, uppercase, `letter-spacing:.12em`, 12px — clean, never mono.
- Mono is *only* for metadata, kept at 10–13px with wide tracking (.16–.34em).
- Fluid sizing via `clamp()` everywhere; never fixed px for display type.

## 4. Spacing & layout

- `--maxw: 1680px` content frame, `--pad: clamp(20px,5vw,72px)` gutters.
- Section rhythm: `padding: clamp(90px,12vh,180px)` — generous, cinematic pacing.
- Black sections (`#transition`, `#philosophy`) act as **dramatic pauses**.
- Grids are **asymmetric and intentional**: hero wordmark left / years right;
  about portrait bleeds to the left & bottom edge; rows use `auto 1fr auto`.
- Hairline dividers (`--line`) structure lists (Swiss/editorial restraint).

## 5. Section structure (narrative spine)

1. **Preloader** — white, walking-cat video over a thin ink bar. Only `Loading`
   + a live progress number. ~2s, eases out, fades into hero.
2. **Hero** — `Portfolio` script + JP + `2025 — 2026`, capability tags, and a
   wide cinematic **eyes band** (the gaze is the anchor; drifts to the cursor).
3. **Black transition** — full-screen pause; signature line reveals word-by-word
   on scroll. Tag: `Code · Data · Design`.
4. **About** — large inked side-profile portrait (left, edge-bleed) + personal
   intro. Editorial spread, not a résumé.
5. **What I do** — capabilities index: `num · name · descriptor · tags`. Rows
   invert to ink on hover/focus and reveal descriptor + tech tags.
6. **Tools marquee** — seamless infinite ticker, alternating filled/outline type,
   hover-pause, edge fade mask.
7. **Projects** — numbered editorial archive rows, cursor-following preview,
   hover reveals arrow + inverts tags.
8. **Philosophy** — black statement section, script accent.
9. **Contact** — message area: big phrase → supporting line → email-capture
   row (validated input + "Get in touch", mailto fallback) → single-column
   Email / GitHub / LinkedIn list with animated arrows. No WhatsApp.
10. **Closing** — warm cat-and-hand image + the script phrase only (no signature
    block); phrase reveals with a left→right mask "writing" wipe + gentle drift.

## 6. Motion principles

- **Premium, restrained, cinematic.** Easing `cubic-bezier(.22,1,.36,1)`; no bounce.
- **Reveal primitives:** `.r` (scroll-in, IntersectionObserver) and `.hr`
  (hero entrance, sequenced after preloader). `.d1–.d5` delay utilities.
- **Scroll choreography (GSAP ScrollTrigger):** word-by-word transition scrub,
  portrait parallax, About headline/paragraph line-mask reveals + divider draw,
  Philosophy staged line reveal, Closing left→right mask "writing" wipe (scrubbed).
  Initial hidden states are set in JS only, so reduced-motion / no-GSAP always
  render fully visible. Graceful fallback to CSS/IO when GSAP is unavailable.
- **Depth:** a fixed SVG-turbulence grain overlay at ~5% (multiply) adds paper
  texture without darkening the light aesthetic.
- **Pointer choreography (rAF lerp):** eyes drift + subtle frame tilt; floating
  project preview. Magnitudes kept low (tilt ≤ 2.4°) — alive, never cheesy.
- **Performance:** transforms/opacity only; `will-change` on animated layers;
  passive listeners; single rAF per concern.
- **Accessibility:** `prefers-reduced-motion` disables all motion and forces
  content visible; keyboard `:focus-visible` rings; capability rows reachable by
  Tab (`focus-within` mirrors hover).

## 7. Components / reusable logic

- **Reveal:** add class `r` (+ optional `d1–d5`) → auto-observed.
- **Hero rise:** add class `hr` → animated by `revealHero()` post-preloader.
- **Eyebrow:** `.eyebrow` mono caption (`Section / 日本語`).
- **Capability row:** `num` + `.cap-body(name + detail)` + `.cap-tags`.
- **Project row:** `pnum` + `.proj-main(ptitle + tags + desc)` + `data-preview`.
- **Marquee item:** built in JS, `i%2` → `.item--out` (outline) for rhythm.

## 8. Assets

`assets/` — `cat-poster.png` / `cat-walk.mp4` (preloader), `eyes.mp4` (hero),
`portrait.png` (about, B/W ink, `mix-blend:multiply`), `closing.png` (footer).
Videos: `muted playsinline`, loaded via in-memory blob with direct-`src` fallback.

## 9. Don'ts

No templates, SaaS patterns, neon, glassmorphism, AI gradients, drop-shadowed
cards, decorative SVG clutter, or filler labels. When in doubt, **remove it**.
