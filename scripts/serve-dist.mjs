// Production-like static server for local audits: brotli, pretty URLs, real 404s, Netlify-style caching.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const root = path.resolve(process.argv[2] || 'dist')
const port = Number(process.argv[3] || 4322)
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json' }

const resolve = (url) => {
  const p = decodeURIComponent(url.split('?')[0])
  const candidates = p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html', p + '/index.html']
  for (const c of candidates) {
    const f = path.join(root, c)
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) return f
  }
  return null
}

http.createServer((req, res) => {
  let file = resolve(req.url)
  let status = 200
  if (!file) { file = path.join(root, '404.html'); status = 404 }
  const ext = path.extname(file)
  const headers = { 'Content-Type': types[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' }
  headers['Cache-Control'] = req.url.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate'
  let body = fs.readFileSync(file)
  if (/\.(html|css|js|svg|xml|txt|json)$/.test(ext) && /\bbr\b/.test(req.headers['accept-encoding'] || '')) {
    body = zlib.brotliCompressSync(body)
    headers['Content-Encoding'] = 'br'
  }
  res.writeHead(status, headers)
  res.end(body)
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`))
