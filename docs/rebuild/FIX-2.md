# Fix round 2 — home/work split

Branch: `fix/home-work-split` (from `main` @ `2e3828e`).

## What changed

The home page no longer shows the full project grid. It keeps the five featured
chapters (the Macintosh scroll story) and then offers one clear link to `/work`:

```
See all work — 22 projects across software, AI and hardware →
```

The count is data-driven (`projects.length`), not hardcoded. All 22 projects,
the area filters and the grid live only on `/work` (`src/pages/work/index.astro`),
unchanged. Removed from home: the `ProjectGrid` import and usage, the `others`
import, and the now-dead `.more` / `.section-head` styles. `rg` confirms
`ProjectGrid` is referenced only by `/work`.

## Scroll-flow verification

`overflow: 0` (no horizontal scroll) at 1920 / 1280 / 1024 / 390 px in both
themes. Desktop widths run the full-viewport sticky Mac layer; at 390 px the
layer is `display: none` and the static themed poster shows instead. The Mac
unsticks cleanly after the last chapter and the "See all work" link follows
without dead space (the chapters wrapper's bottom padding was removed for this).
Evidence in `shots/fix-2/`: per-width light+dark full-page captures.

Note: full-page mobile captures at deviceScaleFactor 2 exceed Chrome's raster
texture limit (~16384 device px) and show blank boxes for images far down tall
pages — a capture artifact, not a site bug (all images confirmed loading; fix-2
mobile evidence was captured at DSF 1 and `scripts/shots.mjs` home captures were
regenerated the same way).

## Lighthouse (production build, local server mirroring Netlify)

| page | form | perf | a11y | bp | seo |
| --- | --- | --- | --- | --- | --- |
| `/` | mobile | 100 | 100 | 100 | 100 |
| `/` | desktop | 100 | 100 | 100 | 100 |
| `/work` | mobile | 100 | 100 | 100 | 100 |
| `/work` | desktop | 100 | 100 | 100 | 100 |

The first cold-run of each batch measured lower (mobile `/work` TBT 1220 ms,
score 76) — the cold-browser artifact already documented in FIX-1.md. Repeat
runs: TBT 0–40 ms, 100/100/100/100. `/work` is byte-identical to round 1, which
scored 100 throughout.
