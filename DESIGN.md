# Design notes, second edition

**Idea.** Ángel turns messy data into something clear, so the page does the same
with its own ink: 15,439 scattered dots (the size of the Medtronic master
dataset) become his portrait. If that number changes in the CV, change it in
`index.html` and `tools/stipple.py`.

## Rules

- **Colour:** paper `#f4f2ec`, ink `#0c0b0a`, one deeper paper `#e6e3da`. Any
  other colour comes from the work or the illustrations.
- **Type:** Inter Tight for everything; Pinyon Script only for the two human
  moments, "Hello!" and the closing line; Noto Sans JP only for ポートフォリオ.
- **No** eyebrow labels, 01/02/03 numbering, monospace captions, hairlines,
  shadows, gradients or cards.
- **Words:** short, concrete, first person. Every figure comes from the CV.

## Motion

| Moment | What happens |
|---|---|
| Hero | Dots settle into the portrait. A fast pointer scatters them and they heal. "Make a mess" undoes the drawing. Scrolling away scatters it too. |
| Eyes | The band opens like an eyelid while the sentence closes in. |
| Medtronic | Three versions of one contact merge into a clean record. |
| Method | The cat walks past each check as you scroll, and turns round when you scroll back. It is twelve transparent drawings (`assets/cat-walk.webp`) changed by distance, so planted paws stay still. It leaves ink prints and each check it passes gets a tick. |
| Edges | Black meets paper through a halftone, the same dots as the portrait. |
| Pointer | The eyes follow it; over a project it becomes a drop of ink that says Visit. |
| Contact | The dots return, form the cat, and the painting appears. |

Visitors who ask for reduced motion get the calm version: same content, soft
fades, nothing pinned. Anyone can switch in the footer, and the choice is saved.
