# Ángel Ortiz — Portfolio

An editorial, cinematic, monochrome one-page portfolio. Warm off-white paper
background, strong typography, subtle Japanese detailing and an anime/illustration
identity — built to feel personal, artistic and technical.

**Systems & Computer Engineering · Fullstack · Data · Design Systems**

---

## ✦ Highlights

- **Preloader** — walking-cat video over a thin progress bar (`LOADING` + live count).
- **Hero** — script `Portfolio` + ポートフォリオ + a wide cinematic eyes band that drifts to the cursor.
- **Black transition** — *"I build what looks good and works even better."* revealed word-by-word on scroll.
- **About** — large inked side-profile portrait that dissolves into the paper, with line-mask text reveals.
- **What I do** — an editorial capabilities index (hover inverts each row).
- **Tools marquee** — seamless infinite ticker, hover-pause.
- **Projects** — numbered archive rows with a cursor-following preview.
- **Philosophy / Contact / Closing** — staged reveals, email capture, and a handwriting-style closing line.

## ✦ Stack

Vanilla **HTML / CSS / JS** (no build step) + **GSAP / ScrollTrigger** for motion.
Fonts: Inter · Pinyon Script · Noto Sans JP · IBM Plex Mono.

## ✦ Structure

```
index.html      — markup / sections
styles.css      — design system + responsive styles
script.js       — preloader, GSAP reveals, interactions
assets/         — optimized media (video + illustration)
DESIGN.md       — design-system reference (tokens, type, motion)
```

## ✦ Run locally

No dependencies — just serve the folder over HTTP:

```bash
python -m http.server 5173
# then open http://localhost:5173
```

## ✦ Accessibility & performance

- Respects `prefers-reduced-motion` for scroll-driven reveals.
- Media optimized for the web (compressed H.264 video).
- Semantic HTML, keyboard focus states, muted/`playsinline` autoplay video.

---

© 2026 Ángel Ortiz — First Edition. Made with curiosity, systems & feeling.
