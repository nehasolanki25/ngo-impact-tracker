import { useMemo, useState } from 'react'
import { Download, Pencil, Plus, Trash2, X } from 'lucide-react'
import ActivityFeed from '../components/ui/ActivityFeed.jsx'
import SampleNotice from '../components/ui/SampleNotice.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { SAMPLE_AS_OF, createSessionFromForm } from '../data/sampleData.js'
import { useProgramData } from '../hooks/useProgramData.js'
import { downloadCsv } from '../utils/csv.js'
import { getSessionAttendanceCount, getSessionParticipantCount } from '../utils/metrics.js'

const blankForm = {
  title: '',
  type: 'Reading circle',
  date: SAMPLE_AS_OF,
  status: 'completed',
  participantCount: '24',
  attendeeCount: '20',
}

function formatMonth(month) {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(
    new Date(`${month}-01T12:00:00`),
  )
}

function Activities() {
  const { data, setData } = useProgramData()
  const [monthFilter, setMonthFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formError, setFormError] = useState('')

  const months = useMemo(
    () => [...new Set(data.sessions.map((session) => session.date.slice(0, 7)))].sort().reverse(),
    [data.sessions],
  )
  const filteredSessions = useMemo(
    () =>
      [...data.sessions]
        .filter((session) => monthFilter === 'all' || session.date.startsWith(monthFilter))
        .filter((session) => statusFilter === 'all' || session.status === statusFilter)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.sessions, monthFilter, statusFilter],
  )
  const completedCount = data.sessions.filter((session) => session.status === 'completed').length
  const pendingCount = data.sessions.filter((session) => session.status === 'pending').length

  function startNewSession() {
    setEditingId(null)
    setForm(blankForm)
    setFormError('')
    setIsFormOpen(true)
  }

  function startEdit(session) {
    setEditingId(session.id)
    setForm({
      title: session.title,
      type: session.type,
      date: session.date,
      status: session.status,
      participantCount: String(getSessionParticipantCount(session)),
      attendeeCount: String(getSessionAttendanceCount(session)),
    })
    setFormError('')
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingId(null)
    setFormError('')
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function saveSession(event) {
    event.preventDefault()
    const participants = Number(form.participantCount)
    const attendees = Number(form.attendeeCount)
    const activeCount = data.students.filter((student) => student.status === 'active').length

    if (!form.title.trim() || !form.date || !form.type) {
      setFormError('Add a session name, type and date before saving.')
      return
    }
    if (!Number.isInteger(participants) || participants < 1 || participants > activeCount) {
      setFormError(`Participants must be between 1 and ${activeCount} active sample students.`)
      return
    }
    if (
      form.status === 'completed' &&
      (!Number.isInteger(attendees) || attendees < 0 || attendees > participants)
    ) {
      setFormError('Attendees must be a whole number between 0 and the participant count.')
      return
    }

    const nextSessionNumber =
      data.sessions.reduce((highest, session) => {
        const number = Number(session.id.replace(/\D/g, '')) || 0
        return Math.max(highest, number)
      }, 0) + 1
    const sessionId =
      editingId || `SES-${String(nextSessionNumber).padStart(3, '0')}`
    const session = createSessionFromForm(
      {
        ...form,
        id: sessionId,
        participantCount: participants,
        attendeeCount: attendees,
      },
      data.students,
    )

    setData((current) => ({
      ...current,
      sessions: editingId
        ? current.sessions.map((item) => (item.id === editingId ? session : item))
        : [session, ...current.sessions],
    }))
    closeForm()
  }

  function deleteSession(session) {
    const confirmed = window.confirm(`Delete "${session.title}" from this local sample dashboard?`)
    if (!confirmed) return
    setData((current) => ({
      ...current,
      sessions: current.sessions.filter((item) => item.id !== session.id),
    }))
  }

  function exportSessions() {
    downloadCsv(
      'udaan-programme-sessions-fictional.csv',
      ['Session ID', 'Session name', 'Type', 'Date', 'Participants', 'Attendees', 'Status', 'Data label'],
      filteredSessions.map((session) => [
        session.id,
        session.title,
        session.type,
        session.date,
        getSessionParticipantCount(session),
        getSessionAttendanceCount(session),
        session.status,
        'Fictional sample data',
      ]),
    )
  }

  const recentActivities = filteredSessions.slice(0, 3).map((session) => ({
    title: session.title,
    detail: `${session.type} · ${getSessionAttendanceCount(session)} of ${getSessionParticipantCount(session)} sample attendees`,
    date: session.date,
    icon: session.type.toLowerCase().includes('reading') ? 'book' : 'users',
    tone: session.status === 'completed' ? 'forest' : 'cream',
  }))

  return (
    <section className="section-page">
      <SectionHeader
        eyebrow="DELIVERY & ENGAGEMENT"
        title="Activities"
        description="Plan and maintain the fictional programme session log."
        action={
          <div className="heading-actions">
            <button className="button-secondary" onClick={exportSessions} type="button">
              <Download size={15} aria-hidden="true" />
              Export CSV
            </button>
            <button className="button-primary" onClick={startNewSession} type="button">
              <Plus size={16} aria-hidden="true" />
              Add session
            </button>
          </div>
        }
      />
      <SampleNotice>
        Session dates, names and attendance are fictional examples. Edits are saved only in this browser.
      </SampleNotice>

      <div className="stats-grid stats-grid-three">
        <StatCard label="Total sessions" value={data.sessions.length} unit="fictional sample sessions" note="All statuses" progress={100} icon="book" tone="forest" />
        <StatCard label="Completed" value={completedCount} unit="sample sessions conducted" note="Used in attendance calculations" progress={data.sessions.length ? (completedCount / data.sessions.length) * 100 : 0} icon="calendar" tone="sage" />
        <StatCard label="Pending" value={pendingCount} unit="sample sessions" note="Not included in attendance rate" progress={data.sessions.length ? (pendingCount / data.sessions.length) * 100 : 0} icon="sparkles" tone="cream" />
      </div>

      {isFormOpen ? (
        <section className="surface-card session-form-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">{editingId ? 'UPDATE SAMPLE RECORD' : 'NEW SAMPLE RECORD'}</p>
              <h2>{editingId ? 'Edit session' : 'Add programme session'}</h2>
            </div>
            <button aria-label="Close session form" className="icon-button" onClick={closeForm} type="button">
              <X size={17} />
            </button>
          </div>
          <form className="session-form" onSubmit={saveSession}>
            <label>
              Session name
              <input maxLength={90} onChange={(event) => updateForm('title', event.target.value)} required value={form.title} />
            </label>
            <label>
              Session type
              <select onChange={(event) => updateForm('type', event.target.value)} value={form.type}>
                <option>Reading circle</option>
                <option>Foundational learning</option>
                <option>Storytelling</option>
                <option>Creative practice</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Session date
              <input onChange={(event) => updateForm('date', event.target.value)} required type="date" value={form.date} />
            </label>
            <label>
              Status
              <select
                onChange={(event) => {
                  updateForm('status', event.target.value)
                  if (event.target.value === 'pending') updateForm('attendeeCount', '0')
                }}
                value={form.status}
              >
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </label>
            <label>
              Participants
              <input min="1" max={data.students.filter((student) => student.status === 'active').length} onChange={(event) => updateForm('participantCount', event.target.value)} required type="number" value={form.participantCount} />
            </label>
            <label>
              Attendees
              <input disabled={form.status === 'pending'} min="0" max={form.participantCount} onChange={(event) => updateForm('attendeeCount', event.target.value)} required type="number" value={form.status === 'pending' ? '0' : form.attendeeCount} />
            </label>
            {formError ? <p className="form-error" role="alert">{formError}</p> : null}
            <div className="form-actions">
              <button className="button-secondary" onClick={closeForm} type="button">Cancel</button>
              <button className="button-primary" type="submit">{editingId ? 'Save changes' : 'Create session'}</button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="surface-card data-table-card">
        <div className="card-heading">
          <div><p className="eyebrow">SESSION REGISTER</p><h2>Programme sessions</h2></div>
          <span className="table-count">{filteredSessions.length} shown</span>
        </div>
        <div className="filter-toolbar">
          <label className="filter-select-label">
            <span>Month</span>
            <select onChange={(event) => setMonthFilter(event.target.value)} value={monthFilter}>
              <option value="all">All months</option>
              {months.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
            </select>
          </label>
          <label className="filter-select-label">
            <span>Status</span>
            <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option value="all">All statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Session</th>
                <th scope="col">Date</th>
                <th scope="col">Type</th>
                <th scope="col">Participants</th>
                <th scope="col">Attendees</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id}>
                  <td><span className="table-person">{session.title}</span><span className="table-secondary">{session.id}</span></td>
                  <td>{session.date}</td>
                  <td>{session.type}</td>
                  <td>{getSessionParticipantCount(session)}</td>
                  <td>{session.status === 'completed' ? getSessionAttendanceCount(session) : '—'}</td>
                  <td><span className={`status-pill status-${session.status}`}>{session.status}</span></td>
                  <td>
                    <div className="table-actions">
                      <button aria-label={`Edit ${session.title}`} className="icon-button" onClick={() => startEdit(session)} type="button"><Pencil size={15} /></button>
                      <button aria-label={`Delete ${session.title}`} className="icon-button icon-button-danger" onClick={() => deleteSession(session)} type="button"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredSessions.length === 0 ? (
            <p className="table-empty-state">No sessions match these filters. Add a session or change the month and status.</p>
          ) : null}
        </div>
      </section>

      <section className="surface-card">
        <div className="card-heading"><div><p className="eyebrow">FILTERED SAMPLE LOG</p><h2>Recent sessions</h2></div></div>
        {recentActivities.length ? <ActivityFeed activities={recentActivities} /> : <p className="empty-state">No sessions available for this filter.</p>}
      </section>
    </section>
  )
}

export default Activities
