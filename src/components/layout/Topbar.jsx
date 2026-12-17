import { MapPin } from 'lucide-react'

function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-welcome">
        <span className="topbar-kicker">WELCOME BACK</span>
        <strong className="topbar-organisation">Udaan Education Foundation</strong>
        <span className="topbar-programme-name">
          Free education and reading programmes
        </span>
      </div>
      <div className="topbar-context">
        <div className="topbar-location">
          <span className="topbar-location-icon" aria-hidden="true">
            <MapPin size={16} />
          </span>
          <span className="topbar-location-copy">
            <span className="topbar-context-label">PROGRAMME LOCATION</span>
            <strong>Pune, Maharashtra</strong>
          </span>
        </div>
        <span className="sample-badge">
          <span className="sample-dot" aria-hidden="true" />
          Fictional sample data
        </span>
      </div>
    </header>
  )
}

export default Topbar
