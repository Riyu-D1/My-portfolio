// Regenerate public/og.png (1200x630 share card) from the current poster render. Run `npm run build` first.
import { chromium } from 'playwright'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const html = `<!doctype html><html><head><style>
@font-face{font-family:A;src:url(file://${root}/node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2) format('woff2-variations');font-weight:100 900;font-stretch:62% 125%}
html,body{margin:0;width:1200px;height:630px;background:#e3e2dc;font-family:A;color:#15161a;overflow:hidden}
.n{position:absolute;left:64px;top:96px;font-size:118px;font-weight:800;font-variation-settings:'wdth' 125;letter-spacing:-0.035em;line-height:.88}
.l{position:absolute;left:68px;top:350px;width:560px;font-size:31px;line-height:1.3;font-variation-settings:'wdth' 100}
.u{position:absolute;left:68px;bottom:58px;font-size:22px;color:#2340c8;font-weight:600}
img{position:absolute;right:-110px;top:-170px;height:830px}
</style></head><body><img src="file://${root}/public/mac/poster-light-1200.webp"><div class="n">Riyansh<br>Diwan</div><div class="l">Software, AI systems and hardware that show their working.</div><div class="u">riyanshdiwan.site</div></body></html>`

import fs from 'node:fs'
const tmp = `${root}/public/og-template.html`
fs.writeFileSync(tmp, html)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(`file://${tmp}`, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
await page.screenshot({ path: `${root}/public/og.png` })
await browser.close()
fs.unlinkSync(tmp)
console.log('saved public/og.png')
