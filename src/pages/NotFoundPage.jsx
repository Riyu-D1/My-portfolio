import { Link } from 'react-router-dom'
import './work.css'

export default function NotFoundPage() {
  return (
    <div className="notfound-page">
      <div className="notfound-shell">
        <span className="mono-label mono-label--dim">ERROR / ROUTE NOT FOUND</span>
        <h1 className="doto">404</h1>
        <p>The requested module is not installed on UNIT_01.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="unit-link" to="/">[ HOME ]</Link>
          <Link className="unit-link" to="/work">[ WORK INDEX ]</Link>
        </div>
      </div>
    </div>
  )
}
