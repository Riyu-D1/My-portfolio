import generated from './projects.generated.json'

const gh = (repo) => generated?.repos?.[repo] || {}

const processStep = (phase, title, text) => ({ phase, title, text })
const media = (src, alt, kind, caption) => ({ src, alt, kind, caption })

const caseStudies = {
  vitalquant: {
    problem: 'Sepsis can progress before a clear clinical picture is available. VitalQuant explores whether continuous optical telemetry, signal-quality measurement, and patient-specific baselines can help surface early physiological deterioration.',
    process: [
      processStep('01 / FRAME', 'RESEARCH BOUNDARY', 'Frame the concept around early-warning research while keeping the portfolio presentation separate from validated clinical or regulatory claims.'),
      processStep('02 / SENSE', 'OPTICAL TELEMETRY', 'Structure the product concept around continuous optical measurement, multi-wavelength sensing, PPG-style signal quality, and patient-specific baselines.'),
      processStep('03 / COMMUNICATE', 'PUBLIC CONCEPT SITE', 'Use the live site to explain the sensing model, signal pipeline, hardware direction, and alert narrative through interactive visual sections.'),
    ],
    gallery: [
      media('/project-media/detail/vitalquant-hero.webp', 'VitalQuant live site hero explaining the biosensing concept', 'LIVE SITE CAPTURE', 'PUBLIC CONCEPT HERO / BIOSENSING NARRATIVE'),
      media('/project-media/detail/vitalquant-middle.webp', 'VitalQuant product-model section with hardware renders', 'LIVE SITE CAPTURE', 'PRODUCT MODEL / HARDWARE DIRECTION'),
      media('/project-media/detail/vitalquant-lower.webp', 'VitalQuant pattern-recognition and hospital integration sections', 'LIVE SITE CAPTURE', 'PATTERN RECOGNITION / SYSTEM CONTEXT'),
    ],
  },
  soma: {
    problem: 'AI agents can already read files and use software, but they remain disembodied. Low-cost robot arms are usually numb position-in, position-out peripherals, while force-aware research arms are far more expensive; SOMA explores the gap.',
    process: [
      processStep('01 / FRAME', 'EMBODIMENT BRIEF', 'Define a desk-scale arm as a body for an agent: motion, camera/face interaction, compliant joints, tactile intent, and a documented control surface.'),
      processStep('02 / GENERATE', 'PARAMETRIC HARDWARE', 'Develop the mechanical family in build123d Python, with printable structure, commodity servos, and actuator geometry generated as reusable CAD rather than static files.'),
      processStep('03 / ACTUATE', 'PRINTED TRANSMISSION', 'Use the Vector branch to engineer printed 40:1 cycloidal reducers for the heavily loaded shoulder and elbow joints, reducing dependence on metal gearboxes.'),
      processStep('04 / VERIFY', 'REACH + MASS CHECKS', 'Inspect home and reach poses, actuator sections, exported assemblies, and generated verification reports before treating the design as buildable.'),
    ],
    gallery: [
      media('/project-media/detail/soma-arm-iso.webp', 'SOMA Vector arm home-pose CAD render', 'CAD RENDER', 'HOME POSE / ARM ASSEMBLY'),
      media('/project-media/detail/soma-arm-reach.webp', 'SOMA Vector arm reach-pose CAD render', 'CAD RENDER', 'REACH POSE / WORKSPACE CHECK'),
      media('/project-media/detail/soma-actuator-cutaway.webp', 'Printed cycloidal actuator cutaway render', 'ENGINEERING RENDER', 'PRINTED CYCLOIDAL ACTUATOR SECTION'),
    ],
  },
  pal: {
    problem: 'Personal assistants usually depend on hosted SaaS infrastructure, broad data access, and opaque state. Pal explores the opposite shape: a small owner-controlled service that can be self-hosted on minimal or free-tier infrastructure.',
    process: [
      processStep('01 / INTERFACE', 'DISCORD AS CONTROL SURFACE', 'Use direct messages, mentions, slash commands, and conversational replies as the primary interface instead of building a separate hosted product surface.'),
      processStep('02 / AGENT', 'TOOL-USING LOOP', 'Let a ReAct-style loop decide when to call web, fetch, Gmail, Calendar, notes, reminders, file, image, or PDF tools before replying.'),
      processStep('03 / STATE', 'DURABLE PRIVATE MEMORY', 'Keep channel history, summaries, reminders, tasks, schedules, and assistant memory in owner-controlled SQLite-backed infrastructure.'),
      processStep('04 / CONNECT', 'APPROVED INTEGRATIONS', 'Expose remote app connections through explicit sign-in links, sealed tokens, and approval clicks for actions that are not read-only.'),
    ],
    gallery: [
      media('/project-media/pal.svg', 'Generated Pal project artifact showing private assistant channels', 'GENERATED ARTIFACT', 'PRIVATE ASSISTANT / PROJECT ARTIFACT'),
      media('/project-media/detail/pal-architecture.svg', 'Generated process diagram of the Pal assistant architecture', 'PROCESS DIAGRAM', 'DISCORD → AGENT LOOP → DURABLE STATE'),
    ],
  },
  clauseproof: {
    problem: 'Transaction-monitoring teams need consistent alert triage, but opaque or inconsistent decisions are difficult to audit. ClauseProof investigates whether a policy-as-code engine can produce reproducible CLOSE, RFI, or ESCALATE outcomes with explicit evidence.',
    process: [
      processStep('01 / INGEST', 'INSTITUTION PACK', 'Read alerts, customer profiles, transactions, evidence documents, internal-list data, previous reviews, and the institution policy as one case input.'),
      processStep('02 / DECIDE', 'DETERMINISTIC POLICY ENGINE', 'Evaluate each case against policy logic and emit CLOSE, RFI, or ESCALATE with a reason code, concise explanation, and evidence identifiers.'),
      processStep('03 / EXPLAIN', 'EVIDENCE-TRACE INTERFACE', 'Present the decision, cited facts, evidence chain, queue state, live scenario mode, and case-review screens in a judge-facing web application.'),
      processStep('04 / VERIFY', 'REPLAY + HASH CHECK', 'Run the same input repeatedly, compare output hashes, validate the result schema, and surface reproducibility directly in the demo.'),
    ],
    gallery: [
      media('/project-media/detail/clauseproof-overview.webp', 'ClauseProof overview screen showing alert-triage positioning', 'INTERFACE SCREENSHOT', 'ALERT TRIAGE / SYSTEM OVERVIEW'),
      media('/project-media/detail/clauseproof-case-review.webp', 'ClauseProof case-review interface with decision evidence', 'INTERFACE SCREENSHOT', 'CASE REVIEW / EVIDENCE TRACE'),
      media('/project-media/detail/clauseproof-verification.webp', 'ClauseProof repeated-run verification screen', 'INTERFACE SCREENSHOT', 'REPEATED RUN / DETERMINISTIC OUTPUT CHECK'),
    ],
  },
  commitguard: {
    problem: 'Finance and operations policy often breaks inside fast-moving chat: spend commitments, payment terms, pricing promises, and invoice follow-up can bypass review. CommitGuard tests deterministic guardrails that act inside Slack without letting an LLM decide the verdict.',
    process: [
      processStep('01 / SCAN', 'CHANNEL MESSAGE GUARD', 'Run channel messages through regex and dictionary rules backed by the company brain, keeping the verdict path deterministic.'),
      processStep('02 / CITE', 'EXPECTED VS FOUND', 'Reply in thread with the exact brain keys relied on, the mismatch found, and an action plan such as HOLD_PAYMENT, ESCALATE, or REQUEST_APPROVAL.'),
      processStep('03 / CHASE', 'DRAFT-ONLY RECEIVABLES', 'Use invoice ageing and payment terms to draft tone-laddered reminders while keeping every outgoing message unsent and human-controlled.'),
      processStep('04 / AUDIT', 'APPEND-ONLY OPERATIONS', 'Log decisions and expose treasury, receivables, inspector, and command-centre views so the automation can be reviewed after the fact.'),
    ],
    gallery: [
      media('/project-media/detail/commitguard-command-centre.webp', 'CommitGuard command-centre operations interface', 'INTERFACE SCREENSHOT', 'COMMAND CENTRE / POLICY OPERATIONS'),
      media('/project-media/detail/commitguard-inspector.webp', 'CommitGuard inspector interface with finance records', 'INTERFACE SCREENSHOT', 'INSPECTOR / AUDIT CONTEXT'),
      media('/project-media/detail/commitguard-chase-draft.webp', 'CommitGuard draft-only receivables reminder flow', 'INTERFACE SCREENSHOT', 'RECEIVABLES / DRAFT-ONLY CHASE'),
    ],
  },
  engram: {
    problem: 'AI agents need memory, but reading whole note files burns context and cloud knowledge tools can separate users from their own data. Engram explores a local-first vault that serves both humans and agents without making hosted infrastructure the source of truth.',
    process: [
      processStep('01 / PRESERVE', 'MARKDOWN SOURCE OF TRUTH', 'Point at an existing Obsidian-compatible vault, keep plain Markdown files authoritative, and treat the SQLite index as a rebuildable cache.'),
      processStep('02 / INDEX', 'HYBRID LOCAL RETRIEVAL', 'Combine local embeddings, structured note metadata, links, full-text search, and semantic search for offline retrieval.'),
      processStep('03 / SERVE', 'HUMAN + AGENT INTERFACES', 'Provide a browser editor, graph, backlinks, command palette, and an MCP interface that answers agent questions in a compact token budget.'),
      processStep('04 / MEASURE', 'ACCURACY VS CONTEXT', 'Benchmark retrieval quality against token cost rather than presenting memory as a vague or unmeasured feature.'),
    ],
    gallery: [
      media('/project-media/detail/engram-editor.webp', 'Engram editor interface with note content and metadata', 'INTERFACE SCREENSHOT', 'EDITOR / OBSIDIAN-COMPATIBLE VAULT'),
      media('/project-media/detail/engram-graph.webp', 'Engram local knowledge-graph view', 'INTERFACE SCREENSHOT', 'GRAPH / NOTE RELATIONSHIPS'),
      media('/project-media/detail/engram-palette.webp', 'Engram command palette interface', 'INTERFACE SCREENSHOT', 'COMMAND PALETTE / KEYBOARD FLOW'),
      media('/project-media/detail/engram-benchmark.webp', 'Engram benchmark chart comparing answer accuracy with context-token cost', 'BENCHMARK CHART', 'ACCURACY VS CONTEXT TOKENS'),
    ],
  },
  apsis: {
    problem: 'Focus tools often reduce work to a sterile countdown. Apsis asks whether live space telemetry, cinematic scenes, and precise timer controls can create a more atmospheric deep-work station without turning the timer into decoration.',
    process: [
      processStep('01 / FRAME', 'MISSION PROFILES', 'Define distinct modes around near-Earth objects, astronomy imagery, full-disc Earth, and solar weather rather than one generic timer skin.'),
      processStep('02 / INTEGRATE', 'NASA DATA + FALLBACKS', 'Connect NeoWs, APOD, EPIC, and DONKI feeds while designing fallback behavior for offline or unavailable API states.'),
      processStep('03 / RENDER', 'PROCEDURAL SCENES', 'Build WebGL asteroid, cupola, imagery, and plasma environments with procedural Web Audio rather than fixed media assets.'),
      processStep('04 / CONTROL', 'TIMESTAMP-ACCURATE TIMER', 'Keep Pomodoro, deep-work, ultradian, custom durations, zen mode, and keyboard control precise underneath the cinematic surface.'),
    ],
    gallery: [
      media('/project-media/detail/apsis-asteroid.webp', 'Apsis asteroid-hitchhiker mission mode with timer and telemetry HUD', 'LIVE APP CAPTURE', 'ASTEROID HITCHHIKER / LIVE TELEMETRY MODE'),
      media('/project-media/detail/apsis-deepspace.webp', 'Apsis deep-space drift mode using astronomy imagery', 'LIVE APP CAPTURE', 'DEEP SPACE DRIFT / IMAGE-DRIVEN MODE'),
      media('/project-media/detail/apsis-solar.webp', 'Apsis solar telemetry mode with generative plasma orb', 'LIVE APP CAPTURE', 'SOLAR TELEMETRY / GENERATIVE PLASMA MODE'),
      media('/project-media/detail/apsis-live.webp', 'Apsis launch screen before starting a focus mission', 'LIVE APP CAPTURE', 'LAUNCH SEQUENCE / MISSION ENTRY'),
      media('/project-media/detail/apsis-modes.svg', 'Generated process diagram of the four Apsis mission modes', 'PROCESS DIAGRAM', 'MISSION MODES / TELEMETRY SURFACES'),
    ],
  },
  'quant-research': {
    problem: 'Strong benchmark results can be meaningless if a strategy only fits the test period. This research asks whether a public Qlib baseline can be beaten on risk-adjusted, out-of-sample metrics before any paper-trading automation is trusted.',
    process: [
      processStep('01 / REPRODUCE', 'PUBLIC QLIB BASELINE', 'Vendor and repoint benchmark configurations, document provenance, and reproduce the public leaderboard environment before changing the strategy.'),
      processStep('02 / ITERATE', 'EXPERIMENT LEDGER', 'Track benchmark runs and experiment outcomes in results files rather than relying on memory or selective screenshots.'),
      processStep('03 / VALIDATE', '2025+ HOLDOUT', 'Score the exact live candidate pipeline on later data with a dedicated holdout script before treating the research as operationally interesting.'),
      processStep('04 / PAPER ONLY', 'MANUAL-DISPATCH BOT', 'Keep the Alpaca integration paper-only, small, manually dispatched, and explicitly separated from real-money claims.'),
    ],
    gallery: [
      media('/project-media/quant-research.svg', 'Generated quantitative research benchmark artifact', 'GENERATED ARTIFACT', 'BENCHMARK RESEARCH / PROJECT ARTIFACT'),
      media('/project-media/detail/quant-pipeline.svg', 'Generated process diagram of the quant research pipeline', 'PROCESS DIAGRAM', 'BASELINE → HOLDOUT → PAPER-ONLY VALIDATION'),
    ],
  },
  hackpad: {
    problem: 'The project brief was to create a compact custom input surface for development and product-design work: nine keys, a rotary encoder, and an OLED display in a minimal object rather than a generic off-the-shelf macropad.',
    process: [
      processStep('01 / DEFINE', 'INPUT + BOM', 'Set the control layout around nine MX-style switches, an EC11 encoder, a 0.91-inch OLED, and a Seeed XIAO RP2040.'),
      processStep('02 / DESIGN', 'PCB + CASE', 'Design the schematic and board, then model a two-piece 3D-printed case with a sandwich-style PCB mount, heat-set inserts, and a minimal Voronoi-influenced shell.'),
      processStep('03 / FABRICATE', 'PRINT + ASSEMBLE', 'Print the enclosure, assemble the board and controls, and document the first physical build alongside the CAD.'),
      processStep('04 / FIRMWARE', 'QMK BUILD', 'Initialize and compile QMK firmware in the terminal so the custom matrix and controls behave as a usable input device.'),
    ],
    gallery: [
      media('/project-media/detail/hackpad-cad-a.webp', 'Hackpad CAD render showing the top control layout', 'CAD RENDER', 'TOP ASSEMBLY / CONTROL LAYOUT'),
      media('/project-media/detail/hackpad-cad-b.webp', 'Hackpad CAD render showing the enclosure angle and badge', 'CAD RENDER', 'CASE DESIGN / VORONOI-INFLUENCED SHELL'),
      media('/project-media/detail/hackpad-pcb-a.webp', 'Hackpad PCB layout in KiCad', 'PCB LAYOUT', 'MATRIX + CONTROLLER BOARD'),
      media('/project-media/detail/hackpad-pcb-b.webp', 'Hackpad schematic in KiCad', 'SCHEMATIC', 'CIRCUIT / INPUT MATRIX'),
      media('/project-media/detail/hackpad-final.webp', 'Physical Hackpad first build', 'BUILD PHOTO', 'FIRST PHYSICAL BOARD BUILD'),
    ],
  },
}


