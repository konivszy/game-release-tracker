# Design

Visual system for Launch Window, built from the assigned direction "Grid type specimen" (Swiss construction grid).

## Color

- Ground `#f2f1ec` (paper), surfaces `#ffffff`, second surface `#e7e5dd`.
- Ink `#111111` for type and hard rules; muted `#55534d` for secondary text (contrast above 4.5:1 on the ground).
- Hairlines `#c9c6ba`. One saturated accent, blue `#1d3cf0`, carries dates, countdown "Out now", the primary action, and the active filter. Nothing else is coloured.

## Type

- Display: Archivo (variable), extra-bold, tracking -0.04em to -0.045em, leading 0.92 to 0.95 on titles.
- Body and UI: Inter.
- Countdown numerals use Archivo with tabular figures so they do not jitter.

## Layout

- A visible twelve-column construction grid sits behind the page as 1px lines.
- Square geometry: no rounded corners on cards, buttons or the countdown. Structure comes from 1px ink borders and a cell grid.
- Max content width 80rem (1280px) with 16px gutters on small screens.

## Components

- Cards: ink border, 16:10 cover, title in display type, date and countdown separated by a hairline. Hover changes the border to accent.
- Countdown: four equal cells with ink hairlines, numerals at monumental size.
- Filters and watchlist: square, ink-bordered; active or saved state fills with accent.
- Demo banner: ink bar with paper text.

## Motion

- Only the card image scale on hover and button colour transitions. Reduced motion disables both.
