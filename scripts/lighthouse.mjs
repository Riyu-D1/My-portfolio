// Lighthouse (mobile and desktop) for every page against the production build. Run `npm run serve:dist` first.
import lighthouse from 'lighthouse'
import desktopConfig from 'lighthouse/core/config/desktop-config.js'
import * as chromeLauncher from 'chrome-launcher'
import fs from 'node:fs'
import { pages, slugOf } from './pages.mjs'

const base = process.env.BASE || 'http://localhost:4322'
const out = 'docs/rebuild/lighthouse'
fs.mkdirSync(out, { recursive: true })
const rows = []
for (const form of ['mobile', 'desktop']) {
  for (const p of pages().filter((x) => x !== '/this-page-does-not-exist')) {
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] })
    const r = await lighthouse(base + p, { port: chrome.port, output: 'json', logLevel: 'error' }, form === 'desktop' ? desktopConfig : undefined)
    await chrome.kill()
    const c = r.lhr.categories, a = r.lhr.audits
    const row = { form, page: p, performance: Math.round(c.performance.score * 100), accessibility: Math.round(c.accessibility.score * 100), bestPractices: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100), lcp: a['largest-contentful-paint'].displayValue, tbt: a['total-blocking-time'].displayValue, cls: a['cumulative-layout-shift'].displayValue }
    rows.push(row)
    if (p === '/' || p === '/work/vault') fs.writeFileSync(`${out}/${form}-${slugOf(p)}.json`, r.report)
    console.log(Object.values(row).join('  '))
  }
}
fs.writeFileSync(`${out}/summary.json`, `${JSON.stringify(rows, null, 2)}\n`)
const md = ['| Form | Page | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |', '|---|---|---|---|---|---|---|---|---|', ...rows.map((r) => `| ${r.form} | ${r.page} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.lcp} | ${r.tbt} | ${r.cls} |`)]
fs.writeFileSync(`${out}/summary.md`, `${md.join('\n')}\n`)
