import { Link, useParams } from 'react-router-dom'
import { projectBySlug } from '../data/projects'
import './work.css'

function LinkOut({ href, children, accent }) {
  if (!href) return null
  return <a className={`unit-link pressable${accent ? ' unit-link--accent' : ''}`} href={href} target="_blank" rel="noreferrer">{children}</a>
}

export default function ProjectPage() {
  const { slug } = useParams()
  const p = projectBySlug(slug)

  if (!p) {
    return (
      <div className="project-page"><div className="project-shell">
        <span className="mono-label mono-label--dim">MODULE NOT FOUND</span>
        <h1 className="doto project-title">NULL</h1>
        <Link className="unit-link" to="/work">[ BACK TO INDEX ]</Link>
      </div></div>
    )
  }

  const updated = p.github?.pushedAt ? new Date(p.github.pushedAt).toISOString().slice(0, 10) : null
  const gallery = p.gallery?.length ? p.gallery : p.image ? [{
    src: p.image,
    alt: `${p.title} project artifact`,
    kind: 'PROJECT ARTIFACT',
    caption: 'PRIMARY PROJECT ARTIFACT',
  }] : []
  const process = p.process || []

  return (
    <div className="project-page">
      <div className="project-shell">
        <div className="project-kicker">
          <Link to="/work" className="mono-label mono-label--bright pressable">← WORK INDEX</Link>
          <span className="mono-label mono-label--dim">{p.workIndex || p.index} / {p.status}</span>
        </div>
        <h1 className="doto project-title">{p.title}</h1>
        <p className="project-lede">{p.description}</p>
        <div className="project-actions">
          <LinkOut href={p.links.live} accent>[ LIVE ]</LinkOut>
          <LinkOut href={p.links.repo}>[ REPO ]</LinkOut>
          <LinkOut href={p.links.alt}>[ RELATED REPO ]</LinkOut>
          {!p.links.live && !p.links.repo && <span className="unit-link unit-link--disabled">[ PUBLIC LINK PENDING ]</span>}
        </div>

        <section className="case-section case-problem" aria-labelledby="problem-statement">
          <div className="case-index">01</div>
          <div className="case-copy">
            <span className="mono-label mono-label--dim">CASE FILE</span>
            <h2 id="problem-statement">PROBLEM STATEMENT</h2>
            <p>{p.problem || p.description}</p>
          </div>
        </section>

        {process.length > 0 && (
          <section className="case-section" aria-labelledby="project-process">
            <div className="case-section-head">
              <span className="case-index">02</span>
              <div>
                <span className="mono-label mono-label--dim">METHOD</span>
                <h2 id="project-process">PROCESS</h2>
              </div>
            </div>
            <div className="process-list">
              {process.map((item) => (
                <article className="process-row" key={item.phase}>
                  <span className="process-phase">{item.phase}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="case-section" aria-labelledby="project-renders">
            <div className="case-section-head">
              <span className="case-index">03</span>
              <div>
                <span className="mono-label mono-label--dim">VISUAL EVIDENCE</span>
                <h2 id="project-renders">RENDERS / ARTIFACTS</h2>
              </div>
            </div>
            <div className={`render-grid${gallery.length === 3 ? ' render-grid--three' : ''}${gallery.length === 4 ? ' render-grid--four' : ''}`}>
              {gallery.map((item, i) => (
                <figure className={`render-card${i === 0 ? ' render-card--feature' : ''}`} key={item.src}>
                  <div className="render-frame">
                    <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                  </div>
                  <figcaption>
                    <span>{item.kind}</span>
                    <strong>{item.caption}</strong>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <div className="project-grid">
          <div>
            <section className="project-panel">
              <h2>VERIFIED NOTES</h2>
              <ul className="project-facts">
                {p.facts.map((fact) => <li key={fact}>· {fact}</li>)}
              </ul>
            </section>
            <section className="project-panel">
              <h2>POSITIONING</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{p.tagline} This entry intentionally avoids invented metrics, dates, client claims, awards, or outcomes. Where public material is thin, the page says so directly.</p>
            </section>
          </div>
          <aside>
            <section className="project-panel">
              <h2>SPEC</h2>
              <div className="spec-row"><span className="k">KIND</span><span className="v">{p.kind}</span></div>
              <div className="spec-row"><span className="k">STATUS</span><span className="v accent">{p.status}</span></div>
              {p.github?.language && <div className="spec-row"><span className="k">PRIMARY LANG</span><span className="v">{p.github.language}</span></div>}
              {updated && <div className="spec-row"><span className="k">LAST PUSH</span><span className="v">{updated}</span></div>}
              {p.github?.stars > 0 && <div className="spec-row"><span className="k">STARS</span><span className="v">{p.github.stars}</span></div>}
            </section>
            <section className="project-panel">
              <h2>STACK TAGS</h2>
              <div className="project-stack">{p.stack.map((x) => <span key={x}>{x}</span>)}</div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
