// 1-bit Macintosh screen, drawn at the original 512 x 342 resolution.
export type ScreenId = 'hello' | 'vault' | 'backtest' | 'soma' | 'pal' | 'clauseproof'

export const SCREEN_W = 512
export const SCREEN_H = 342
const FONT = '"Archivo Variable", Arial, sans-serif'

type Ctx = CanvasRenderingContext2D

let dither: CanvasPattern | null = null
let hatch: CanvasPattern | null = null
function patterns(ctx: Ctx) {
  if (dither) return
  const a = document.createElement('canvas')
  a.width = a.height = 2
  const ac = a.getContext('2d')!
  ac.fillStyle = '#fff'; ac.fillRect(0, 0, 2, 2)
  ac.fillStyle = '#000'; ac.fillRect(0, 0, 1, 1); ac.fillRect(1, 1, 1, 1)
  dither = ctx.createPattern(a, 'repeat')
  const b = document.createElement('canvas')
  b.width = b.height = 4
  const bc = b.getContext('2d')!
  bc.fillStyle = '#fff'; bc.fillRect(0, 0, 4, 4)
  bc.fillStyle = '#000'
  for (let i = 0; i < 4; i++) bc.fillRect(i, 3 - i, 1, 1)
  hatch = ctx.createPattern(b, 'repeat')
}

const font = (ctx: Ctx, size: number, weight = 600, stretch = 100) => {
  ctx.font = `${weight} ${size}px ${FONT}`
  ;(ctx as Ctx & { fontStretch?: string }).fontStretch = stretch >= 112 ? 'expanded' : stretch <= 80 ? 'condensed' : 'normal'
}
const text = (ctx: Ctx, s: string, x: number, y: number, size = 12, weight = 600, align: CanvasTextAlign = 'left', stretch = 100) => {
  font(ctx, size, weight, stretch)
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#000'
  ctx.fillText(s, x, y)
}
const rect = (ctx: Ctx, x: number, y: number, w: number, h: number, fill = '#000') => { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h) }
const frame = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  rect(ctx, x, y, w, h, '#000'); rect(ctx, x + 1, y + 1, w - 2, h - 2, '#fff')
}

function desktop(ctx: Ctx) {
  patterns(ctx)
  ctx.fillStyle = dither!
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H)
  rect(ctx, 0, 0, SCREEN_W, 20, '#fff')
  rect(ctx, 0, 19, SCREEN_W, 1)
  rect(ctx, 12, 5, 11, 10); rect(ctx, 14, 7, 7, 4, '#fff')
  ;['File', 'Edit', 'View', 'Special'].forEach((m, i) => text(ctx, m, 38 + i * 50, 15, 12, 650))
}

function windowFrame(ctx: Ctx, x: number, y: number, w: number, h: number, title: string) {
  rect(ctx, x + 2, y + 2, w, h)
  frame(ctx, x, y, w, h)
  for (let ly = y + 4; ly < y + 16; ly += 2) rect(ctx, x + 2, ly, w - 4, 1)
  rect(ctx, x, y + 19, w, 1)
  rect(ctx, x + 8, y + 4, 12, 12, '#fff'); frame(ctx, x + 9, y + 5, 10, 10)
  font(ctx, 12, 700)
  const tw = ctx.measureText(title).width + 16
  rect(ctx, x + w / 2 - tw / 2, y + 2, tw, 16, '#fff')
  text(ctx, title, x + w / 2, y + 14, 12, 700, 'center')
}

function bar(ctx: Ctx, x: number, y: number, w: number, h: number, frac: number, solid: boolean) {
  frame(ctx, x, y, w, h)
  patterns(ctx)
  ctx.fillStyle = solid ? '#000' : hatch!
  ctx.fillRect(x + 2, y + 2, Math.round((w - 4) * frac), h - 4)
}

function hello(ctx: Ctx, t: number) {
  rect(ctx, 0, 0, SCREEN_W, SCREEN_H, '#fff')
  text(ctx, 'hello.', SCREEN_W / 2, 152, 84, 800, 'center', 125)
  const lines = ['I\u2019m Riyansh. I build things', 'that show their working.']
  const total = lines[0].length + lines[1].length
  const n = Math.min(total, Math.max(0, Math.floor((t - 0.4) * 28)))
  const counts = [Math.min(n, lines[0].length), Math.max(0, n - lines[0].length)]
  const row = n <= lines[0].length ? 0 : 1
  font(ctx, 21, 700)
  lines.forEach((l, i) => {
    const x0 = SCREEN_W / 2 - ctx.measureText(l).width / 2
    const shown = l.slice(0, counts[i])
    text(ctx, shown, x0, 210 + i * 30, 21, 700)
    font(ctx, 21, 700)
    if (i === row && (n < total || Math.floor(t * 1.6) % 2 === 0)) rect(ctx, x0 + ctx.measureText(shown).width + 3, 193 + i * 30, 9, 22)
  })
  text(ctx, 'Software, AI systems, hardware. UK.', SCREEN_W / 2, 314, 14, 650, 'center')
}

