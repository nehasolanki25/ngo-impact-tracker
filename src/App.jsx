import { lazy, Suspense, useState } from 'react'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import './App.css'
import { useProgramData } from './hooks/useProgramData.js'

const sections = {
  Overview: lazy(() => import('./pages/Overview.jsx')),
  Reach: lazy(() => import('./pages/Reach.jsx')),
  Activities: lazy(() => import('./pages/Activities.jsx')),
  Outcomes: lazy(() => import('./pages/Outcomes.jsx')),
  'AI Insights': lazy(() => import('./pages/AIInsights.jsx')),
}

function App() {
  const [activeSection, setActiveSection] = useState('Overview')
  const ActivePage = sections[activeSection]
  const { storageError } = useProgramData()

  return (
    <DashboardLayout
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      storageError={storageError}
    >
      <Suspense fallback={<div className="loading-state" role="status">Loading section…</div>}>
        <ActivePage key={activeSection} />
      </Suspense>
    </DashboardLayout>
  )
}

export default App
