import { useCallback, useRef, useState } from 'react'
import { createSampleProgramData } from '../data/sampleData.js'
import { ProgramDataContext } from '../contexts/programDataContext.js'

const STORAGE_KEY = 'udaan-impact-tracker:data:v1'

function isProgramData(value) {
  return (
    value &&
    Array.isArray(value.students) &&
    Array.isArray(value.sessions) &&
    Array.isArray(value.assessments) &&
    value.students.every(
      (student) =>
        student &&
        typeof student.id === 'string' &&
        typeof student.name === 'string' &&
        Number.isFinite(student.age) &&
        typeof student.location === 'string' &&
        typeof student.enrollmentDate === 'string' &&
        ['active', 'inactive'].includes(student.status),
    ) &&
    value.sessions.every(
      (session) =>
        session &&
        typeof session.id === 'string' &&
        typeof session.title === 'string' &&
        typeof session.type === 'string' &&
        typeof session.date === 'string' &&
        ['completed', 'pending'].includes(session.status) &&
        Array.isArray(session.participantIds) &&
        session.participantIds.every((studentId) => typeof studentId === 'string') &&
        Array.isArray(session.attendedStudentIds) &&
        session.attendedStudentIds.every((studentId) => typeof studentId === 'string'),
    ) &&
    value.assessments.every(
      (assessment) =>
        assessment &&
        typeof assessment.studentId === 'string' &&
        (assessment.initialScore === null ||
          (Number.isFinite(assessment.initialScore) &&
            assessment.initialScore >= 0 &&
            assessment.initialScore <= 100)) &&
        (assessment.latestScore === null ||
          (Number.isFinite(assessment.latestScore) &&
            assessment.latestScore >= 0 &&
            assessment.latestScore <= 100)),
    )
  )
}

function loadInitialState() {
  const sampleData = createSampleProgramData()

  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY)
    if (!savedData) return { data: sampleData, error: '' }

    const parsedData = JSON.parse(savedData)
    if (!isProgramData(parsedData)) {
      return {
        data: sampleData,
        error: 'Saved programme data has an unexpected format. Sample data is shown instead.',
      }
    }

    return { data: parsedData, error: '' }
  } catch (error) {
    console.error('Unable to load saved programme data:', error)
    return {
      data: sampleData,
      error: 'Saved programme data could not be read. Sample data is shown instead.',
    }
  }
}

export default function ProgramDataProvider({ children }) {
  const [initialState] = useState(loadInitialState)
  const [data, setData] = useState(initialState.data)
  const [storageError, setStorageError] = useState(initialState.error)
  const dataRef = useRef(initialState.data)

  const updateData = useCallback((updater) => {
    const nextData = typeof updater === 'function' ? updater(dataRef.current) : updater
    dataRef.current = nextData

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      setStorageError('')
    } catch (error) {
      console.error('Unable to persist programme data:', error)
      setStorageError('Changes could not be saved in this browser. Keep this page open to retain them.')
    }

    setData(nextData)
  }, [])

  return (
    <ProgramDataContext.Provider value={{ data, setData: updateData, storageError }}>
      {children}
    </ProgramDataContext.Provider>
  )
}
