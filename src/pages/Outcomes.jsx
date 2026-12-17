import { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartCard from '../components/ui/ChartCard.jsx'
import SampleNotice from '../components/ui/SampleNotice.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { useProgramData } from '../hooks/useProgramData.js'
import { downloadCsv } from '../utils/csv.js'
import { getReadingSummary } from '../utils/metrics.js'

function Outcomes() {
  const { data } = useProgramData()
  const [search, setSearch] = useState('')
  const [assessmentFilter, setAssessmentFilter] = useState('all')
  const assessmentByStudent = useMemo(
    () => new Map(data.assessments.map((assessment) => [assessment.studentId, assessment])),
    [data.assessments],
  )
  const readingSummary = getReadingSummary(data.assessments)

  const records = useMemo(
    () =>
      data.students
        .map((student) => {
          const assessment = assessmentByStudent.get(student.id)
          const hasInitial = assessment && Number.isFinite(assessment.initialScore)
          const hasLatest = assessment && Number.isFinite(assessment.latestScore)
          const status = !assessment ? 'missing' : hasInitial && hasLatest ? 'complete' : 'partial'
          return {
            ...student,
            assessment,
            hasInitial,
            hasLatest,
            status,
            change:
              hasInitial && hasLatest
                ? assessment.latestScore - assessment.initialScore
                : null,
          }
        })
        .filter((record) => {
          const query = search.trim().toLowerCase()
          const matchesSearch =
            !query ||
            record.name.toLowerCase().includes(query) ||
            record.id.toLowerCase().includes(query)
          const matchesStatus = assessmentFilter === 'all' || record.status === assessmentFilter
          return matchesSearch && matchesStatus
        }),
    [assessmentByStudent, assessmentFilter, data.students, search],
  )

  const missingCount = data.students.filter((student) => {
    const assessment = assessmentByStudent.get(student.id)
    return (
      !assessment ||
      !Number.isFinite(assessment.initialScore) ||
      !Number.isFinite(assessment.latestScore)
    )
  }).length
  const readingChartData =
    readingSummary.pairedCount > 0
      ? [
          { period: 'Initial score', score: readingSummary.averageInitial },
          { period: 'Latest score', score: readingSummary.averageLatest },
        ]
      : []

  function exportAssessments() {
    downloadCsv(
      'udaan-reading-assessments-fictional.csv',
      ['Student ID', 'Student name', 'Initial score', 'Initial date', 'Latest score', 'Latest date', 'Change', 'Assessment status', 'Data label'],
      records.map((record) => [
        record.id,
        record.name,
        record.hasInitial ? record.assessment.initialScore : '',
        record.hasInitial ? record.assessment.initialDate : '',
        record.hasLatest ? record.assessment.latestScore : '',
        record.hasLatest ? record.assessment.latestDate : '',
        record.change === null ? '' : record.change,
        record.status,
        'Fictional sample data; blank scores are missing, not zero',
      ]),
    )
  }

  return (
    <section className="section-page">
      <SectionHeader
        eyebrow="LEARNING & PROGRESS"
        title="Outcomes"
        description="Review fictional initial and latest reading assessment records without obscuring gaps."
        action={
          <button className="button-secondary" onClick={exportAssessments} type="button">
            <Download size={15} aria-hidden="true" />
            Export assessments
          </button>
        }
      />
      <SampleNotice>
        Scores are synthetic examples only. Missing assessments and scores remain blank and are never treated as zero.
      </SampleNotice>

      <div className="stats-grid stats-grid-three">
        <StatCard label="Paired assessments" value={readingSummary.pairedCount} unit="initial + latest scores" note="Only records with both scores" progress={data.students.length ? (readingSummary.pairedCount / data.students.length) * 100 : 0} icon="book" tone="forest" />
        <StatCard label="Incomplete / missing" value={missingCount} unit="student records" note="One or more scores unavailable" progress={data.students.length ? (missingCount / data.students.length) * 100 : 0} icon="calendar" tone="cream" />
        <StatCard
          label="Average score change"
          value={readingSummary.averageChange === null ? '—' : `${readingSummary.averageChange > 0 ? '+' : ''}${readingSummary.averageChange.toFixed(1)}`}
          unit="points among paired records"
          note="Descriptive comparison only"
          progress={readingSummary.averageChange === null ? 0 : Math.min(Math.abs(readingSummary.averageChange) * 4, 100)}
          icon="sparkles"
          tone="sage"
        />
      </div>

      <div className="content-grid section-two-column outcomes-grid">
        <ChartCard title="Reading score comparison" description={`Initial vs latest average · ${readingSummary.pairedCount} complete pairs`}>
          {readingChartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readingChartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#EAE3D8" strokeDasharray="4 5" />
                <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} dy={8} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} />
                <Tooltip contentStyle={{ border: '1px solid #E8DFD3', borderRadius: 10 }} formatter={(value) => [`${Number(value).toFixed(1)} / 100`, 'Paired sample average']} />
                <Bar dataKey="score" fill="#A8B9A5" radius={[6, 6, 0, 0]} barSize={42} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="chart-empty-state">There are no complete assessment pairs to compare.</p>}
        </ChartCard>

        <section className="surface-card indicator-card">
          <div className="card-heading">
            <div><p className="eyebrow">DATA COMPLETENESS</p><h2>Assessment coverage</h2></div>
            <span className="card-heading-icon">?</span>
          </div>
          <div className="assessment-coverage-number">
            <strong>{data.students.length - missingCount}</strong>
            <span>of {data.students.length} fictional student records have both scores</span>
          </div>
          <div className="coverage-track" role="img" aria-label={`${data.students.length - missingCount} complete paired assessments out of ${data.students.length}`}>
            <span style={{ width: `${data.students.length ? ((data.students.length - missingCount) / data.students.length) * 100 : 0}%` }} />
          </div>
          <p className="context-note">
            A blank score means the value is unknown. This dashboard does not infer a score or improvement for missing records.
          </p>
        </section>
      </div>

      <section className="surface-card data-table-card">
        <div className="card-heading">
          <div><p className="eyebrow">STUDENT READING RECORDS</p><h2>Assessment register</h2></div>
          <span className="table-count">{records.length} shown</span>
        </div>
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search assessments</span>
            <input onChange={(event) => setSearch(event.target.value)} placeholder="Search student name or ID" type="search" value={search} />
          </label>
          <label className="filter-select-label">
            <span>Assessment status</span>
            <select onChange={(event) => setAssessmentFilter(event.target.value)} value={assessmentFilter}>
              <option value="all">All records</option>
              <option value="complete">Complete pairs</option>
              <option value="partial">Partial data</option>
              <option value="missing">No assessment record</option>
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Initial score</th>
                <th scope="col">Latest score</th>
                <th scope="col">Change</th>
                <th scope="col">Assessment status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td><span className="table-person">{record.name}</span><span className="table-secondary">{record.id}</span></td>
                  <td>{record.hasInitial ? `${record.assessment.initialScore} / 100` : <span className="missing-value">Missing</span>}</td>
                  <td>{record.hasLatest ? `${record.assessment.latestScore} / 100` : <span className="missing-value">Missing</span>}</td>
                  <td>{record.change === null ? <span className="missing-value">Not calculated</span> : `${record.change > 0 ? '+' : ''}${record.change}`}</td>
                  <td><span className={`status-pill status-${record.status}`}>{record.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {records.length === 0 ? <p className="table-empty-state">No assessment records match this search or filter.</p> : null}
        </div>
      </section>
    </section>
  )
}

export default Outcomes
