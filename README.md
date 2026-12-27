# Ángel Ortiz, portfolio (second edition)

Live at https://untildead.github.io/Portafolio/

One page, ink on paper. The portrait in the hero is drawn with 15,439 dots, one
for each record in the master dataset described in the Medtronic project. The
dots start as a mess, settle into the drawing, and come back at the end of the
page as the cat.

## Stack

Plain HTML, CSS and JavaScript. No build step and no dependencies. The dots are
WebGL2 points; without WebGL2 the page shows the original drawings.

```
index.html          content
styles.css          tokens, layout, entrances
script.js           ink fields, scroll choreography, controls
assets/ink/*.bin    dot positions, colours and sizes
assets/work/*.webp  screenshots of the live projects
tools/stipple.py    regenerates the dots from the drawings
DESIGN.md           design decisions
```

## Run it

```bash
python3 -m http.server 5173
```

## Regenerate the dots

```bash
uv run --with numpy,scipy,pillow tools/stipple.py
```
