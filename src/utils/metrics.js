import { SAMPLE_AS_OF } from '../data/sampleData.js'

export function getSessionParticipantCount(session) {
  return session.participantIds.length
}

export function getSessionAttendanceCount(session) {
  return session.attendedStudentIds.length
}

export function getSessionAttendanceRate(session) {
  const participants = getSessionParticipantCount(session)
  if (session.status !== 'completed' || participants === 0) return null
  return (getSessionAttendanceCount(session) / participants) * 100
}

export function getDashboardMetrics({ students, sessions }) {
  const completedSessions = sessions.filter((session) => session.status === 'completed')
  const pendingSessions = sessions.filter((session) => session.status === 'pending')
  const participantCount = completedSessions.reduce(
    (total, session) => total + getSessionParticipantCount(session),
    0,
  )
  const attendedCount = completedSessions.reduce(
    (total, session) => total + getSessionAttendanceCount(session),
    0,
  )

  return {
    totalStudents: students.length,
    activeStudents: students.filter((student) => student.status === 'active').length,
    sessions: sessions.length,
    completedSessions: completedSessions.length,
    pendingSessions: pendingSessions.length,
    averageAttendance: participantCount ? (attendedCount / participantCount) * 100 : null,
  }
}

export function getMonthlyAttendance(sessions) {
  const months = new Map()
  sessions
    .filter((session) => session.status === 'completed')
    .forEach((session) => {
      const month = session.date.slice(0, 7)
      const current = months.get(month) || { month, attended: 0, participants: 0 }
      current.attended += getSessionAttendanceCount(session)
      current.participants += getSessionParticipantCount(session)
      months.set(month, current)
    })

  return Array.from(months.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item) => ({
      month: item.month,
      attendance: item.participants ? (item.attended / item.participants) * 100 : null,
    }))
}

export function getStudentAttendance(studentId, sessions) {
  const eligibleSessions = sessions.filter(
    (session) =>
      session.status === 'completed' && session.participantIds.includes(studentId),
  )
  if (!eligibleSessions.length) return null

  const attendedSessions = eligibleSessions.filter((session) =>
    session.attendedStudentIds.includes(studentId),
  ).length

  return {
    eligibleSessions: eligibleSessions.length,
    attendedSessions,
    rate: (attendedSessions / eligibleSessions.length) * 100,
  }
}

export function getReadingSummary(assessments) {
  const assessed = assessments.filter(
    (assessment) =>
      Number.isFinite(assessment.initialScore) &&
      Number.isFinite(assessment.latestScore),
  )

  if (!assessed.length) {
    return { pairedCount: 0, averageInitial: null, averageLatest: null, averageChange: null }
  }

  const totalInitial = assessed.reduce((total, item) => total + item.initialScore, 0)
  const totalLatest = assessed.reduce((total, item) => total + item.latestScore, 0)
  const averageInitial = totalInitial / assessed.length
  const averageLatest = totalLatest / assessed.length

  return {
    pairedCount: assessed.length,
    averageInitial,
    averageLatest,
    averageChange: averageLatest - averageInitial,
  }
}

export function getNewEnrollmentCount(students) {
  const cutoff = new Date(`${SAMPLE_AS_OF}T12:00:00`)
  cutoff.setDate(cutoff.getDate() - 30)
  return students.filter((student) => {
    const enrollmentDate = new Date(`${student.enrollmentDate}T12:00:00`)
    return enrollmentDate >= cutoff && enrollmentDate <= new Date(`${SAMPLE_AS_OF}T23:59:59`)
  }).length
}

export function createRuleBasedInsights({ students, sessions, assessments }) {
  const completedSessions = sessions.filter((session) => session.status === 'completed')
  const assessmentByStudent = new Map(
    assessments.map((assessment) => [assessment.studentId, assessment]),
  )
  const activeStudents = students.filter((student) => student.status === 'active')
  const lowAttendance = activeStudents.filter((student) => {
    const attendance = getStudentAttendance(student.id, completedSessions)
    return attendance && attendance.eligibleSessions >= 3 && attendance.rate < 60
  })
  const noRecordedAttendance = activeStudents.filter((student) => {
    const attendance = getStudentAttendance(student.id, completedSessions)
    return attendance && attendance.attendedSessions === 0
  })
  const missingAssessments = students.filter((student) => {
    const assessment = assessmentByStudent.get(student.id)
    return (
      !assessment ||
      !Number.isFinite(assessment.initialScore) ||
      !Number.isFinite(assessment.latestScore)
    )
  })
  const reading = getReadingSummary(assessments)

  return [
    {
      id: 'attendance',
      title: 'Low attendance to review',
      observation: `${lowAttendance.length} active sample students have attendance below 60% across at least 3 eligible completed sessions.`,
      assumption: 'This may reflect barriers to participation, but it can also result from incomplete or misclassified attendance records.',
      recommendation: 'Review the underlying session registers and, where appropriate, ask programme staff to follow up through approved channels.',
      value: lowAttendance.length,
      unit: 'students',
      tone: 'gold',
    },
    {
      id: 'enrollment-gap',
      title: 'Enrolment without recorded attendance',
      observation: `${noRecordedAttendance.length} active sample students have no attendance recorded in the completed sessions where they were listed.`,
      assumption: 'No recorded attendance is not proof that a student did not participate; records may be missing.',
      recommendation: 'Check participant lists and attendance capture before interpreting this as disengagement.',
      value: noRecordedAttendance.length,
      unit: 'students',
      tone: 'sage',
    },
    {
      id: 'reading-trend',
      title: 'Reading score trend',
      observation:
        reading.averageChange === null
          ? 'There are not enough paired initial and latest sample scores to calculate a trend.'
          : `Among ${reading.pairedCount} students with both scores, the sample average changed by ${reading.averageChange >= 0 ? '+' : ''}${reading.averageChange.toFixed(1)} points.`,
      assumption: 'A score change is descriptive only and does not establish that the programme caused a change.',
      recommendation: 'Review assessment consistency, dates, and student context before using the comparison.',
      value: reading.averageChange,
      unit: 'average points',
      tone: 'forest',
    },
    {
      id: 'missing-data',
      title: 'Assessment records need attention',
      observation: `${missingAssessments.length} students have no assessment record or are missing at least one of the paired scores.`,
      assumption: 'Missing values are unknown, not zero and not evidence of no progress.',
      recommendation: 'Prioritise a data-completeness review and schedule assessments where appropriate.',
      value: missingAssessments.length,
      unit: 'students',
      tone: 'cream',
    },
  ]
}
