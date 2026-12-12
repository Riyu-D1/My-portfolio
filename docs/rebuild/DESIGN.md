# riyanshdiwan.site v3 design brief

## The job

A visitor should know three things within ten seconds: this is **Riyansh Diwan**, he has **built real things across AI, quant and hardware**, and **the work holds up under inspection**. The audience reads critically: F1 and tech engineers, hackathon judges, admissions tutors and possible collaborators. They want evidence, not atmosphere.

## The idea: work that shows its working

Every strong project in Riyansh's public GitHub has the same habit. ClauseProof re-runs 800 cases five times and compares SHA-256 hashes. The Backtest Honesty Checker exists to catch flattering backtests. VAULT/Engram publishes its accuracy against a "just read the files" baseline. SOMA's README says it is "honestly a 0.25 kg machine, not a 0.5 kg one". AutoWSP leads with "surgery with receipts" and calls out results that are not statistically significant.

So the site's position is: **he builds software, AI systems and hardware that show their working.** Every claim on the site links to the repo, README or live demo it came from, and the 3D Macintosh is how the site shows that evidence.

## Direction: platinum product shot

The previous site was OLED black, a red accent, dot-matrix type and HUD chrome everywhere. That look is the most common one among generated developer portfolios. v3 goes the other way: a calm, light, industrial-product page that looks like a photo of a well-made object. The references are Dieter Rams-era Braun, teenage engineering's product pages and the original Macintosh's own platinum plastic. It also matches the hardware side of the work: printed parts, PCBs and CAD renders.

- One memorable thing: the Macintosh. Everything around it stays quiet.
- Real images in full colour (CAD renders, screenshots, the physical Hackpad). No grayscale filters and no generated placeholder art.
- No HUD chrome, no boot gate, no scroll-jacking, no in-universe labels. Navigation reads Work, About, Contact.

### Palette

| Token | Hex | Role |
|---|---|---|
| platinum | `#E3E2DC` | page background, a cool grey taken from the Mac case, not cream |
| paper | `#F4F4F1` | raised surfaces, image mats, form fields |
| ink | `#15161A` | text, the contact section, the CRT bezel shadow |
| graphite | `#4F5157` | secondary text (7.0:1 on platinum) |
| cobalt | `#2340C8` | the only accent: links, focus rings, active state (6.5:1 on platinum). Engineering-drawing ink, not acid green or vermilion. |
| phosphor | `#F1F0E6` | the Mac's 1-bit screen white |

### Type

One family, **Archivo** (OLFL, self-hosted, a single variable file with `wght` 100–900 and `wdth` 62–125). The width axis does the work:

- Name and page titles: weight 800, width 125 (expanded). Wide, flat and engineered, in the spirit of motorsport liveries and instrument faceplates.
- Project names in the work list: weight 700, width 72 (condensed), so long names like "Backtest Honesty Checker" still set large.
- Body: weight 400, width 100, 17–19px, line-height 1.55, measure under 70ch.
- Numbers: `font-variant-numeric: tabular-nums` in spec tables. No monospace for data labels.
- Sentence case everywhere. No tracked all-caps eyebrows, no "A · B · C" meta strings, no "→" stuck onto link text.

The Mac screen uses Archivo rasterised to a real **512 × 342 1-bit canvas**, the original Macintosh 128K resolution, so the screen type renders as bitmap pixels.

### Layout

```
DESKTOP ≥ 1024
┌─────────────────────────────────────────────────────────────┐
│ Riyansh Diwan                               Work About Contact│
│                                                               │
│ RIYANSH          ┌────────────┐                               │
│ DIWAN            │  ▓▓▓▓▓▓▓▓  │   ← the Mac, product-lit,      │
│                  │  ▓ screen▓ │     pointer-reactive           │
│ one sentence     │  ▓▓▓▓▓▓▓▓  │                               │
│ [See the work] [Get in touch]  └────────────┘                 │
├──────────── selected work (scrollytelling) ───────────────────┤
│ chapter text (left, scrolls)  │  sticky Mac (right): screen    │
│ name / what / 3 proof facts   │  shows that project's proof;   │
│ links + real image            │  camera turns per chapter      │
├──────────── more work: dense index list ──────────────────────┤
├──────────── about: through-line + toolbox ────────────────────┤
├──────────── contact (ink): form + GitHub / LinkedIn ──────────┤
```

