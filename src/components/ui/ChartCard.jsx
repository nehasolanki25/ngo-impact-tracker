function ChartCard({ title, description, children, className = '' }) {
  return (
    <section className={`chart-card ${className}`}>
      <div className="chart-card-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <span className="chart-sample-label">SAMPLE</span>
      </div>
      <div className="chart-area">{children}</div>
    </section>
  )
}

export default ChartCard
