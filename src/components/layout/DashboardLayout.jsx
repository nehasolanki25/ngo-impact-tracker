import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

function DashboardLayout({ activeSection, onSectionChange, storageError, children }) {
  return (
    <div className="dashboard-shell">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={onSectionChange}
      />
      <div className="dashboard-main">
        <Topbar />
        <main className="page-content">
          {storageError ? (
            <div className="storage-message" role="alert">
              {storageError}
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout

