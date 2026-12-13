# Agent notes

- Stack: Astro 7 static site with vanilla three.js, no UI framework. Netlify free tier, with Netlify Forms (`form name="contact"`).
- Verify with `npm run build` (runs `astro check`), then `npm run serve:dist` (:4322), `npm run lighthouse` and `npm run shots`.
- Playwright and Lighthouse use the locally installed Google Chrome (`channel: 'chrome'`).
- Content rule: every claim in `src/data/projects.ts` must come from a public README, repo or live site, and name its source in `proofSource`. Do not invent stats, dates, awards or roles. No personal data beyond name, UK, GitHub, LinkedIn and the contact form.
- Styles scoped in a parent `.astro` file do not reach child component roots. Use `:global()` with enough specificity.
- The 3D scene mounts only on desktops with `(min-width: 1024px) and (pointer: fine)` and a hardware WebGL2 renderer. It starts after first interaction or 2.5 s after load. Respect `prefers-reduced-motion` live (`scene.ts` listens for changes).
- Never push to main or deploy. Work on a branch and open a PR.
