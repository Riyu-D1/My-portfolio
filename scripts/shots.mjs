// Desktop and mobile screenshots of every page. Run `npm run serve:dist` first.
import { chromium } from 'playwright'
import fs from 'node:fs'
import sharp from 'sharp'
import { pages, slugOf } from './pages.mjs'

const base = process.env.BASE || 'http://localhost:4322'
const out = 'docs/rebuild/shots'
fs.mkdirSync(out, { recursive: true })
for (const f of fs.readdirSync(out)) if (/^(desktop|mobile)-.*\.jpg$/.test(f)) fs.rmSync(`${out}/${f}`)
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] })

const settle = async (page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
    scrollTo(0, 0)
    const imgs = [...document.images]
    imgs.forEach((i) => { i.loading = 'eager' })
    await Promise.all(imgs.map((i) => (i.complete && i.naturalWidth ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000) }))))
  })
  await page.waitForTimeout(600)
}
const save = async (buf, name, width) => {
  await sharp(buf).resize({ width, withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toFile(`${out}/${name}.jpg`)
  console.log('saved', name)
}

for (const [device, opts] of Object.entries({
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
})) {
  const ctx = await browser.newContext(opts)
  for (const p of pages()) {
    const page = await ctx.newPage()
    await page.goto(base + p, { waitUntil: 'networkidle' })
    await settle(page)
    await save(await page.screenshot({ fullPage: true }), `${device}-${slugOf(p)}`, device === 'mobile' ? 780 : 1440)
    await page.close()
  }
  await ctx.close()
}

// The home page on desktop is a scroll story: capture what a visitor sees at each beat.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
await page.goto(base + '/', { waitUntil: 'networkidle' })
await page.mouse.move(700, 450)
await page.waitForFunction(() => document.querySelector('[data-mac][data-ready]'), null, { timeout: 20000 })
await page.waitForTimeout(4200)
await save(await page.screenshot(), 'desktop-home-01-hero', 1440)
const beats = await page.$$eval('[data-screen]', (els) => els.map((e) => [e.dataset.screen, e.getBoundingClientRect().top + scrollY]))
let i = 2
for (const [id, top] of beats) {
  await page.evaluate((y) => scrollTo(0, y), top + 120)
  await page.waitForTimeout(2800)
  await save(await page.screenshot(), `desktop-home-0${i++}-${id}`, 1440)
}
await browser.close()
