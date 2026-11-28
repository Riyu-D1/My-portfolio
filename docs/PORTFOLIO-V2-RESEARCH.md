# PORTFOLIO V2 — RESEARCH + DECISIONS

Date: 2026-11-27  
Project: DIWAN — UNIT_01 / riyanshdiwan.site

## 1. Baseline audit (verified locally, not assumed)

Confirmed architecture: Vite + React + react-router, one 860vh home scroll track, a fixed R3F canvas, GSAP ScrollTrigger writing into the mutable `rig`, five fixed beat overlays, `/about`, hardcoded project data, and scoped CSS in components.

Verified issues in the current branch:

- Production bundle is one ~1.45 MB JS file (~425 KB gzip); three/R3F/drei are in the critical path. `memoji.png` alone is ~1.6 MB.
- At exact scroll position 0 after boot, the hero can remain blank: the first `fromTo` beat fade starts at opacity 0 and the initial segment trigger does not reliably mark HERO active. Scrolling a few pixels makes HERO appear. This is a real first-paint/content bug, not just a screenshot artifact.
- `/about` returns HTTP 404 on the live Netlify host because no SPA fallback is committed. `/` returns 200 from Netlify.
- Footer GitHub/LinkedIn/X are `href="#"`; every project `[ VIEW ]` is dead; the contact form only flips a fake local success state.
- Telemetry percentages (`94%`, `81%`, `75%`, `69%`) are unsupported precision and must not ship.
- Lenis is driven both by a raw `requestAnimationFrame` loop and `gsap.ticker` (double integration).
- Fonts load through a render-blocking Google Fonts `@import`.
- No sitemap, robots.txt, canonical/OG/Twitter metadata, real favicon, 404 route, Netlify headers, or cache policy.
- Current 3D idea is strong (wireform instrument + dot-matrix CRT) but visually primitive: default box edges, sparse lighting, simple dust, no material richness, no adaptive quality, and no designed fallback if WebGL is absent.
- Baseline lint passes. Baseline build passes but emits large-chunk warnings.
- Public live URLs verified: `https://studynet-learn.netlify.app/` 200, `https://clauseproof-c1gd.onrender.com/` 200 (cold starts possible), `https://vitalquant.tech/` 200. The current live `/about` is 404.

## 2. Design and motion research

### Award/craft references reviewed

- **Stefan Vitasović portfolio case study, Codrops (2025)** — minimalist Swiss-print typography, offset layouts, motion motifs, WebGL used as a dynamic visual layer, and seamless page transitions. Useful lesson: repetition of a small set of motion motifs feels authored; adding every effect does not.  
  https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/
- **Mat Voyce case study, Awwwards (2025)** — kinetic type remains proportional across screen sizes; GSAP timelines plus WebGL keep motion fluid; continuous performance testing and aggressive asset compression are part of the design, not a final patch.  
  https://www.awwwards.com/case-study-mat-voyce-designing-a-digital-home-for-a-kinetic-creative.html
- **Eva Sánchez portfolio case study, Awwwards (2025)** — editorial typography plus one dominant visual concept (fractal/liquid reflection). Useful lesson: a premium site needs one recognisable visual signature, not a stack of unrelated shader tricks.  
  https://www.awwwards.com/eva-sanchez-portfolio-the-result-of-a-collaboration-case-study.html
- **Bruno Simon portfolio case study, Awwwards (2026)** — performance defines what creative ideas are allowed to ship: instancing, geometry merging, compressed textures, lower mobile presets, culled/looped environment detail. Also reinforces keeping a recognisable core concept and making it better rather than replacing the brand.  
  https://www.awwwards.com/brunos-portfolio-case-study.html
- **Active Theory v5 research/writeups** — scroll as a sequence of environments; heavy visuals can still reach good LCP when meshes/videos are compressed and lazy-loaded; reduced-motion and mobile navigation must remain first-class.  
  https://www.webbyawards.com/crafted-with-code/active-theory/ and https://webgpu.com/showcase/active-theory-portfolio/
- **OFFFICE / restrained monochrome WebGL writeup** — two-color palette, product-like 3D, no decorative particle fireworks. Useful restraint check for UNIT_01: the object and typography should carry the luxury.  
  https://webgpu.com/showcase/offfice-furniture-studio-portfolio-webgl/
- **Nothing-inspired industrial references** — OLED black, flat surfaces, hairline borders, mono labels, dot-grid/segmented controls, confidence through emptiness. This validates the existing UNIT_01 system; the redesign should deepen it rather than add generic glassmorphism or gradients.

