import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { workIndexProjects, projectTags } from '../data/projects'
import './work.css'

export default function WorkPage() {
  const [tag, setTag] = useState('all')
  const filtered = useMemo(
    () => (tag === 'all' ? workIndexProjects : workIndexProjects.filter((p) => p.tags.includes(tag))),
    [tag]
  )

  return (
    <div className="work-page">
      <div className="work-shell">
        <div className="work-kicker">
          <span className="mono-label mono-label--bright">WORK INDEX</span>
          <span className="mono-label mono-label--dim">{String(workIndexProjects.length).padStart(2, '0')} RECORDS</span>
        </div>
        <h1 className="doto work-title">WORK</h1>
        <p className="work-intro">
          A curated public record of web, AI, hardware, and research work. Links are shown only where a public destination could be verified; pending entries stay pending rather than pretending to be live.
        </p>

        <div className="work-filters" role="group" aria-label="Filter projects">
          {['all', ...projectTags].map((t) => (
            <button key={t} type="button" className={`work-filter${tag === t ? ' is-on' : ''}`} aria-pressed={tag === t} onClick={() => setTag(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="work-grid">
          {filtered.map((p) => (
            <article className="work-card" key={p.slug}>
              <div>
                <div className="work-card-top">
                  <span className="work-index">{p.workIndex}</span>
                  <span className="mono-label mono-label--dim">{p.status}</span>
                </div>
                <h2>{p.title}</h2>
                <p>{p.tagline}</p>
                {p.image && <img className="work-shot" src={p.image} alt={`${p.title} project artifact`} loading={p.image.endsWith('.svg') ? 'eager' : 'lazy'} />}
                <div className="work-meta" aria-label="Project tags">
                  <span className="work-pill">{p.kind}</span>
                  {p.github?.language && <span className="work-pill">{p.github.language}</span>}
                  {p.github?.stars > 0 && <span className="work-pill">{p.github.stars} STARS</span>}
                </div>
              </div>
              <Link className="work-card-link pressable" to={`/work/${p.slug}`}>[ OPEN CASE ]</Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
