import { useMemo, useState } from 'react'
import { Download, Search, UsersRound } from 'lucide-react'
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
import { getNewEnrollmentCount } from '../utils/metrics.js'

function Reach() {
  const { data } = useProgramData()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')

  const locations = useMemo(
    () => [...new Set(data.students.map((student) => student.location))].sort(),
    [data.students],
  )
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.students.filter((student) => {
      const matchesSearch =
        !query ||
        [student.name, student.id, student.location].some((value) =>
          value.toLowerCase().includes(query),
        )
      const matchesStatus = statusFilter === 'all' || student.status === statusFilter
      const matchesLocation =
        locationFilter === 'all' || student.location === locationFilter
      return matchesSearch && matchesStatus && matchesLocation
    })
  }, [data.students, locationFilter, search, statusFilter])

  const activeCount = data.students.filter((student) => student.status === 'active').length
  const newEnrollmentCount = getNewEnrollmentCount(data.students)
  const locationSummary = locations.map((location) => ({
    location: location.replace('Pune · ', ''),
    students: data.students.filter((student) => student.location === location).length,
  }))

  function exportStudents() {
    downloadCsv(
      'udaan-student-roster-fictional.csv',
      ['Student ID', 'Student name', 'Age', 'Location', 'Enrollment date', 'Status', 'Data label'],
      filteredStudents.map((student) => [
        student.id,
        student.name,
        student.age,
        student.location,
        student.enrollmentDate,
        student.status,
        'Fictional sample data',
      ]),
    )
  }

  return (
    <section className="section-page">
      <SectionHeader
        eyebrow="PARTICIPANT COVERAGE"
        title="Reach"
        description="Review fictional enrolment records, current status and programme locations."
        action={
          <button className="button-secondary" onClick={exportStudents} type="button">
            <Download size={15} aria-hidden="true" />
            Export filtered CSV
          </button>
        }
      />
      <SampleNotice>
        This roster contains 200 fictional sample records. No real student information is used.
      </SampleNotice>

      <div className="stats-grid stats-grid-three">
        <StatCard
          label="Total enrolled"
          value={data.students.length}
          unit="fictional student records"
          note="Project target: 200 children"
          progress={Math.min((data.students.length / 200) * 100, 100)}
          icon="users"
          tone="forest"
        />
        <StatCard
          label="Active students"
          value={activeCount}
          unit="sample records"
          note="Marked active in the sample roster"
          progress={data.students.length ? (activeCount / data.students.length) * 100 : 0}
          icon="calendar"
          tone="sage"
        />
        <StatCard
          label="New enrollments"
          value={newEnrollmentCount}
          unit="in the sample's last 30 days"
          note="Sample reference date: 17 Dec 2026"
          progress={data.students.length ? (newEnrollmentCount / data.students.length) * 100 : 0}
          icon="book"
          tone="cream"
        />
      </div>

      <div className="content-grid section-two-column">
        <ChartCard title="Sample records by location" description="Distribution across fictional Pune zones">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={locationSummary} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#EAE3D8" strokeDasharray="4 5" />
              <XAxis dataKey="location" axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#777A72', fontSize: 10 }} />
              <Tooltip contentStyle={{ border: '1px solid #E8DFD3', borderRadius: 10 }} formatter={(value) => [`${value} fictional records`, 'Students']} />
              <Bar dataKey="students" fill="#284B3F" radius={[6, 6, 0, 0]} barSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <section className="surface-card reach-context-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">ROSTER OVERVIEW</p>
              <h2>Participant records</h2>
            </div>
            <span className="card-heading-icon" aria-hidden="true"><UsersRound size={17} /></span>
          </div>
          <p className="reach-summary-copy">
            Searchable sample roster of students included in the fictional
            programme scope. Locations are broad demo zones, not addresses.
          </p>
          <div className="reach-summary-line"><span>Fictional organisation</span><strong>Udaan Education Foundation</strong></div>
          <div className="reach-summary-line"><span>Programme location</span><strong>Pune, Maharashtra</strong></div>
          <div className="reach-summary-line"><span>Sample record total</span><strong>{data.students.length} students</strong></div>
        </section>
      </div>

      <section className="surface-card data-table-card">
        <div className="card-heading">
          <div><p className="eyebrow">STUDENT DIRECTORY</p><h2>Student records</h2></div>
          <span className="table-count">{filteredStudents.length} shown</span>
        </div>
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search students</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, ID or location"
              type="search"
              value={search}
            />
          </label>
          <label className="filter-select-label">
            <span>Status</span>
            <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <label className="filter-select-label">
            <span>Location</span>
            <select onChange={(event) => setLocationFilter(event.target.value)} value={locationFilter}>
              <option value="all">All locations</option>
              {locations.map((location) => <option key={location} value={location}>{location}</option>)}
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Age</th>
                <th scope="col">Location</th>
                <th scope="col">Enrolled</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td><span className="table-person">{student.name}</span><span className="table-secondary">{student.id}</span></td>
                  <td>{student.age}</td>
                  <td>{student.location}</td>
                  <td>{student.enrollmentDate}</td>
                  <td><span className={`status-pill status-${student.status}`}>{student.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredStudents.length === 0 ? (
            <p className="table-empty-state">No students match these search and filter settings.</p>
          ) : null}
        </div>
      </section>
    </section>
  )
}

export default Reach
