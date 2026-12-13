// Regenerate the transparent Macintosh posters from the real production scene. Run `npm run build` and `npm run serve:dist` first.
import { chromium } from 'playwright'
import sharp from 'sharp'
import fs from 'node:fs'

const base = process.env.BASE || 'http://localhost:4322'
const out = 'public/mac'
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--headless=new', '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-software-rasterizer'],
})
for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1, colorScheme: theme })
  await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme)
  const page = await ctx.newPage()
  await page.goto(`${base}/?poster`, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.querySelector('[data-mac][data-ready]'), null, { timeout: 20000 })
  await page.waitForTimeout(700)
  const png = await page.screenshot({ omitBackground: true })
  await ctx.close()
  for (const width of [760, 1200]) {
    const resized = sharp(png).resize(width, width)
    await resized.clone().webp({ quality: 82 }).toFile(`${out}/poster-${theme}-${width}.webp`)
    await resized.clone().avif({ quality: 62, effort: 6 }).toFile(`${out}/poster-${theme}-${width}.avif`)
    console.log(`saved poster-${theme}-${width}.webp/.avif`)
  }
}
await browser.close()
