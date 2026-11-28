# PORTFOLIO V2 — validation proof

Local preview used for all proof: `npm run preview` at `http://127.0.0.1:4173/` after `npm run build`.

## Acceptance summary

- Build: **pass** (`build-lint-audit.log`)
- Lint: **pass, zero errors** (`build-lint-audit.log`)
- npm audit: **0 vulnerabilities** (`build-lint-audit.log`)
- Route smoke: `/`, `/about`, `/work`, `/work/soma`, and `/definitely-missing` all return 200 from the production preview; 18 prerendered `index.html` documents are emitted (`route-smoke.log`)
- Mobile Lighthouse, production preview: **Performance 94, Accessibility 100, Best Practices 100, SEO 100; LCP 2.301s; TBT 145.5ms** (`lighthouse/mobile.report.html` / `.json`)
- Desktop Lighthouse report included for reference: Performance 62, Accessibility 95, Best Practices 100, SEO 100 (`lighthouse/desktop.report.html` / `.json`). The desktop run intentionally auto-loads the full WebGL scene during idle time, unlike the constrained/mobile path.
- three.js/R3F: lazy-loaded; mobile/constrained devices receive the designed poster until first user intent. WebGL capability probing is deferred because profiling showed that even creating the probe context can initialize the software GPU stack for seconds.
- Contact form: Netlify form attributes/honeypot present; localhost validation truthfully reports `LOCAL PREVIEW — NOT TRANSMITTED` and exposes the email fallback rather than pretending success (`contact-local-validation.json`). Production Netlify delivery still requires verification after deployment.
- Keyboard: sequential tab walk captured in `keyboard-walkthrough.json`; skip link is first and focused elements have a visible outline.
- Reduced motion: static stacked layout proof at desktop and mobile. Reduced motion skips boot, disables the WebGL scene, and uses the DOM poster/static content path.
- Dead-link scan: no intentional `href="#"` social or project placeholders remain. Projects without verified destinations say `LINK PENDING` instead of fabricating outcomes.

## Cinematic lighting revision

The second visibility pass applies the black-on-black product-photography findings documented in `../PORTFOLIO-V2-RESEARCH.md`: the shell remains close to true black, while procedural studio strip reflections, rear rim kickers, scroll-responsive CRT spill, a floor light pool, and restrained hero-only atmospheric shafts provide shape and contrast. No full-screen postprocessing pipeline was reintroduced; the environment is generated once at low resolution inside the already lazy-loaded scene. The refreshed desktop captures in this folder are the current proof states.

## Lighthouse environment

Lighthouse 13.0.1 against the Vite production preview on this machine, using headless Chrome with `--enable-gpu --use-angle=metal` so the measurement uses the host GPU path rather than the deliberately slow SwiftShader fallback used for some WebGL screenshot capture. Mobile uses Lighthouse mobile emulation; desktop uses the desktop preset.

## Screenshots

Desktop 1440×900:

- `home-hero.png`
- `home-diagnostics.png`
- `home-module-smartcv.png`
- `home-module-vitalquant.png` (plus `home-modules.png`)
- `home-telemetry.png`
- `home-transmit.png`
- `desktop-about.png`
- `desktop-work-index.png`
- `desktop-project-soma.png`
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

A reliable screen recording could not be produced in this headless SwiftShader environment: Chrome screenshot/screencast capture repeatedly timed out or crashed while the animated WebGL frame loop was active. Instead, the proof includes a tighter desktop and mobile screenshot sequence across the cinema states above. Capture stability was eventually achieved by freezing the R3F frame loop only for still-frame capture; this limitation is environmental and does not change runtime behavior.

## Included project inventory

Featured home modules: SmartCV, Study Flow, Launch Layer, VitalQuant, Soma/Vector, Pal.

Work index/detail routes additionally include: ClauseProof, CommitGuard, MIRAGE, Engram, Apsis, Quant Research, PCB Keychain, Hackpad, and Strudel Songs. Project records are intentionally conservative: no invented users, revenue, awards, dates, or outcomes.

## Waiting on Riyansh

- Confirm the hardcoded LinkedIn URL currently used in footer/structured data.
- SmartCV public URL/repository and permission to link it.
- FlowGate details/status or approval to omit it.
- Final VitalQuant/VitalQ naming and wording sign-off; no medical/clinical claims are made.
- Real external/live links for records currently marked `LINK PENDING`.
- Whether `custom-keyboard` and `hermes-agent` should be added to the public project inventory.
- X/Twitter URL, if one should be included; currently omitted rather than fabricated.
- Production Netlify Forms recipient/notification verification after deployment.
