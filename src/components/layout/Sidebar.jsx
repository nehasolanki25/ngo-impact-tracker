import {
  BookOpen,
  BookOpenCheck,
  ChartNoAxesCombined,
  LayoutDashboard,
  Sparkles,
  UsersRound,
} from 'lucide-react'

const navigationItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Reach', icon: UsersRound },
  { label: 'Activities', icon: BookOpenCheck },
  { label: 'Outcomes', icon: ChartNoAxesCombined },
  { label: 'AI Insights', icon: Sparkles },
]

function Sidebar({ activeSection, onSectionChange }) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#overview"
        aria-label="Udaan dashboard home"
        onClick={(event) => {
          event.preventDefault()
          onSectionChange('Overview')
        }}
      >
        <span className="brand-mark" aria-hidden="true">
          <BookOpen size={22} strokeWidth={1.9} />
        </span>
        <span className="brand-copy">
          <strong>Udaan</strong>
          <span>Education Foundation</span>
        </span>
      </a>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="section-nav" aria-label="Dashboard sections">
        {navigationItems.map(({ label, icon: Icon }) => (
          <button
            aria-current={activeSection === label ? 'page' : undefined}
            className={`nav-item${activeSection === label ? ' is-active' : ''}`}
            key={label}
            onClick={() => onSectionChange(label)}
            type="button"
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footnote">
        <span className="sidebar-avatar" aria-hidden="true">U</span>
        <span className="sidebar-footnote-copy">
          <strong>Udaan team</strong>
          <span>Fictional workspace</span>
        </span>
      </div>
    </aside>
  )
}

export default Sidebar
