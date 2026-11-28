import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const dist = path.join(root, 'dist')
const indexPath = path.join(dist, 'index.html')
if (!fs.existsSync(indexPath)) throw new Error('dist/index.html missing — run vite build first')
const base = fs.readFileSync(indexPath, 'utf8')
const source = fs.readFileSync(path.join(root, 'src/data/projects.js'), 'utf8')

const projectMatches = [...source.matchAll(/slug: '([^']+)', title: '([^']+)', index: '([^']+)', kind: '([^']+)', status: '([^']+)',(?: featured: true,)?\n\s+tagline: '([^']+)'/g)]
const projects = projectMatches.map((m) => ({ slug: m[1], title: m[2], kind: m[4], tagline: m[6] }))

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const setMeta = (html, { title, description, url }) => html
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
  .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />`)
  .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`)
  .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(description)}" />`)
  .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
  .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`)
  .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(description)}" />`)

const routes = [
  {
    path: 'about',
    title: 'About Riyansh Diwan — UNIT_01 Spec Sheet',
    description: 'Spec sheet for Riyansh Diwan: creative engineer working across web, AI, hardware, and design systems.',
    url: 'https://riyanshdiwan.site/about',
  },
  {
    path: 'work',
    title: 'Work Index — Riyansh Diwan · UNIT_01',
    description: 'Curated public work index for Riyansh Diwan across web, AI, hardware, robotics, research, and sound.',
    url: 'https://riyanshdiwan.site/work',
  },
  ...projects.map((p) => ({
    path: `work/${p.slug}`,
    title: `${p.title} — Riyansh Diwan Work`,
    description: `${p.tagline} ${p.kind} project from the UNIT_01 public work index.`,
    url: `https://riyanshdiwan.site/work/${p.slug}`,
  })),
]

for (const route of routes) {
  const dir = path.join(dist, route.path)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), setMeta(base, route))
}

console.log(`wrote ${routes.length} route metadata documents`)
