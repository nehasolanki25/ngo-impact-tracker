import { useContext } from 'react'
import { ProgramDataContext } from '../contexts/programDataContext.js'

export function useProgramData() {
  const context = useContext(ProgramDataContext)
  if (!context) {
    throw new Error('useProgramData must be used inside ProgramDataProvider')
  }
  return context
}
