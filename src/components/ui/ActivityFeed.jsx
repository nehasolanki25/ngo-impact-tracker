import { BookOpenCheck, Sparkles, UsersRound } from 'lucide-react'

const icons = {
  book: BookOpenCheck,
  sparkles: Sparkles,
  users: UsersRound,
}

function ActivityFeed({ activities }) {
  return (
    <div className="activity-feed">
      {activities.map((activity) => {
        const Icon = icons[activity.icon]
        return (
          <article className="activity-row" key={activity.title}>
            <span className={`activity-icon tone-${activity.tone}`} aria-hidden="true">
              <Icon size={17} />
            </span>
            <div className="activity-copy">
              <h3>{activity.title}</h3>
              <p>{activity.detail}</p>
            </div>
            <time className="activity-date">{activity.date}</time>
          </article>
        )
      })}
    </div>
  )
}

export default ActivityFeed
