import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const source = fs.readFileSync(path.join(root, 'src/data/projects.js'), 'utf8')
const repos = [...new Set([...source.matchAll(/repo: '([^']+)'/g)].map((m) => m[1]).filter((x) => !x.startsWith('http')))]
const outPath = path.join(root, 'src/data/projects.generated.json')
const token = process.env.GITHUB_TOKEN

let existing = { generatedAt: null, repos: {} }
try { existing = JSON.parse(fs.readFileSync(outPath, 'utf8')) } catch {}

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'riyansh-portfolio-build',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
}

const result = { generatedAt: new Date().toISOString(), repos: { ...existing.repos } }

for (const repo of repos) {
  const url = `https://api.github.com/repos/Riyu-D1/${repo}`
  try {
    const res = await fetch(url, { headers })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    const data = await res.json()
    result.repos[repo] = {
      name: data.name,
      url: data.html_url,
      description: data.description,
      language: data.language,
      stars: data.stargazers_count,
      forks: data.forks_count,
      updatedAt: data.updated_at,
      pushedAt: data.pushed_at,
      archived: data.archived,
      fork: data.fork,
    }
    console.log(`ok ${repo}`)
  } catch (error) {
    console.warn(`warn ${repo}: ${error.message}; using cached/manual data`)
  }
}

fs.writeFileSync(outPath, `${JSON.stringify(result, null, 2)}\n`)
console.log(`wrote ${path.relative(root, outPath)}`)
