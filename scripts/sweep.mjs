// Broken-parts sweep over the production build. Run `npm run build` and `npm run serve:dist` first.
import { chromium } from 'playwright'
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { pages, slugOf } from './pages.mjs'

const base = process.env.BASE || 'http://localhost:4322'
const rawRoot = '/tmp/sweep'
const outRoot = 'docs/rebuild/shots/fix-1/sweep'
const filtering = !!(process.env.SWEEP_PAGE || process.env.SWEEP_WIDTH || process.env.SWEEP_THEME)
if (!filtering) {
  fs.rmSync(rawRoot, { recursive: true, force: true })
  fs.rmSync(outRoot, { recursive: true, force: true })
}
fs.mkdirSync(rawRoot, { recursive: true })
fs.mkdirSync(outRoot, { recursive: true })

const widths = [
  { w: 1920, h: 1080 }, { w: 1440, h: 900 }, { w: 1280, h: 800 }, { w: 1024, h: 768 },
  { w: 768, h: 1024 }, { w: 540, h: 720 }, { w: 390, h: 844, mobile: true }, { w: 360, h: 740, mobile: true },
]
const themed = new Set(['/', '/work', '/work/vault'])
const jobs = []
for (const page of pages()) for (const vp of widths) for (const theme of themed.has(page) ? ['light', 'dark'] : ['light']) jobs.push({ page, vp, theme })
const filtered = jobs.filter((j) => (!process.env.SWEEP_PAGE || j.page === process.env.SWEEP_PAGE) && (!process.env.SWEEP_WIDTH || j.vp.w === Number(process.env.SWEEP_WIDTH)) && (!process.env.SWEEP_THEME || j.theme === process.env.SWEEP_THEME))
if (filtered.length) jobs.splice(0, jobs.length, ...filtered)

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] })
const results = []

const evalChecks = `
(() => {
  const issues = []
  const vw = innerWidth, vh = innerHeight
  const doc = document.documentElement
  if (Math.max(doc.scrollWidth, document.body.scrollWidth) > vw + 1) issues.push({ type: 'horizontal-overflow', detail: 'document ' + Math.max(doc.scrollWidth, document.body.scrollWidth) + 'px vs viewport ' + vw + 'px' })
  const visible = (el, r = el.getBoundingClientRect()) => {
    const s = getComputedStyle(el)
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw
  }
  const over = []
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (!visible(el, r)) continue
    if (r.right > vw + 2 || r.left < -2) {
      const s = getComputedStyle(el)
      if (!['fixed','sticky'].includes(s.position) || r.width > vw + 2) over.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' ' + Math.round(r.left) + '..' + Math.round(r.right))
    }
    if (over.length >= 4) break
  }
  if (over.length) issues.push({ type: 'element-horizontal-overflow', detail: over.join(' | ') })

  const clipped = []
  for (const el of document.querySelectorAll('main p, main h1, main h2, main h3, main a, main button, main label, main input, main textarea, main figcaption')) {
    if (el.closest('.visually-hidden')) continue
    const r = el.getBoundingClientRect()
    if (!visible(el, r)) continue
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (!/(hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) continue
      const ar = a.getBoundingClientRect()
      const loss = Math.max(ar.left - r.left, r.right - ar.right, ar.top - r.top, r.bottom - ar.bottom)
      if (loss > 4) {
        clipped.push((el.tagName.toLowerCase() + ' "' + (el.textContent || '').trim().slice(0, 42) + '" clipped ' + Math.round(loss) + 'px'))
        break
      }
    }
    if (clipped.length >= 4) break
  }
  if (clipped.length) issues.push({ type: 'clipped-content', detail: clipped.join(' | ') })

  const header = document.querySelector('.site-header')
  if (header) {
    const hr = header.getBoundingClientRect()
    const probe = document.elementFromPoint(Math.min(vw - 8, Math.max(8, vw / 2)), Math.min(hr.bottom - 8, vh / 2))
    if (probe && !header.contains(probe)) issues.push({ type: 'header-under-content', detail: 'header probe hit ' + probe.tagName })
  }

  const crops = []
  for (const img of document.images) {
    const r = img.getBoundingClientRect()
    if (!visible(img, r) || !img.naturalWidth || getComputedStyle(img).objectFit !== 'cover') continue
    const imageAR = img.naturalWidth / img.naturalHeight
    const boxAR = r.width / r.height
    const crop = 1 - Math.min(imageAR / boxAR, boxAR / imageAR)
    if (crop > 0.15) crops.push((img.currentSrc.split('/').pop() || img.alt || 'image') + ' crops ' + Math.round(crop * 100) + '%')
  }
  if (crops.length) issues.push({ type: 'image-cover-crop', detail: crops.slice(0, 5).join(' | ') })

  if (location.pathname === '/' && vw >= 1024) {
    const layer = document.querySelector('.showcase__layer')
    const stage = document.querySelector('.showcase__layer .stage')
    const copy = document.querySelector('.showcase__copy')
    if (layer && stage && copy) {
      const sr = stage.getBoundingClientRect()
      const stageVisible = sr.bottom > 0 && sr.top < vh
      const stageStuck = sr.top <= 1 && sr.bottom >= vh - 1
      if (Math.abs(sr.width - vw) > 1 || Math.abs(sr.height - vh) > 1) issues.push({ type: 'mac-canvas-size', detail: 'stage ' + Math.round(sr.width) + 'x' + Math.round(sr.height) + ' viewport ' + vw + 'x' + vh })
      const zLayer = Number(getComputedStyle(layer).zIndex), zCopy = Number(getComputedStyle(copy).zIndex)
      if (!(zLayer < zCopy)) issues.push({ type: 'mac-z-index', detail: 'layer z ' + zLayer + ', copy z ' + zCopy })
      const b = stageStuck ? window.__macBounds?.() : null
      if (b) {
        if (b.minX < -1.005 || b.maxX > 1.005 || b.minY < -1.005 || b.maxY > 1.005) issues.push({ type: 'mac-outside-viewport', detail: JSON.stringify(b) })
        const top = sr.top + ((1 - b.maxY) / 2) * sr.height
        const bottom = sr.top + ((1 - b.minY) / 2) * sr.height
        const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 64
        if (top < headerBottom - 1 || bottom > vh + 1) issues.push({ type: 'mac-bounds-viewport', detail: 'y ' + Math.round(top) + '..' + Math.round(bottom) + ', header bottom ' + Math.round(headerBottom) + ', viewport ' + vh })
      } else if (stageStuck && stage.hasAttribute('data-ready')) issues.push({ type: 'mac-bounds-missing', detail: '__macBounds unavailable' })
    }
  }
  return { issues, cls: window.__cls || 0 }
})()
`

