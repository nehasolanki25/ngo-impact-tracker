import { BookOpenCheck, CalendarDays, Sparkles, UsersRound } from 'lucide-react'

const icons = {
  book: BookOpenCheck,
  calendar: CalendarDays,
  sparkles: Sparkles,
  users: UsersRound,
}

function StatCard({ label, value, unit, note, progress, icon, tone }) {
  const Icon = icons[icon]

  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className={`stat-icon tone-${tone}`} aria-hidden="true">
          <Icon size={19} strokeWidth={1.9} />
        </span>
        <span className="stat-sample-label">FICTIONAL</span>
      </div>
      <p className="stat-label">{label}</p>
      <div className="stat-value-line">
        <strong className="stat-value">{value}</strong>
        <span className="stat-unit">{unit}</span>
      </div>
      <div
        className="stat-progress"
        role="img"
        aria-label={`${label} illustrative visual indicator`}
      >
        <span className={`stat-progress-fill tone-${tone}`} style={{ width: `${progress}%` }} />
      </div>
      <p className="stat-note">{note}</p>
    </article>
  )
}

export default StatCard