### Scroll-cinema research

- **Codrops: Cinematic 3D Scroll Experiences with GSAP (2025)** — GSAP can direct camera paths, lighting, shader effects, and typography as one cinematic system. Key lesson: treat scroll progress as cinematography (blocking, timing, transitions), not as a parallax effect.  
  https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/
- **Codrops scroll/three tutorials** — normalize scroll against viewport/section distances; never map raw pixels directly to scene units; separate DOM typography from WebGL camera motion.  
  https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/
- **Lenis official GSAP integration** — use one loop only: `lenis.on('scroll', ScrollTrigger.update)` plus `gsap.ticker.add((time) => lenis.raf(time * 1000))`, and `gsap.ticker.lagSmoothing(0)`. GSAP forum responses explicitly call the additional raw rAF loop redundant.  
  https://github.com/darkroomengineering/lenis

## 3. three.js / R3F technical research

- **R3F scaling performance** — reuse materials/geometries, instance repeated objects, keep draw calls low, use nested/low-quality loading where appropriate, and adapt quality using measurements instead of guessing.  
  https://r3f.docs.pmnd.rs/advanced/scaling-performance
- **drei PerformanceMonitor / AdaptiveDpr** — measure average FPS over time and respond with graduated quality changes; avoid ping-pong with upper/lower FPS bounds; use DPR reduction as one quality lever.  
  https://drei.docs.pmnd.rs/performances/performance-monitor and https://drei.docs.pmnd.rs/performances/adaptive-dpr
- **MeshPhysicalMaterial transmission** — real glass should use `transmission`, `thickness`, `ior`, roughness, and an environment/reflection source. Transmission is more expensive than alpha opacity; use it selectively and degrade on low-power devices.  
  https://threejs.org/docs/pages/MeshPhysicalMaterial.html and https://tympanus.net/codrops/2021/10/27/creating-the-effect-of-transparent-glass-and-plastic-in-three-js/
- **React Postprocessing** — `postprocessing` merges effects into efficient passes; Bloom is selective when materials are lifted above the 0–1 range and `toneMapped` is false. Effects still cost full-screen passes, so they must be adaptive/disableable.  
  https://react-postprocessing.docs.pmnd.rs/introduction and https://react-postprocessing.docs.pmnd.rs/effects/bloom
- **Particle-field implementation research** — `GL_POINTS` can render large particle volumes in one draw call; GPU-side motion in vertex shaders avoids CPU particle updates. Curl/fBm noise produces folding, smoke-like motion but has shader cost; a lightweight trigonometric/noise approximation is sufficient for a small authored dust/magnetic field.  
  https://tympanus.net/codrops/2025/12/10/simulating-life-in-the-browser-creating-a-living-particle-system-for-the-untillabs-website/ and https://codethatmoves.com/shaders/particle-field/
- **Noise cost comparison** — curl/fBm noise is significantly more expensive than simple hash/value noise; use few octaves/particles and scale counts down by device tier.  
  https://patio.garden-eight.com/en/notes/fragment-shader-noise/

## 4. Performance, fonts, and accessibility research

- **WebGL performance budgets** — a scene needs explicit caps: DPR, particle count, draw calls, texture memory, post passes, and main-thread tasks. Full-screen canvas is normally not the LCP element; the HTML headline/poster should paint first and WebGL should dynamically import after first paint/idle.  
  https://steo.io/journal/a-performance-budget-for-a-site-with-webgl/ and https://asfari.digital/blog/3d-website-performance/
- **Three.js portfolio performance postmortems** — putting all content inside WebGL, loading the whole 3D stack in the entry bundle, and using large fonts/models destroys mobile Lighthouse. Fix: HTML content first, dynamic imports, small assets, and no input gates.  
  https://muszarski.com/en/blog/why-my-threejs-portfolio-was-slow-on-mobile/
- **Lazy-load pattern** — poster/static design first, dynamic `import()` for the scene, crossfade when ready; waiting for first engagement can be appropriate below the fold, but this site's WebGL is the hero background, so first paint + idle/load is the right trigger.  
  https://toss.ae/insights/lazy-load-threejs-scene-without-hurting-lcp/
- **Font performance** — CSS `@import` creates chained render-blocking requests. Self-host fonts, use `font-display: swap` (or optional), preload only critical fonts sparingly, and keep system fallbacks.  
  https://web.dev/learn/performance/optimize-web-fonts and https://fonts.google.com/knowledge/using_type/using_web_fonts
