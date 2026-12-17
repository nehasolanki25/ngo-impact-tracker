import { ArrowUpRight, Download, Lightbulb, MapPin, Sparkles } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ActivityFeed from '../components/ui/ActivityFeed.jsx'
import ChartCard from '../components/ui/ChartCard.jsx'
import SampleNotice from '../components/ui/SampleNotice.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { programmeProfile } from '../data/sampleData.js'
import { useProgramData } from '../hooks/useProgramData.js'
import { downloadCsv } from '../utils/csv.js'
import {
  getDashboardMetrics,
  getMonthlyAttendance,
  getReadingSummary,
  getSessionAttendanceCount,
  getSessionParticipantCount,
} from '../utils/metrics.js'

function formatMonth(month) {
  return new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' }).format(
    new Date(`${month}-01T12:00:00`),
  )
}

function Overview() {
  const { data } = useProgramData()
  const metrics = getDashboardMetrics(data)
  const monthlyAttendance = getMonthlyAttendance(data.sessions)
  const readingSummary = getReadingSummary(data.assessments)
  const recentActivities = [...data.sessions]
    .filter((session) => session.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)
    .map((session) => ({
      title: session.title,
      detail: `${session.type} · ${getSessionAttendanceCount(session)} of ${getSessionParticipantCount(session)} sample attendees`,
      date: new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(
        new Date(`${session.date}T12:00:00`),
      ),
      icon: session.type.toLowerCase().includes('reading') ? 'book' : 'users',
      tone: session.status === 'completed' ? 'forest' : 'cream',
    }))

  const stats = [
    {
      label: 'Total enrolled',
      value: metrics.totalStudents,
      unit: 'fictional sample students',
      note: 'Project target: 200 children',
      progress: Math.min((metrics.totalStudents / programmeProfile.target) * 100, 100),
      icon: 'users',
      tone: 'forest',
    },
    {
      label: 'Active students',
      value: metrics.activeStudents,
      unit: 'sample records',
      note: `${metrics.totalStudents - metrics.activeStudents} marked inactive`,
      progress: metrics.totalStudents
        ? (metrics.activeStudents / metrics.totalStudents) * 100
        : 0,
      icon: 'calendar',
      tone: 'sage',
    },
    {
      label: 'Sessions conducted',
      value: metrics.completedSessions,
      unit: 'fictional sample sessions',
      note: `${metrics.pendingSessions} sessions pending`,
      progress: metrics.sessions
        ? (metrics.completedSessions / metrics.sessions) * 100
        : 0,
      icon: 'book',
      tone: 'cream',
    },
    {
      label: 'Average attendance',
      value:
        metrics.averageAttendance === null
          ? '—'
          : `${metrics.averageAttendance.toFixed(1)}%`,
      unit: 'of recorded participants',
      note:
        metrics.averageAttendance === null
          ? 'No completed sessions recorded'
          : 'Calculated from completed sample sessions',
      progress: metrics.averageAttendance || 0,
      icon: 'sparkles',
      tone: 'mint',
    },
  ]

  const readingChartData =
    readingSummary.pairedCount > 0
      ? [
          { period: 'Initial average', score: readingSummary.averageInitial },
          { period: 'Latest average', score: readingSummary.averageLatest },
        ]
      : []

  function exportReport() {
    downloadCsv(
      'udaan-programme-summary.csv',
      ['Metric', 'Value', 'Data note'],
      [
        ['Total enrolled', metrics.totalStudents, 'Fictional sample data'],
        ['Active students', metrics.activeStudents, 'Fictional sample data'],
        ['Sessions conducted', metrics.completedSessions, 'Fictional sample data'],
        [
          'Average attendance',
          metrics.averageAttendance === null
            ? ''
            : `${metrics.averageAttendance.toFixed(1)}%`,
          'Fictional sample data; completed sessions only',
        ],
        ['Pending sessions', metrics.pendingSessions, 'Fictional sample data'],
      ],
    )
  }

  return (
    <section className="section-page overview-page">
      <SectionHeader
        eyebrow="PROGRAMME SNAPSHOT"
        title="Programme overview"
        description="A clear view of enrolment, session delivery, attendance and reading checks."
        action={
          <button className="button-secondary" onClick={exportReport} type="button">
            <Download size={15} aria-hidden="true" />
            Download report
          </button>
        }
      />

      <SampleNotice>
        All student, session, attendance and assessment records in this dashboard are fictional sample data.
      </SampleNotice>

      <section className="programme-card" aria-label="Programme information">
        <div className="programme-card-main">
          <div className="programme-symbol" aria-hidden="true">
            <Sparkles size={21} />
          </div>
          <div className="programme-title">
            <span className="programme-overline">FICTIONAL ORGANISATION</span>
            <h2>{programmeProfile.organisation}</h2>
            <p>{programmeProfile.programme}</p>
          </div>
        </div>
        <div className="programme-meta">
          <span><MapPin size={16} aria-hidden="true" />{programmeProfile.location}</span>
          <span className="programme-divider" aria-hidden="true" />
          <span>Target: {programmeProfile.target} children</span>
          <span className="programme-badge">Fictional sample</span>
        </div>
      </section>

      <div className="stats-grid">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </div>

      <div className="content-grid chart-grid">
        <ChartCard
          title="Monthly attendance"
          description="Attendees ÷ listed participants · completed sessions"
          className="chart-card-wide"
        >
          {monthlyAttendance.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyAttendance} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#284B3F" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#284B3F" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#EAE3D8" strokeDasharray="4 5" />
                <XAxis dataKey="month" tickFormatter={formatMonth} axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} dy={8} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} tickFormatter={(value) => `${value}%`} />
                <Tooltip
                  contentStyle={{ border: '1px solid #E8DFD3', borderRadius: 10, boxShadow: '0 8px 24px #28332e14' }}
                  labelFormatter={formatMonth}
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Sample attendance']}
                />
                <Area type="monotone" dataKey="attendance" stroke="#284B3F" strokeWidth={2.5} fill="url(#attendanceFill)" activeDot={{ r: 5, fill: '#284B3F', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="chart-empty-state">No completed sample sessions yet.</p>}
        </ChartCard>

        <ChartCard
          title="Reading progress"
          description={`Average initial vs latest score · ${readingSummary.pairedCount} paired records`}
        >
          {readingChartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readingChartData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#EAE3D8" strokeDasharray="4 5" />
                <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 9 }} dy={8} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ border: '1px solid #E8DFD3', borderRadius: 10, boxShadow: '0 8px 24px #28332e14' }}
                  formatter={(value) => [`${Number(value).toFixed(1)} / 100`, 'Paired sample average']}
                />
                <Bar dataKey="score" fill="#A8B9A5" radius={[6, 6, 0, 0]} barSize={42} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="chart-empty-state">No paired reading assessment records are available.</p>}
        </ChartCard>
      </div>

      <div className="content-grid lower-grid">
        <section className="surface-card activities-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">PROGRAMME DELIVERY</p>
              <h2>Recent activities</h2>
            </div>
            <span className="card-heading-icon" aria-hidden="true"><ArrowUpRight size={17} /></span>
          </div>
          {recentActivities.length ? (
            <ActivityFeed activities={recentActivities} />
          ) : <p className="empty-state">No activities are available yet.</p>}
        </section>

        <section className="insight-summary-card">
          <div className="insight-summary-top">
            <span className="insight-summary-icon" aria-hidden="true"><Lightbulb size={19} /></span>
            <span className="insight-tag">RULE-BASED SUMMARY</span>
          </div>
          <p className="eyebrow">A NOTE ON THIS DEMO</p>
          <h2>Patterns are prompts for review, not proof of impact.</h2>
          <p>
            Attendance and reading summaries are calculated from the same
            fictional records shown throughout the dashboard.
          </p>
          <SampleNotice>All figures shown are synthetic examples.</SampleNotice>
        </section>
      </div>
    </section>
  )
}

export default Overview
