import generated from './projects.generated.json'

const gh = (repo) => generated?.repos?.[repo] || {}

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
    slug: 'apsis', title: 'APSIS', index: '11', kind: 'WEB / 3D', status: 'PUBLIC REPO',
    tagline: 'Orbital focus station using NASA telemetry.',
    description: 'ORBITAL® // FOCUS: a deep-work station with mission modes, timer flows, procedural Web Audio, NASA telemetry fallbacks, and a React/three.js interface.',
    stack: ['NEXT.JS', 'THREE', 'AUDIO'], tags: ['web', '3d', 'systems'], links: { repo: 'https://github.com/Riyu-D1/Apsis' },
    facts: ['MISSION-MODE INTERFACE', 'OFFLINE / FALLBACK API DESIGN'], image: '/project-media/apsis.svg', repo: 'Apsis',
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
].map((p) => ({ ...p, github: p.repo ? gh(p.repo) : null }))

export const featuredProjects = projects.filter((p) => p.featured)
export const workProjects = projects.filter((p) => !p.featured)
export const workIndexProjects = projects.filter((p) => !p.workHidden)
workIndexProjects.forEach((p, i) => { p.workIndex = String(i + 1).padStart(2, '0') })
export const projectBySlug = (slug) => projects.find((p) => p.slug === slug)
export const projectTags = [...new Set(workIndexProjects.flatMap((p) => p.tags))]