- **Reduced motion / WCAG** — `prefers-reduced-motion` should disable non-essential interaction-triggered motion; parallax/scroll cinema can trigger vestibular issues. The static reduced-motion path must be complete and designed.  
  https://www.w3.org/WAI/WCAG22/Techniques/css/C39 and https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- **Keyboard accessibility** — all functionality must be operable by keyboard, with visible focus. Custom cursor/hover effects cannot be the only affordance.  
  https://www.w3.org/TR/WCAG22/

## 5. Projects + GitHub enrichment research

Public repos verified through the unauthenticated GitHub API and README files. Relevant constraints:

- Unauthenticated REST API use is limited (60 requests/hour/IP); metadata must be fetched at build time and committed/cached as a snapshot, never required at runtime. Conditional/cached requests are preferred when possible.  
  https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api and https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api
- `hermes-agent` is a fork and will not be presented as Riyansh's product.
- `custom-keyboard` currently has only a one-line README and no substantive public content; omit and ask Riyansh rather than inventing a story.
- `strudel-songs` has one real Strudel composition (`Currents Drift`), so it can be a small personal/music entry, not a major product.
- `soma` and `Vector` are two public repos in one SOMA robot-arm family. `Vector` is the more technically developed design-verified arm; `soma` is the embodied/feeling agent concept. Present as one family with links to both.
- `VAULT` README title is **Engram**; display “Engram” and note “repo: VAULT” honestly.
- Verified public project assets exist in several repos: ClauseProof screenshots, CommitGuard screenshots, Engram UI shots, SOMA/Vector CAD renders, PCB-Keychain renders. These can be compressed and used with real alt text.
- VitalQuant has a public marketing site but no public repo. Copy must remain non-clinical: early research prototype, not a medical device, not cleared/approved, no diagnostic or “world first” claims.
- SmartCV's public LinkedIn beta post resolves to a Typeform signup, not a verified product URL. Keep the existing entry but mark it accurately as link/access pending rather than DEPLOYED.
- No trustworthy public Launch Layer URL/repo was found. Keep the existing entry but mark it accurately as link pending rather than inventing a link.
- Public LinkedIn evidence exists for `https://www.linkedin.com/in/riyansh-diwan-33a492355/`; no public X/Twitter URL was found, so X should be removed rather than left dead.

## 6. Netlify, SEO, and contact-form research

- **SPA fallback** — Netlify explicitly requires a rewrite serving `index.html` for history-pushState SPAs. The rule is `/* /index.html 200` (status 200, not 301).  
  https://docs.netlify.com/build/configure-builds/javascript-spas/
- **Headers** — headers can live in `_headers` or `netlify.toml`; file-based configuration is version-controlled with the repo. Use immutable long cache only for hashed `/assets/*`; keep HTML revalidated.  
  https://docs.netlify.com/manage/routing/headers/ and https://docs.netlify.com/build/configure-builds/file-based-configuration/
- **Netlify Forms** — Netlify parses static HTML at deploy time. React-rendered forms need a hidden static skeleton with matching field names plus a `form-name` hidden input/body field; AJAX submission must be URL-encoded. Honeypot fields are supported via `netlify-honeypot`.  
  https://docs.netlify.com/manage/forms/setup/ and https://docs.netlify.com/manage/forms/spam-filters
- **Forms cost** — current Netlify credit-based plans include form submissions free; legacy free plans are metered, but Netlify remains the best zero-cost fit because the site already deploys there.  
  https://docs.netlify.com/manage/forms/usage-and-billing/
- **SPA SEO** — social crawlers generally read initial HTML, not client-injected tags. Per-route static HTML/metadata is preferable where low-risk. A small post-build metadata/prerender layer that writes route-specific copies of the same SPA HTML is compatible with Vite and does not require a framework migration.  
  https://mariosassine.com/blog/spa-seo-without-ssr and https://paritosh-dev.vercel.app/blog/seo-for-vite-react-spa-without-ssr

## 7. Design decision (the implementation contract)

### Keep from UNIT_01

- OLED black field, hairline frames, dot-grid/segmented meter language, mono labels, Doto display type, Space Grotesk body, Space Mono data.
- RD·01 mark, boot sequence, accent rail with RED/BLU/YLW/GRN, instrument chrome/HUD, chapter numbers, SPEC SHEET about page.
- One mutable rig written by GSAP and read by R3F; zero React state in the scroll/render loop.
- Five-act scroll-cinema structure: HERO → DIAGNOSTICS → MODULES → TELEMETRY → TRANSMIT.
- CRT screen as a live instrument readout, including project indices/slugs.
- Existing visible entries SMARTCV, STUDY FLOW, LAUNCH LAYER remain present, corrected honestly rather than deleted.