Text is left-aligned throughout and uses a 12-column grid with fluid gutters. On mobile the page is one normal-flow column: name, sentence and CTAs, then a static render of the Mac, then each project with its real image.

### Information architecture

- `/`: hero, selected work (VAULT, Backtest Honesty Checker, SOMA plus hardware, PAL, ClauseProof), more work, about, contact.
- `/work`: every project as an index with filters by area.
- `/work/<slug>`: a case study for each project, with what it is, how it works (a real sequence, so numbered steps fit), proof, gallery and links.
- `404`, served with HTTP 404.

## Motion principles

1. **One orchestrated moment per view.** On load the Mac's screen powers on. The CRT brightens and a cursor types "hello, I'm Riyansh". Nothing else animates on its own.
2. **Motion answers scroll.** In selected work, the camera turns gently towards each chapter's side and the screen switches to that project's proof with a short phosphor wipe. Scroll position drives it directly, with no inertia and no hijacking.
3. **Pointer parallax is small** (≤ 4°) and is the only ambient motion.
4. **Reduced motion:** no camera moves, no typing, no wipes. The screen switches instantly and parallax is off. The OS setting is read live.
5. **Phones and low-power devices** never download three.js. They get a pre-rendered still of the same model.

## The Macintosh

It is modelled procedurally in three.js and keeps the original 128K proportions (about 24.6 × 34.0 × 27.6 cm):

- Main shell: a bevelled extrusion of a rounded-rectangle profile that tapers towards the back, with a separate front bezel extruded with a screen opening and a deep inner bevel.
- CRT: a curved glass surface (a displaced plane) with emissive 1-bit canvas content, a scanline and vignette shader, and a clearcoat reflection layer.
- Details: a floppy slot with a recessed lip, a chin step, grooved vents and a carry-handle recess on top, a keyboard built from an instanced keycap matrix, and a mouse. There is no Apple logo; a small engraved "RD" badge sits in its place.
- Materials: physically based platinum ABS with low-frequency roughness noise. Lighting: a procedural room environment (no HDR download), a soft key light and a baked contact shadow.
- Budget: one renderer, under 40k triangles, pixel ratio capped at 1.75, rendering paused when off-screen or when the tab is hidden.

## Stack

- **Astro 7** static output, so every page is real HTML with no framework runtime. **three.js 0.187** is imported dynamically on capable desktops only, after the page is idle.
- Plain CSS with custom properties and a small TypeScript module per behaviour.
- Netlify free tier: Netlify Forms for contact, `_headers` for caching and security, and a real 404.
- Sitemap and JSON-LD come from the same project data module that renders the pages.

## Copy rules

- Every sentence contains something a stranger can verify: a repo, a number from a README, an event, or a part number.
- Do not write age, school, location beyond "UK", photos or invented outcomes. Anything unknown becomes a `Needs Riyansh` placeholder.
- Hardware that is designed but not built says so.

## References studied

- **Henry Heffernan** (henryheffernan.com): a 3D computer whose screen is the portfolio. It proves a screen can carry the story, but its click-to-start gate is exactly what we removed.
- **Rauno Freiberg** (rauno.me): a name-as-sentence hero with one bold graphic and nothing else.
- **teenage engineering**: light product studio, matte objects, quiet type and confident white space.
- **Dennis Snellenberg** (Awwwards SOTD): a huge name set as a typographic object, with clear Work, About and Contact navigation.
- **Brittany Chiang, Paco Coursey, Emil Kowalski**: clear developer portfolios where the content is the design, projects come first, and every item has a link.
- **Siteinspire and Awwwards portfolio categories**: the best portfolios spend boldness on one element and keep project lists scannable.
- **Agent design guides**: Anthropic `frontend-design` skill (ground the design in the subject, avoid generated-design tells, use one orchestrated motion moment) and `ui-ux-pro-max` (contrast ≥ 4.5:1, 44px touch targets, live reduced-motion checks for three.js, a single renderer, CLS reserved space).
