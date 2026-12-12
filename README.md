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

## Regenerating the 3D poster

The still used on phones is rendered from the real scene. Run `npm run build`, then `npm run serve:dist`. Open `http://localhost:4322/?poster` at a 1200 × 1350 viewport with device scale 2 and screenshot it with a transparent background. Save the result as `public/mac/poster-{760,1200}.{webp,avif}`.

Hosting is the Netlify free tier, with Netlify Forms for contact.