function vault(ctx: Ctx) {
  desktop(ctx)
  windowFrame(ctx, 26, 34, 460, 284, 'VAULT agent eval')
  text(ctx, '50 questions over a 104-note vault', 46, 78, 13, 650)
  text(ctx, 'Engram (progressive disclosure)', 46, 108, 12, 700)
  bar(ctx, 46, 114, 330, 22, 0.98, true)
  text(ctx, '98%', 466, 131, 18, 800, 'right')
  text(ctx, 'Agent reading files directly', 46, 162, 12, 700)
  bar(ctx, 46, 168, 330, 22, 0.54, false)
  text(ctx, '54%', 466, 185, 18, 800, 'right')
  rect(ctx, 46, 208, 420, 1)
  text(ctx, '1,203', 46, 246, 30, 800, 'left', 90)
  text(ctx, 'context tokens', 46, 264, 12, 600)
  text(ctx, 'per question', 46, 278, 12, 600)
  text(ctx, '1.0 vs 4.4', 262, 246, 30, 800, 'left', 90)
  text(ctx, 'tool calls', 262, 264, 12, 600)
  text(ctx, 'per question', 262, 278, 12, 600)
  text(ctx, 'recall(question, budget_tokens)', 46, 306, 11, 600)
}

function backtest(ctx: Ctx, t: number) {
  desktop(ctx)
  windowFrame(ctx, 22, 32, 468, 290, 'Backtest Honesty Checker')
  const cx = 118, cy = 160, r = 64
  ctx.lineCap = 'butt'
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  ctx.lineWidth = 12
  const sweep = Math.min(1, Math.max(0, t / 1.2)) * 0.8
  ctx.beginPath(); ctx.arc(cx, cy, r - 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep); ctx.stroke()
  text(ctx, String(Math.round(sweep * 100)), cx, cy + 14, 40, 800, 'center', 90)
  text(ctx, 'out of 100', cx, cy + 32, 11, 650, 'center')
  text(ctx, 'Example 1', cx, 262, 12, 700, 'center')
  text(ctx, '4 passed, 1 needs care,', cx, 280, 11, 600, 'center')
  text(ctx, '2 not verified', cx, 294, 11, 600, 'center')
  const checks = ['Compared with holding the market', 'Could luck explain it', 'Trading costs and turnover', 'Enough history and trades', 'Too good to be true', 'Clean dates and values', 'Look-ahead hints in fills']
  text(ctx, 'Seven fixed checks', 214, 76, 13, 750)
  checks.forEach((c, i) => {
    const y = 94 + i * 28
    frame(ctx, 214, y, 14, 14)
    text(ctx, c, 238, y + 12, 12, 600)
  })
  text(ctx, 'No AI decides the score.', 214, 302, 11, 700)
}

function soma(ctx: Ctx, t: number) {
  desktop(ctx)
  windowFrame(ctx, 22, 32, 468, 290, 'SOMA arm, R9')
  const a1 = -1.05 + Math.sin(t * 0.8) * 0.16
  const a2 = 1.25 + Math.sin(t * 0.8 + 1.2) * 0.22
  const a3 = 0.35 + Math.sin(t * 0.8 + 2.1) * 0.3
  const bx = 132, by = 268
  rect(ctx, 82, by, 100, 14); rect(ctx, 84, by + 2, 96, 10, '#fff')
  rect(ctx, 116, by - 18, 32, 20)
  const pts = [[bx, by - 18]]
  const L = [92, 80, 34]
  let ang = a1
  let [x, y] = pts[0]
  ;[a1, a2, a3].forEach((a, i) => {
    ang = i === 0 ? a : ang + a
    x += Math.cos(ang) * L[i]
    y += Math.sin(ang) * L[i]
    pts.push([x, y])
  })
  ctx.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#000'; ctx.lineWidth = i === 2 ? 8 : 14
    ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke()
    ctx.strokeStyle = '#fff'; ctx.lineWidth = i === 2 ? 4 : 10
    ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke()
  }
  pts.slice(0, 3).forEach(([px, py], i) => {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(px, py, i === 0 ? 9 : 8, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill()
  })
  const [ex, ey] = pts[3]
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang)
  rect(ctx, 0, -10, 4, 20); rect(ctx, 0, -10, 14, 3); rect(ctx, 0, 7, 14, 3)
  ctx.restore()
  text(ctx, 'J2', pts[1][0] + 12, pts[1][1] + 4, 11, 700)
  text(ctx, 'J3', pts[2][0] + 12, pts[2][1] + 4, 11, 700)
  const specs: [string, string][] = [
    ['Axes', '6 + gripper'],
    ['J2 / J3', '40:1 printed cycloidal'],
    ['Payload', '0.25 kg at SF \u2265 2'],
    ['Reach', '0.36 m'],
    ['Torque cap', '3.0 / 2.0 N\u00b7m'],
    ['Status', 'not yet built'],
  ]
  specs.forEach(([k, v], i) => {
    const y = 84 + i * 36
    text(ctx, k, 274, y, 11, 600)
    text(ctx, v, 274, y + 16, 14, 750)
    rect(ctx, 274, y + 22, 196, 1)
  })
}

