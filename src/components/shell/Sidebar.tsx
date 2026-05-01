import { NavLink } from 'react-router-dom'
import { useUIStore } from '../../store/uiStore'
import StatusDot from './StatusDot'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Watchlist' },
]

export default function Sidebar() {
  const connectionStatus = useUIStore((s) => s.connectionStatus)

  return (
    <aside
      className="
        w-60 shrink-0 h-screen
        bg-slate-900 border-r border-slate-700/60
        flex flex-col
      "
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-slate-700/60 shrink-0">
        <span className="text-white font-medium tracking-tight text-lg">
          fin<span className="text-blue-400">board</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              px-3 py-2 rounded-lg text-sm transition-colors
              ${isActive
                ? 'bg-slate-700 text-white font-medium'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }
            `}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Connection status */}
      <div className="px-5 py-4 border-t border-slate-700/60 shrink-0">
        <StatusDot status={connectionStatus} />
      </div>
    </aside>
  )
}