export const projects = [
  {
    slug: 'smartcv', title: 'SMARTCV', index: '01', kind: 'WEB / AI', status: 'LINK PENDING', featured: false, workHidden: true,
    tagline: 'ATS-aware résumé intelligence beta.',
    description: 'A résumé intelligence project carried forward from UNIT_01. Public evidence currently points to a beta access flow rather than a stable product URL, so the case study stays honest and link-gated.',
    stack: ['WEB', 'AI', 'PRODUCT'], tags: ['web', 'ai'], links: {},
    facts: ['PUBLIC BETA ACCESS FLOW IDENTIFIED', 'STABLE PRODUCT URL PENDING'], image: null,
  },
  {
    slug: 'study-flow', title: 'STUDY FLOW', index: '02', kind: 'WEB / AI', status: 'LIVE', featured: false, workHidden: true,
    tagline: 'AI-powered study assistant.',
    description: 'A public study assistant deployed as StudyNet. The repository is named cognara; the live product is presented here under the original UNIT_01 module name.',
    stack: ['WEB', 'AI'], tags: ['web', 'ai'], links: { live: 'https://studynet-learn.netlify.app/', repo: 'https://github.com/Riyu-D1/cognara' },
    facts: ['PUBLIC DEPLOYMENT VERIFIED', 'REPOSITORY: COGNARA'], image: null, repo: 'cognara',
  },
  {
    slug: 'launch-layer', title: 'LAUNCH LAYER', index: '03', kind: 'SYSTEMS', status: 'LINK PENDING', featured: false, workHidden: true,
    tagline: 'Launch systems module carried forward.',
    description: 'A launch/systems project preserved from the original UNIT_01 module list. No trustworthy public repository or deployment was verified during the audit, so no invented destination is shown.',
    stack: ['SYSTEMS', 'WEB'], tags: ['web', 'systems'], links: {},
    facts: ['PUBLIC URL PENDING', 'KEPT FROM ORIGINAL PORTFOLIO'], image: null,
  },
  {
    slug: 'vitalquant', title: 'VITALQUANT', index: '04', kind: 'AI / RESEARCH', status: 'PROTOTYPE', featured: true,
    tagline: 'Early health-data research interface.',
    description: 'An early research prototype exploring health-data interfaces. It is not a medical device, is not cleared or approved, and makes no diagnostic or clinical claims.',
    stack: ['AI', 'DATA', 'RESEARCH'], tags: ['ai', 'research', 'web'], links: { live: 'https://vitalquant.tech/' },
    facts: ['EARLY RESEARCH PROTOTYPE', 'NON-CLINICAL / NOT A MEDICAL DEVICE'], image: '/project-media/vitalquant.svg',
  },
  {
    slug: 'soma', title: 'SOMA / VECTOR', index: '05', kind: 'HARDWARE / ROBOTICS', status: 'PUBLIC REPO', featured: true,
    tagline: 'A robot-arm family for embodied agent experiments.',
    description: 'SOMA explores embodied, feeling-machine concepts; Vector is the more technically developed robotic-arm body and CAD verification branch of the same public family.',
    stack: ['CAD', 'ROBOTICS', 'FIRMWARE'], tags: ['hardware', 'robotics'], links: { repo: 'https://github.com/Riyu-D1/Vector', alt: 'https://github.com/Riyu-D1/soma' },
    facts: ['PUBLIC CAD / ROBOTICS WORK', 'TWO REPOSITORIES IN ONE FAMILY'], image: '/project-media/soma.webp', repo: 'Vector',
  },
  {
    slug: 'pal', title: 'PAL', index: '06', kind: 'AI / SYSTEMS', status: 'PUBLIC REPO', featured: true,
    tagline: 'Self-hosted personal assistant on Discord.',
    description: 'A self-hosted personal AI assistant exposed through Discord, designed around private infrastructure rather than a hosted SaaS surface.',
    stack: ['PYTHON', 'AI', 'DISCORD'], tags: ['ai', 'systems'], links: { repo: 'https://github.com/Riyu-D1/pal' },
    facts: ['SELF-HOSTED', 'PUBLIC PYTHON REPOSITORY'], image: '/project-media/pal.svg', repo: 'pal',
  },
  {
    slug: 'clauseproof', title: 'CLAUSEPROOF', index: '07', kind: 'AI / POLICY', status: 'LIVE', featured: true,
    tagline: 'Deterministic policy-as-code case review.',
    description: 'A deterministic case-review and policy-as-code engine with evidence traces, reproducible decisions, and a public demo deployment.',
    stack: ['TYPESCRIPT', 'RULES', 'AI'], tags: ['ai', 'systems', 'web'], links: { live: 'https://clauseproof-c1gd.onrender.com/', repo: 'https://github.com/Riyu-D1/ClauseProof' },
    facts: ['DETERMINISTIC REPLAY', 'EVIDENCE-TRACE INTERFACE'], image: '/project-media/clauseproof.webp', repo: 'ClauseProof',
  },
  {
    slug: 'commitguard', title: 'COMMITGUARD', index: '08', kind: 'AI / OPS', status: 'HACKATHON', featured: true,
    tagline: 'Finance and operations policy automation.',
    description: 'A Lightfern Company Brain Buildathon project using deterministic rules for invoice, policy, and audit workflows.',
    stack: ['PYTHON', 'RULES', 'OPS'], tags: ['ai', 'systems'], links: { repo: 'https://github.com/Riyu-D1/CommitGuard' },
    facts: ['BUILDATHON PROJECT', 'DETERMINISTIC RULES ENGINE'], image: '/project-media/commitguard.webp', repo: 'CommitGuard',
  },
  {
    slug: 'mirage', title: 'MIRAGE', index: '09', kind: 'AI / SECURITY', status: 'HACKATHON', workHidden: true,
    tagline: 'Merchant X-ray and KYB lie detector.',
    description: 'A hackathon system for merchant due-diligence experiments: dual-persona cloaking, prompt-injection X-ray, drift monitoring, deterministic replay, and a mission-control interface.',
    stack: ['NEXT.JS', 'PYTHON', 'AI'], tags: ['ai', 'security', 'web'], links: { repo: 'https://github.com/Riyu-D1/MIRAGE' },
    facts: ['ZERO-LLM DETERMINISTIC REPLAY', 'HACKATHON SYSTEM'], image: null, repo: 'MIRAGE',
  },
  {
    slug: 'engram', title: 'ENGRAM', index: '10', kind: 'AI / KNOWLEDGE', status: 'PUBLIC REPO', featured: true,
    tagline: 'Local-first Obsidian-compatible knowledge vault.',
    description: 'Engram is the product name inside the public VAULT repository: a local-first knowledge system with SQLite indexing, MCP access, hybrid retrieval, and offline operation.',
    stack: ['TYPESCRIPT', 'SQLITE', 'MCP'], tags: ['ai', 'systems'], links: { repo: 'https://github.com/Riyu-D1/VAULT' },
    facts: ['REPOSITORY: VAULT', 'LOCAL-FIRST / OFFLINE'], image: '/project-media/engram.webp', repo: 'VAULT',
  },
  {
    slug: 'apsis', title: 'APSIS', index: '11', kind: 'WEB / 3D', status: 'LIVE',
    tagline: 'Orbital focus station using NASA telemetry.',
    description: 'ORBITAL® // FOCUS: a deep-work station with mission modes, timer flows, procedural Web Audio, NASA telemetry fallbacks, and a React/three.js interface.',
    stack: ['NEXT.JS', 'THREE', 'AUDIO'], tags: ['web', '3d', 'systems'], links: { live: 'https://apsis-pi.vercel.app/', repo: 'https://github.com/Riyu-D1/Apsis' },
    facts: ['MISSION-MODE INTERFACE', 'OFFLINE / FALLBACK API DESIGN', 'LIVE DEPLOYMENT VERIFIED'], image: '/project-media/apsis.svg', repo: 'Apsis',
  },
  {
    slug: 'quant-research', title: 'QUANT RESEARCH', index: '12', kind: 'RESEARCH', status: 'RESEARCH',
    tagline: 'Qlib benchmark and paper-trading research.',
    description: 'Quantitative research using Qlib benchmarks and paper-trading experiments. This is research only: no real-money performance is claimed.',
    stack: ['PYTHON', 'QLIB', 'DATA'], tags: ['research', 'systems'], links: { repo: 'https://github.com/Riyu-D1/quant-research' },
    facts: ['PAPER TRADING ONLY', 'NO REAL-MONEY CLAIMS'], image: '/project-media/quant-research.svg', repo: 'quant-research',
  },
  {
    slug: 'pcb-keychain', title: 'PCB KEYCHAIN', index: '13', kind: 'HARDWARE', status: 'PUBLIC REPO', workHidden: true,
    tagline: 'ESP32-C3 e-ink keychain board.',
    description: 'A compact hardware project using an ESP32-C3, 2.36-inch e-ink display, RGB LEDs, LiPo power, TP4056 charging, and KiCad-designed PCB renders.',
    stack: ['KICAD', 'ESP32', 'E-INK'], tags: ['hardware'], links: { repo: 'https://github.com/Riyu-D1/PCB-Keychain' },
    facts: ['KICAD DESIGN', 'PUBLIC RENDERS'], image: '/project-media/pcb-keychain.webp', repo: 'PCB-Keychain',
  },
  {
    slug: 'hackpad', title: 'HACKPAD', index: '14', kind: 'HARDWARE', status: 'PUBLIC REPO',
    tagline: 'Custom macropad with OLED and encoder.',
    description: 'A custom macropad built around nine switches, a rotary encoder, OLED display, Seeed XIAO RP2040, QMK firmware, and a 3D-printed case.',
    stack: ['QMK', 'RP2040', 'CAD'], tags: ['hardware'], links: { repo: 'https://github.com/Riyu-D1/My-Hackpad' },
    facts: ['9 SWITCHES + ENCODER', '3D PRINTED CASE'], image: '/project-media/hackpad.svg', repo: 'My-Hackpad',
  },
  {
    slug: 'strudel-songs', title: 'STRUDEL SONGS', index: '15', kind: 'SOUND / WEB', status: 'PERSONAL', workHidden: true,
    tagline: 'Live-coded instrumental sketches.',
    description: 'A small personal repository of Strudel compositions, including the 84 BPM instrumental loop “Currents Drift”.',
    stack: ['STRUDEL', 'SOUND'], tags: ['sound', 'web'], links: { repo: 'https://github.com/Riyu-D1/strudel-songs' },
    facts: ['CURRENTS DRIFT · 84 BPM', 'PERSONAL SKETCHBOOK'], image: null, repo: 'strudel-songs',
  },
].map((p) => ({ ...p, ...(caseStudies[p.slug] || {}), github: p.repo ? gh(p.repo) : null }))

export const featuredProjects = projects.filter((p) => p.featured)
export const workProjects = projects.filter((p) => !p.featured)
export const workIndexProjects = projects.filter((p) => !p.workHidden)
workIndexProjects.forEach((p, i) => { p.workIndex = String(i + 1).padStart(2, '0') })
export const projectBySlug = (slug) => projects.find((p) => p.slug === slug)
export const projectTags = [...new Set(workIndexProjects.flatMap((p) => p.tags))]
