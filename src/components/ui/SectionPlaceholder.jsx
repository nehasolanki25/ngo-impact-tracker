import { ArrowUpRight } from 'lucide-react'

function SectionPlaceholder({ eyebrow, title, description, plannedContent }) {
  return (
    <section className="section-page" aria-labelledby="section-title">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 id="section-title">{title}</h1>
          <p className="page-description">{description}</p>
        </div>
      </div>

      <div className="placeholder-card">
        <div className="placeholder-heading">
          <div>
            <p className="eyebrow">SECTION STARTER</p>
            <h2>Ready to build</h2>
          </div>
          <span className="placeholder-icon" aria-hidden="true">
            <ArrowUpRight size={20} />
          </span>
        </div>
        <p className="placeholder-description">
          This section is a structural placeholder. Any future figures,
          examples, or visualisations will be identified as fictional sample
          data.
        </p>
        <ul className="planned-content">
          {plannedContent.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default SectionPlaceholder