async function keyboardCheck(page) {
  const issues = []
  await page.evaluate(() => scrollTo(0, 0))
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })
  await page.keyboard.press('Escape').catch(() => {})
  let last = ''
  let repeated = 0
  for (let i = 0; i < 140 && repeated < 3; i++) {
    await page.keyboard.press('Tab')
    await page.waitForTimeout(60)
    const result = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return { key: 'body' }
      const key = `${el.tagName}:${el.getAttribute('href') || el.getAttribute('id') || el.getAttribute('name') || el.textContent?.trim().slice(0, 30)}`
      const visual = el.matches('input[type="radio"],input[type="checkbox"]') ? (el.nextElementSibling || el) : el
      const cs = getComputedStyle(visual)
      const r = visual.getBoundingClientRect()
      const width = parseFloat(cs.outlineWidth)
      const visibleOutline = cs.outlineStyle !== 'none' && width > 0 && r.width > 0 && r.height > 0
      const inViewport = r.bottom >= 0 && r.right >= 0 && r.top <= innerHeight && r.left <= innerWidth
      let clipped = false
      for (let a = visual.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a)
        if (!/(hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) continue
        const ar = a.getBoundingClientRect()
        clipped ||= r.left < ar.left - 3 || r.right > ar.right + 3 || r.top < ar.top - 3 || r.bottom > ar.bottom + 3
      }
      return { key, visibleOutline, inViewport, clipped, outline: cs.outlineStyle + ' ' + cs.outlineWidth, rect: [r.left, r.top, r.right, r.bottom].map(Math.round) }
    })
    if (!result.key || result.key === 'body') break
    repeated = result.key === last ? repeated + 1 : 0
    last = result.key
    if (result.visibleOutline === false) issues.push({ type: 'focus-no-visible-outline', detail: `${result.key} outline ${result.outline}` })
    if (result.inViewport === false || result.clipped) issues.push({ type: 'focus-outline-clipped', detail: `${result.key} rect ${result.rect}` })
    if (issues.length >= 5) break
  }
  return issues
}

