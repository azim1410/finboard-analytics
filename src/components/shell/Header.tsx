import { useUIStore } from '../../store/uiStore'
import type { DateRange } from '../../types'

const RANGES: DateRange[] = ['1D', '5D', '1M', '3M']

interface HeaderProps {
  title: string
}

export default function Header({ title }: HeaderProps) {
  const dateRange = useUIStore((s) => s.dateRange)
  const setDateRange = useUIStore((s) => s.setDateRange)

  return (
    <header
      className="
        h-14 shrink-0 px-6
        flex items-center justify-between
        bg-slate-900 border-b border-slate-700/60
      "
    >
      <h1 className="text-white font-medium text-base">{title}</h1>

      <div className="flex items-center gap-2">
        {/* Date range picker */}
        <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 border border-slate-700">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className={`
                px-3 py-1 rounded-md text-xs font-medium transition-colors
                ${dateRange === r
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
                }
              `}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}