### Rebuilt 3D scene

A crafted monochrome “laboratory instrument” floating inside a restrained magnetic/noise field. The unit remains a stylized retro computer built in code, but with better proportions, bevelled/rounded silhouettes, layered seams, vents, keys, ceramic-black/soft-touch materials, controlled edge highlights, and a sharper phosphor CRT. The signature environment move is **one monochrome magnetic-field particle volume**: shader-driven points/dust that drift like filings around the unit, subtly tighten/react with scroll, and tint only at accent moments. The dot-floor remains but becomes a shader/instanced grid with distance fade and a quiet instrument pulse.

Technical shape:

- Lazy-loaded R3F Canvas after first paint/idle; CSS/DOM poster/fallback remains visible if WebGL is unavailable or reduced-motion is set.
- Shared geometries/materials, instanced keys/particles, capped DPR, `PerformanceMonitor`/quality tier, automatic quality reduction.
- MeshPhysicalMaterial glass only for the glass act; transmission reduced/replaced on low tiers.
- Improved key/fill/rim lighting using a small studio rig; no external HDR dependency.
- Bloom-like CRT glow is authored locally in materials; grain/vignette are zero-pass DOM compositing layers. Full-screen postprocessing was prototyped but rejected for this scene because transmission/postprocess buffers are expensive and unstable on low-power/headless GPUs.
- Fine-pointer parallax only, low amplitude and damped; disabled on touch/reduced motion.

### Motion system rules

- Scroll-scrubbed: camera, material blend, beat crossfades, module panel transitions, field intensity.
- Enter/leave: `.rv` staggers, route transitions, boot sequence; 300–700ms maximum with existing cubic easings.
- Hover/press/focus: 160–240ms, transform/opacity/border/color only; `.pressable` scale 0.97 retained.
- Marquee and ambient pulses pause under reduced motion. No autoplay sound.
- No custom cursor initially; if added, it will be a non-blocking reticle that never replaces the native cursor in text/input contexts and is disabled for touch/reduced motion. The default implementation decision is to omit it in favour of stronger instrument chrome.

### Library decisions

- Do not add `@react-three/postprocessing` in the final scene — the effect cost outweighed the visual gain for this minimal monochrome composition.
- Add fontsource packages for Doto / Space Grotesk / Space Mono — self-host the existing typefaces and remove render-blocking Google Fonts.
- Add no framework, CMS, physics engine, or analytics dependency. Stay on Vite + React.
- Remove unused runtime dependencies after verification (`@react-three/rapier`, `liquid-glass-react`, `maath`, `meshline`, `ogl`, duplicate `motion`) if still unused.

### Projects IA

- `/work` — full projects index in the same instrument language, filterable by discipline/tag.
- `/work/:slug` — detail/case-study route for each included project.
- Home MODULES expands to six curated panels so the existing three are preserved while stronger later work appears: SMARTCV → STUDY FLOW/COGNARA → LAUNCH LAYER → VITALQUANT → SOMA → PAL. `/work` carries the broader curated set (quant-research, CommitGuard, ClauseProof, MIRAGE, Engram/VAULT, Apsis, Hackpad, PCB Keychain, strudel-songs, etc.).
- Project metadata is manual in `src/data/projects.js`; GitHub API enrichment is generated at build time into `src/data/projects.generated.json` with graceful fallback to committed/manual data.
- Statuses are honest: LIVE only with verified public URL; otherwise PUBLIC REPO / PROTOTYPE / HACKATHON / RESEARCH / PERSONAL / LINK PENDING.

## 8. Implementation budgets

Working caps for this redesign:

- Initial critical JS (before lazy scene): target < 250 KB minified, ideally < 100 KB gzip.
- three/R3F/drei: dynamic chunk only, never required for first paint.
- DPR: max 1.75 desktop high tier, 1.25 mobile, 1.0 low tier.
- Particles: ~1,200 high / ~650 medium / ~320 low; one draw call.
- Postprocessing: zero full-screen passes; CRT glow, grain, and vignette are material/DOM compositing instead.
- Texture memory: no large model/texture pipeline; generated CRT canvas only plus compressed project images outside hero.
- No 2–3 MB images anywhere in the critical path; project images WebP, lazy-loaded.
- Desktop target 60fps while scrolling; mobile usable floor 30fps+ through quality degradation.


## 9. Cinematic black-on-black lighting pass — reference findings

