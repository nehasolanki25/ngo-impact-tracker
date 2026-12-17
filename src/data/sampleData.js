export const SAMPLE_AS_OF = '2026-12-17'

const locations = [
  'Pune · Central',
  'Pune · East',
  'Pune · South',
  'Pune · West',
]

const sessionTypes = [
  'Reading circle',
  'Foundational learning',
  'Storytelling',
  'Creative practice',
]

function pad2(value) {
  return String(value).padStart(2, '0')
}

function pad3(value) {
  return String(value).padStart(3, '0')
}

function dateDaysBefore(days) {
  const date = new Date(`${SAMPLE_AS_OF}T12:00:00`)
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

function circularIds(students, start, count) {
  if (students.length === 0 || count <= 0) return []
  return Array.from({ length: Math.min(count, students.length) }, (_, index) => {
    return students[(start + index) % students.length].id
  })
}

function buildSampleStudents() {
  return Array.from({ length: 200 }, (_, index) => {
    const number = index + 1
    const daysAgo = number <= 15 ? (number * 2) % 28 : 45 + ((number * 29) % 620)
    return {
      id: `STU-${pad3(number)}`,
      name: `Sample Student ${pad3(number)}`,
      age: 6 + ((number * 7) % 11),
      location: locations[index % locations.length],
      enrollmentDate: dateDaysBefore(daysAgo),
      status: number <= 182 ? 'active' : 'inactive',
    }
  })
}

function buildSampleSessions(students) {
  const sessions = []
  let number = 1

  const addSession = (month, day, status) => {
    const sessionIndex = number - 1
    const participantCount = 34 + ((sessionIndex * 11) % 38)
    const participantIds = circularIds(students, sessionIndex * 17, participantCount)
    const attendedStudentIds =
      status === 'completed'
        ? participantIds.filter((studentId) => {
            const studentNumber = Number(studentId.slice(-3))
            if (studentNumber % 31 === 0) return false
            const attendanceThreshold = studentNumber % 17 === 0 ? 3 : 8
            return (studentNumber * 7 + sessionIndex * 13) % 10 < attendanceThreshold
          })
        : []

    sessions.push({
      id: `SES-${pad3(number)}`,
      title: `${sessionTypes[sessionIndex % sessionTypes.length]} · Sample ${pad3(number)}`,
      type: sessionTypes[sessionIndex % sessionTypes.length],
      date: `2026-${pad2(month)}-${pad2(day)}`,
      status,
      participantIds,
      attendedStudentIds,
    })
    number += 1
  }

  for (let month = 1; month <= 11; month += 1) {
    addSession(month, 6, 'completed')
    addSession(month, 20, 'completed')
  }

  addSession(12, 4, 'completed')
  addSession(12, 11, 'completed')
  addSession(12, 22, 'pending')
  addSession(12, 28, 'pending')

  return sessions
}

function buildSampleAssessments(students) {
  return students.flatMap((student, index) => {
    const number = index + 1
    if (number % 8 === 0) return []

    const initialScore = 18 + ((number * 17) % 70)
    const sampleChange = ((number * 7) % 23) - 5
    const latestScore =
      number % 13 === 0
        ? null
        : Math.max(0, Math.min(100, initialScore + sampleChange))

    return [
      {
        studentId: student.id,
        initialScore: number % 19 === 0 ? null : initialScore,
        latestScore,
        initialDate: '2026-02-02',
        latestDate: latestScore === null ? null : '2026-12-05',
      },
    ]
  })
}

export function createSampleProgramData() {
  const students = buildSampleStudents()
  return {
    students,
    sessions: buildSampleSessions(students),
    assessments: buildSampleAssessments(students),
  }
}

export const programmeProfile = {
  organisation: 'Udaan Education Foundation',
  programme: 'Free Education and Reading Programme',
  location: 'Pune, Maharashtra',
  target: 200,
}

export function createSessionFromForm({
  id,
  title,
  type,
  date,
  status,
  participantCount,
  attendeeCount,
}, students) {
  const parsedId = Number(String(id || '').replace(/\D/g, '')) || students.length + 1
  const activeStudents = students.filter((student) => student.status === 'active')
  const participantIds = circularIds(activeStudents, parsedId * 7, participantCount)
  const attendedCount = status === 'completed' ? Math.min(attendeeCount, participantIds.length) : 0

  return {
    id: id || `SES-${pad3(parsedId)}`,
    title: title.trim(),
    type,
    date,
    status,
    participantIds,
    attendedStudentIds: participantIds.slice(0, attendedCount),
  }
}
