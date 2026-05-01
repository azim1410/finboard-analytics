import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import StaleBanner from '../shared/StaleBanner'
import { useUIStore } from '../../store/uiStore'

export default function AppShell() {
  const connectionStatus = useUIStore((s) => s.connectionStatus)
  const lastUpdatedAt = useUIStore((s) => s.lastUpdatedAt)

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Watchlist" />

        <StaleBanner
          status={connectionStatus}
          lastUpdatedAt={lastUpdatedAt}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}