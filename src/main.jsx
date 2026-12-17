import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ProgramDataProvider from './components/ProgramDataProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProgramDataProvider>
      <App />
    </ProgramDataProvider>
  </StrictMode>,
)
