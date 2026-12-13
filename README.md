# riyanshdiwan.site

Personal site of Riyansh Diwan: software, AI systems and hardware that show their working.

Astro static site with a procedural three.js Macintosh whose 1-bit screen shows each project's evidence. Pages ship as plain HTML. Phones and low-power devices get a pre-rendered still and about 1.5 KB of JavaScript. three.js loads only on capable desktops.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:4321 |
| `npm run build` | Type-check with `astro check`, then build to `dist/` |
| `npm run serve:dist` | Serve `dist/` on :4322 with brotli, pretty URLs and real 404s, like Netlify |
| `npm run lighthouse` | Lighthouse mobile and desktop for every page, written to `docs/rebuild/lighthouse/` (needs `serve:dist`) |
| `npm run shots` | Desktop and mobile screenshots of every page, written to `docs/rebuild/shots/` (needs `serve:dist`) |
| `node scripts/poster.mjs` | Re-render the light/dark transparent Mac posters into `public/mac/` (needs `serve:dist`) |
| `node scripts/og.mjs` | Regenerate the `public/og.png` share card from the current poster |
| `node scripts/sweep.mjs` | Broken-parts sweep of every page at eight widths in light (plus dark for home, /work and one case page): overflow, layout shift, clipping, z-index, 3D framing and keyboard focus checks, with contact sheets in `docs/rebuild/shots/fix-1/sweep/` (needs `serve:dist`) |

## Structure

```
src/data/projects.ts        every project: copy, proof numbers and their sources, images, links
src/pages/                  index, work index, work/[slug] case studies, thanks, 404, sitemap.xml
src/components/MacStage     poster image, capability gate and lazy import of the 3D scene
src/scripts/mac/model.ts    procedural Macintosh 128K, keyboard, mouse and cords
src/scripts/mac/screen.ts   1-bit 512x342 screen content for each project
src/scripts/mac/scene.ts    renderer, lighting, CRT shader, scroll and pointer choreography
docs/rebuild/DESIGN.md      design brief
```

To add a project, add an entry to `src/data/projects.ts` with images in `src/assets/work/`. The case-study page, work index and sitemap pick it up automatically. Give it `featured` and a screen in `screen.ts` to make it a home-page chapter.

## Regenerating the 3D posters

The stills used on phones, and before WebGL starts on desktop, are rendered from the real scene. Run `npm run build`, then `npm run serve:dist`, then `node scripts/poster.mjs`. The script opens `http://localhost:4322/?poster` in headless Chrome with GPU enabled, once per theme with `localStorage.theme` set before load, and writes transparent 1200×1200 and 760×760 AVIF/WebP files as `public/mac/poster-{light,dark}-{760,1200}.{avif,webp}`.

Hosting is the Netlify free tier, with Netlify Forms for contact.