async function runJob(job, index) {
  const { page: pagePath, vp, theme } = job
  const slug = slugOf(pagePath)
  const name = `${slug}-${vp.w}-${theme}`
  const dir = path.join(rawRoot, name)
  fs.mkdirSync(dir, { recursive: true })
  const context = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    isMobile: !!vp.mobile,
    hasTouch: !!vp.mobile,
    deviceScaleFactor: vp.mobile ? 2 : 1,
    colorScheme: theme,
  })
  await context.addInitScript((t) => {
    localStorage.setItem('theme', t)
    window.__cls = 0
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value
    }).observe({ type: 'layout-shift', buffered: true })
  }, theme)
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message))
  const result = { page: pagePath, width: vp.w, height: vp.h, theme, issues: [], steps: 0, maxCls: 0, sheet: '' }
  try {
    await page.goto(base + pagePath, { waitUntil: 'networkidle', timeout: 45000 })
    if (pagePath === '/' && vp.w >= 1024) {
      await page.mouse.move(vp.w / 2, vp.h / 2)
      await page.waitForFunction(() => document.querySelector('[data-mac][data-ready]'), null, { timeout: 18000 }).catch(() => result.issues.push({ type: 'mac-not-ready', detail: 'desktop scene did not become ready' }))
      await page.waitForTimeout(1800)
    } else await page.waitForTimeout(350)
    const scrollHeight = await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight))
    const step = Math.max(1, Math.floor(vp.h * 0.75))
    const stops = []
    for (let y = 0; y < scrollHeight - vp.h; y += step) stops.push(y)
    stops.push(Math.max(0, scrollHeight - vp.h))
    const uniqueStops = [...new Set(stops)]
    for (const [si, y] of uniqueStops.entries()) {
      await page.evaluate((yy) => scrollTo(0, yy), y)
      await page.waitForTimeout(pagePath === '/' && vp.w >= 1024 ? 850 : 130)
      const shot = path.join(dir, `${String(si).padStart(2, '0')}.jpg`)
      await page.screenshot({ path: shot, type: 'jpeg', quality: 48 })
      const check = await page.evaluate(evalChecks)
      result.steps++
      result.maxCls = Math.max(result.maxCls, check.cls)
      for (const issue of check.issues) result.issues.push({ ...issue, y })
    }
    if (result.maxCls > 0.1) result.issues.push({ type: 'layout-shift', detail: `CLS ${result.maxCls.toFixed(3)}` })
    for (const e of consoleErrors) {
      if (pagePath === '/this-page-does-not-exist' && e.includes('404')) continue
      result.issues.push({ type: 'console-error', detail: e.slice(0, 240) })
    }
    result.issues.push(...await keyboardCheck(page))
  } catch (e) {
    result.issues.push({ type: 'sweep-error', detail: String(e).slice(0, 300) })
  }
  await context.close()

  // Contact sheet for this page x width x theme.
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort()
  if (files.length) {
    const thumbW = 170, cols = 3
    const thumbs = []
    let cellH = 1
    for (const f of files) {
      const img = sharp(path.join(dir, f)).resize({ width: thumbW })
      const meta = await img.clone().toBuffer({ resolveWithObject: true })
      cellH = Math.max(cellH, meta.info.height)
      thumbs.push({ input: meta.data })
    }
    const rows = Math.ceil(thumbs.length / cols)
    const sheetName = `${name}.jpg`
    await sharp({ create: { width: cols * thumbW, height: rows * cellH, channels: 3, background: '#888' } })
      .composite(thumbs.map((t, i) => ({ input: t.input, left: (i % cols) * thumbW, top: Math.floor(i / cols) * cellH })))
      .jpeg({ quality: 58, mozjpeg: true })
      .toFile(path.join(outRoot, sheetName))
    result.sheet = `docs/rebuild/shots/fix-1/sweep/${sheetName}`
  }
  results[index] = result
  console.log(`${index + 1}/${jobs.length} ${name}: ${result.steps} steps, ${result.issues.length} issues`)
}

let next = 0
const workers = Array.from({ length: Number(process.env.WORKERS || 5) }, async () => {
  while (next < jobs.length) {
    const i = next++
    await runJob(jobs[i], i)
  }
})
await Promise.all(workers)
await browser.close()

const clean = results.filter(Boolean)
fs.writeFileSync('/tmp/sweep/results.json', JSON.stringify(clean, null, 2))
fs.writeFileSync(path.join(outRoot, 'summary.json'), JSON.stringify(clean.map(({ sheet, steps, ...r }) => ({ ...r, steps, sheet })), null, 2))
const count = clean.reduce((a, r) => a + r.issues.length, 0)
console.log(`sweep complete: ${clean.length} configurations, ${count} issue records`)