Additional reference research for the visibility/contrast revision:

- **Black-on-black product photography** repeatedly makes the same point: do not simply brighten a dark object until it turns grey. Keep the object genuinely black and reveal it through controlled specular highlights. Rim/kicker strip lights behind and beside the product trace the silhouette; a low frontal bounce prevents the front face from becoming a hole in the image. Sources: The Society of Photographers black-object guide (https://www.thesocieties.net/blog/2023/11/03/how-to-light-black-objects-a-guide-to-black-on-black-photography/), Cutola low-key product notes (https://cutola.com/blog/photographing-black-products-on-black-background), Maxwell Fajardo rim-light notes (https://maxwellfajardo.com/en/resources/light-for-products).
- **Readable real-time product lighting** uses separate jobs for lights: a low hemisphere/base level, one key for shape, and one or more rear rim lights for separation. The important implementation detail for PBR is that direct lights alone can leave glossy/metallic surfaces visually dead; an environment reflection is what creates moving strips and edge roll-off. Sources: Vavist three.js product-viewer guide (https://vavist.com/guides/three-js-lighting-product-viewer/) and Baltor's PBR commercial-lighting notes (https://blog.baltor.ai/posts/3d-advertising-spots-pbr-anisotropic-lighting.html).
- **High-end WebGL product scenes** commonly build a small virtual photographic studio: vertical softbox strips, an overhead strip, and a weak bounce card, baked once into a PMREM environment. This is cheaper and more stable than full-screen bloom/postprocessing, while still producing the coveted highlight gradients across glossy edges. Reference pattern: MERIDIAN's strip-softbox/rim-strip/bounce-card environment (https://www.dev3.tech/item/dev3-meridian-3d-website-template).
- **Nothing/industrial product direction** favors close, sharply lit, isolated objects, machine greys, transparent/exploded details, and very sparse red cues. The interface stays restrained so the hardware carries the drama. Reference analysis: https://refto.one/nothing/home/2026-02-05 and https://www.shadcn.io/design/nothing/raw.
- **Cinematic portfolio/product sites** often open in near-darkness and then reveal the object through light rather than flooding the frame with ambient light. AUREN uses quiet typography, black/champagne contrast, and rim light; Lumière stages a darkness-to-ignition reveal. The transferable lesson is contrast choreography, not their exact layouts/colors. References: https://puschmann-digital.de/en/work/auren/ and https://appcrates.pl/en/project/demo-strona-designu-oswietlenia-wnetrz.

### Implementation translation for UNIT_01

- Keep the body closer to true black instead of turning it light grey; shape it with reflected white strips, rim kickers, and controlled CRT spill.
- Use a procedural studio environment (`Environment` + `Lightformer`) rather than downloading an HDR or reintroducing a postprocessing chain.
- Preserve the monochrome identity: white/grey lighting only, with red appearing as a transmit/status accent.
- Let CRT spill change color/intensity as the timeline approaches TRANSMIT.
- Use low-cost additive haze planes and a floor light pool for atmosphere/grounding; fade the visible shafts down as the camera enters close product inspection so they do not read as geometry.
- Maintain the zero-fullscreen-postprocess budget. This pass intentionally relies on direct lights, PMREM reflections, material tuning, and local transparent geometry.

## Implementation addendum — validation findings

- The postprocessing prototype was intentionally removed. Full-screen transmission/postprocessing buffers were unstable and expensive in headless/low-power rendering; the final CRT treatment is material-local glow plus a zero-pass DOM vignette/grain layer.
- CPU profiling exposed a non-obvious first-load cost: merely probing WebGL support with `canvas.getContext('webgl')` initialized the software GPU stack and blocked the main thread for seconds in constrained environments. WebGL detection is therefore deferred until the scene is actually eligible to load.
- On constrained/mobile devices the WebGL scene is intent-gated: the designed DOM poster remains until the first scroll/pointer/key interaction, keeping the hero text and navigation independent of WebGL. Desktop still loads the scene during idle time.
- Mobile skips the theatrical boot sequence. This is an adaptive performance decision, not a content cut: desktop retains the boot ritual, while mobile users reach the hero immediately.
- Telemetry segmented bars were uniformed across all capability channels. The earlier differing fill counts visually implied unsupported quantitative skill rankings even after percentages were removed; the final indicators communicate only that channels are active.
- The CSS route entrance transform was removed because a retained transformed ancestor becomes the containing block for fixed-position descendants, breaking the fixed WebGL/overlay cinema layout. Route transitions now animate opacity only.
