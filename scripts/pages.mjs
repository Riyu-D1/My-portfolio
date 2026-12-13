import fs from 'node:fs'
import path from 'node:path'

// Every built page, derived from dist so new projects are picked up automatically.
export function pages(dist = 'dist') {
  const work = fs.readdirSync(path.join(dist, 'work')).filter((f) => f.endsWith('.html')).map((f) => `/work/${f.replace(/\.html$/, '')}`)
  return ['/', '/work', ...work.sort(), '/thanks', '/this-page-does-not-exist']
}
export const slugOf = (p) => (p === '/' ? 'home' : p === '/this-page-does-not-exist' ? '404' : p.slice(1).replace(/\//g, '-'))
