# PORTFOLIO V2 — validation proof

Local preview used for all proof: `npm run preview` at `http://127.0.0.1:4173/` after `npm run build`.

## Acceptance summary

- Build: **pass** (`build-lint-audit.log`)
- Lint: **pass, zero errors** (`build-lint-audit.log`)
- npm audit: **0 vulnerabilities** (`build-lint-audit.log`)
- Route smoke: `/`, `/about`, `/work`, `/work/soma`, and `/definitely-missing` all return 200 from the production preview; 17 prerendered route metadata documents are emitted (`route-smoke.log`)
- Mobile Lighthouse, production preview: **Performance 96, Accessibility 100, Best Practices 100, SEO 100; FCP/LCP/Speed Index 2.3s; TBT 20ms; CLS 0** (`lighthouse/mobile.report.html` / `.json`)
- Desktop Lighthouse, production preview: **Performance 65, Accessibility 100, Best Practices 100, SEO 100; FCP/LCP 0.5s; TBT 1.92s; CLS 0.022** (`lighthouse/desktop.report.html` / `.json`). The desktop score is intentionally affected by pre-initializing the cinematic WebGL scene while the opaque boot sequence is still running, so the CRT is ready when the user reaches the typing prompt. Post-intro runtime scrolling measured about **60fps** in the same headless Chrome/Metal environment.
- three.js/R3F: lazy-loaded; mobile/constrained devices receive the designed poster until first user intent. WebGL capability probing is deferred because profiling showed that even creating the probe context can initialize the software GPU stack for seconds.
- Contact form: Netlify form attributes/honeypot present; localhost validation truthfully reports `LOCAL PREVIEW — NOT TRANSMITTED` and exposes the email fallback rather than pretending success (`contact-local-validation.json`). Production Netlify delivery still requires verification after deployment.
- Keyboard: the interactive CRT accepts `GO` + Enter, clears incorrect input without a page error, prevents Tab escaping into hidden content during the intro, and the first tab stop after completion is the skip link (`keyboard-walkthrough.json`).
- Reduced motion: static stacked layout proof at desktop and mobile. Reduced motion skips boot, disables the WebGL scene, and uses the DOM poster/static content path.
- Dead-link scan: no intentional `href="#"` social or project placeholders remain. Projects without verified destinations say `LINK PENDING` instead of fabricating outcomes.

## Cinematic lighting revision

The lighting pass applies the black-on-black product-photography findings documented in `../PORTFOLIO-V2-RESEARCH.md`: the shell remains close to true black, while procedural studio strip reflections, rear rim kickers, scroll-responsive CRT spill, a floor light pool, and restrained hero-only atmospheric shafts provide shape and contrast. No full-screen postprocessing pipeline was reintroduced; the environment is generated once at low resolution inside the already lazy-loaded scene.

## Interactive intro and camera revision

The desktop boot runs on every reload. The typed command renders in the actual CRT texture through a temporary high-resolution terminal layer; after `GO` + Enter the crisp layer dissolves into the lower-resolution dot-matrix CRT while the camera performs only the zoom-out reveal.

All six module angles were recaptured and inspected. The camera path now forms a continuous orbital sweep instead of reversing direction between modules: the object begins at a side/profile reading and rotates progressively through frontal and opposite-side closeups while distance, height, material mode, and CRT content change. Screens/module numerals remain legible in every final capture, including the close glass-phase angle for module 06.

## Work index revision

The public work index is now a nine-record grid: VitalQuant, Soma/Vector, Pal, ClauseProof, CommitGuard, Engram, Apsis, Quant Research, and Hackpad. SmartCV, Study Flow, Launch Layer, MIRAGE, PCB Keychain, and Strudel Songs are hidden from the index per direction. Every visible record has media: existing verified screenshots/renders where available, plus original generated SVG artifacts for VitalQuant, Pal, Apsis, Quant Research, and Hackpad. The Soma CAD render was tone-inverted so it sits inside the black-on-black media system. Card numbering is sequential within the curated index.

## Lighthouse environment

Lighthouse 13.0.1 against the Vite production preview on this machine, using headless Chrome with `--enable-gpu --use-angle=metal` so the measurement uses the host GPU path rather than the deliberately slow SwiftShader fallback used for some WebGL screenshot capture. Mobile uses Lighthouse mobile emulation; desktop uses the desktop preset.

## Screenshots

Desktop 1440×900:

- `home-intro-terminal.png`
- `home-intro-reveal.png`
- `home-hero.png`
- `home-diagnostics.png`
- `home-module-01-smartcv.png`
- `home-module-02-studyflow.png`
- `home-module-03-launchlayer.png`
- `home-module-04-vitalquant.png`
- `home-module-05-somavector.png`
- `home-module-06-pal.png`
- `home-telemetry.png`
- `home-transmit.png`
- `desktop-about.png`
- `desktop-work-index.png`
- `desktop-project-soma.png`
- `desktop-project-apsis.png`
- `desktop-404.png`
- `desktop-reduced-motion.png`

Mobile 390×844:

- `mobile-home-hero.png`
- `mobile-home-diagnostics.png`
- `mobile-home-module-smartcv.png`
- `mobile-home-module-vitalquant.png`
- `mobile-home-telemetry.png`
- `mobile-home-transmit.png`
- `mobile-about.png`
- `mobile-work-index.png`
- `mobile-project-soma.png`
- `mobile-404.png`
- `mobile-reduced-motion.png`

## Recording note

A reliable screen recording could not be produced in this headless capture environment. Still capture freezes the R3F frame loop only after positioning each shot, avoiding capture timeouts; this does not change runtime behavior. A separate post-intro automated scroll sweep measured approximately 60fps with no page errors.

## Included project inventory

Featured home modules: SmartCV, Study Flow, Launch Layer, VitalQuant, Soma/Vector, Pal.

Visible work-index records: VitalQuant, Soma/Vector, Pal, ClauseProof, CommitGuard, Engram, Apsis, Quant Research, and Hackpad. Project records are intentionally conservative: no invented users, revenue, awards, dates, or outcomes.

## Waiting on Riyansh

- Confirm the hardcoded LinkedIn URL currently used in footer/structured data.
- SmartCV public URL/repository and permission to link it.
- FlowGate details/status or approval to omit it.
- Final VitalQuant/VitalQ naming and wording sign-off; no medical/clinical claims are made.
- Real external/live links for records currently marked `LINK PENDING`.
- Whether `custom-keyboard` and `hermes-agent` should be added to the public project inventory.
- X/Twitter URL, if one should be included; currently omitted rather than fabricated.
- Production Netlify Forms recipient/notification verification after deployment.
