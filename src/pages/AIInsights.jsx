import { AlertTriangle, Brain, Download, Lightbulb } from 'lucide-react'
import ChartCard from '../components/ui/ChartCard.jsx'
import SampleNotice from '../components/ui/SampleNotice.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { useProgramData } from '../hooks/useProgramData.js'
import { downloadCsv } from '../utils/csv.js'
import { createRuleBasedInsights } from '../utils/metrics.js'

function AIInsights() {
  const { data } = useProgramData()
  const insights = createRuleBasedInsights(data)

  function exportInsights() {
    downloadCsv(
      'udaan-rule-based-insights-fictional.csv',
      ['Insight', 'Observation', 'Assumption / limitation', 'Recommendation', 'Data label'],
      insights.map((insight) => [
        insight.title,
        insight.observation,
        insight.assumption,
        insight.recommendation,
        'Rule-based summary of fictional sample data; not AI generated',
      ]),
    )
  }

  return (
    <section className="section-page">
      <SectionHeader
        eyebrow="DATA-INFORMED REVIEW"
        title="AI Insights"
        description="Transparent rules highlight patterns to review and practical next steps."
        action={
          <button className="button-secondary" onClick={exportInsights} type="button">
            <Download size={15} aria-hidden="true" />
            Export insights
          </button>
        }
      />

      <div className="ai-intro-card">
        <span className="ai-intro-icon" aria-hidden="true"><Brain size={23} /></span>
        <div>
          <p className="eyebrow">TRANSPARENT RULE-BASED ANALYSIS</p>
          <h2>No AI service is connected. These observations are calculated from the sample records.</h2>
          <p>Thresholds are visible in the explanations, and each card separates observed data from possible interpretation.</p>
        </div>
      </div>
      <SampleNotice>
        All findings refer only to fictional sample data. They are not verified claims about real children or programme impact.
      </SampleNotice>

      <div className="insight-rule-summary">
        <span className="insight-rule-icon" aria-hidden="true"><Lightbulb size={18} /></span>
        <div>
          <strong>How to use this page</strong>
          <p>Verify the underlying records, consider context, and treat recommendations as prompts for human review—not decisions.</p>
        </div>
        <span className="rule-engine-label">RULE ENGINE · LOCAL</span>
      </div>

      <div className="insight-cards-grid">
        {insights.map((insight) => (
          <article className={`rule-insight-card insight-${insight.tone}`} key={insight.id}>
            <div className="rule-insight-heading">
              <span className={`rule-insight-icon insight-${insight.tone}`} aria-hidden="true">
                {insight.id === 'missing-data' ? <AlertTriangle size={18} /> : <Lightbulb size={18} />}
              </span>
              <span className="rule-insight-type">SAMPLE OBSERVATION</span>
            </div>
            <h2>{insight.title}</h2>
            <p className="rule-insight-observation">{insight.observation}</p>
            <div className="insight-explanation">
              <span>Assumption / limitation</span>
              <p>{insight.assumption}</p>
            </div>
            <div className="insight-recommendation">
              <span>Suggested next step</span>
              <p>{insight.recommendation}</p>
            </div>
          </article>
        ))}
      </div>

      <ChartCard className="rules-card" title="What this rule engine checks" description="Current thresholds and scope">
        <div className="rules-list">
          <div><span className="rules-number">01</span><p><strong>Attendance:</strong> flags active students below 60% attendance, based on at least 3 eligible completed sessions.</p></div>
          <div><span className="rules-number">02</span><p><strong>Participation gap:</strong> counts active students with no recorded attendance for completed sessions where they were listed.</p></div>
          <div><span className="rules-number">03</span><p><strong>Reading:</strong> compares initial and latest scores only when both values exist; missing values are excluded, never changed to zero.</p></div>
          <div><span className="rules-number">04</span><p><strong>Data completeness:</strong> identifies missing assessment records or incomplete score pairs for follow-up.</p></div>
        </div>
      </ChartCard>

      <div className="responsible-use-card">
        <span className="responsible-use-icon"><AlertTriangle size={18} /></span>
        <div>
          <strong>Responsible use reminder</strong>
          <p>Confirm data quality, protect privacy, and ask programme staff to interpret context before acting on any apparent pattern.</p>
        </div>
      </div>
    </section>
  )
}

export default AIInsights