function pal(ctx: Ctx, t: number) {
  desktop(ctx)
  windowFrame(ctx, 22, 32, 468, 290, 'PAL')
  const box = (x: number, y: number, w: number, label: string, sub: string) => {
    rect(ctx, x + 2, y + 2, w, 44); frame(ctx, x, y, w, 44)
    text(ctx, label, x + w / 2, y + 20, 13, 750, 'center')
    text(ctx, sub, x + w / 2, y + 36, 10, 600, 'center')
  }
  box(40, 66, 120, 'Discord', 'DMs, slash commands')
  box(196, 66, 120, 'ReAct loop', 'chooses tools')
  box(352, 66, 118, 'Tools', 'mail, calendar, web')
  const arrow = (x1: number, x2: number, y: number) => {
    rect(ctx, x1, y, x2 - x1 - 6, 2)
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(x2, y + 1); ctx.lineTo(x2 - 8, y - 4); ctx.lineTo(x2 - 8, y + 6); ctx.fill()
  }
  arrow(162, 194, 88); arrow(318, 350, 88)
  rect(ctx, 255, 112, 2, 22)
  box(196, 136, 120, 'SQLite', 'memory, tasks, jobs')
  const y0 = 204
  rect(ctx, 62, y0 + 3, 392, 96); frame(ctx, 60, y0, 392, 96)
  text(ctx, 'Approval needed', 76, y0 + 24, 13, 800)
  text(ctx, 'A write to the owner\u2019s account is waiting.', 76, y0 + 44, 12, 600)
  const pulse = Math.floor(t * 1.4) % 2 === 0
  if (pulse) {
    rect(ctx, 76, y0 + 58, 104, 26)
    ctx.fillStyle = '#fff'; font(ctx, 13, 750); ctx.textAlign = 'center'; ctx.fillText('Approve', 128, y0 + 76)
  } else {
    frame(ctx, 76, y0 + 58, 104, 26); rect(ctx, 78, y0 + 60, 100, 22, '#fff'); frame(ctx, 76, y0 + 58, 104, 26)
    text(ctx, 'Approve', 128, y0 + 76, 13, 750, 'center')
  }
  frame(ctx, 192, y0 + 58, 104, 26)
  text(ctx, 'Reject', 244, y0 + 76, 13, 750, 'center')
}

function clauseproof(ctx: Ctx, t: number) {
  desktop(ctx)
  windowFrame(ctx, 22, 32, 468, 290, 'ClauseProof /run')
  text(ctx, 'Same 800 unseen cases, five runs', 42, 74, 13, 700)
  patterns(ctx)
  const shown = Math.min(5, Math.floor(t * 2.2) + 1)
  for (let i = 0; i < 5; i++) {
    const y = 88 + i * 30
    if (i >= shown) { frame(ctx, 42, y, 428, 24); continue }
    frame(ctx, 42, y, 428, 24)
    text(ctx, `run ${i + 1}`, 52, y + 17, 12, 700)
    text(ctx, 'sha256', 110, y + 17, 11, 600)
    ctx.fillStyle = dither!; ctx.fillRect(160, y + 7, 180, 10)
    rect(ctx, 356, y + 4, 106, 16)
    ctx.fillStyle = '#fff'; font(ctx, 11, 800); ctx.textAlign = 'center'; ctx.fillText('IDENTICAL', 409, y + 16)
  }
  const chips = ['CLOSE', 'RFI', 'ESCALATE']
  let x = 42
  text(ctx, 'Verdicts', 42, 258, 11, 600)
  chips.forEach((c) => {
    font(ctx, 13, 800)
    const w = ctx.measureText(c).width + 22
    frame(ctx, x, 266, w, 26)
    text(ctx, c, x + w / 2, 284, 13, 800, 'center')
    x += w + 10
  })
  text(ctx, '0 LLM calls in the decision', 470, 284, 11, 700, 'right')
}

const painters: Record<ScreenId, (ctx: Ctx, t: number) => void> = { hello, vault, backtest, soma, pal, clauseproof }
export const animated: Record<ScreenId, number> = { hello: 3.2, vault: 0, backtest: 1.3, soma: Infinity, pal: Infinity, clauseproof: 2.4 }

export function paint(ctx: Ctx, id: ScreenId, t: number) {
  ctx.save()
  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H)
  painters[id](ctx, t)
  ctx.restore()
  const img = ctx.getImageData(0, 0, SCREEN_W, SCREEN_H)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 > 150 ? 255 : 0
    d[i] = d[i + 1] = d[i + 2] = v
    d[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}
