import React from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useDrillState } from '../../hooks/useDrillState'
import { fetchQuote } from '../../api/finnhub'
import { DEFAULT_SYMBOLS } from '../../config'

function DrillBreadcrumb() {
  const { symbol, drillUp } = useDrillState()
  const queryClient = useQueryClient()

  if (!symbol) return null

  // When hovering "Watchlist" crumb, re-warm the quote cache
  // for all visible symbols so the table feels instant on back-nav
  const handleWatchlistHover = () => {
    DEFAULT_SYMBOLS.slice(0, 10).forEach((sym) => {
      queryClient.prefetchQuery({
        queryKey: ['quote', sym],
        queryFn: () => fetchQuote(sym),
        staleTime: 30_000,
      })
    })
  }

  return (
    <nav
      aria-label="Drill-down path"
      className="flex items-center gap-2 mb-4"
    >
      <button
        onClick={drillUp}
        onMouseEnter={handleWatchlistHover}
        className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
      >
        Watchlist
      </button>
      <span className="text-slate-600 text-sm">›</span>
      <span
        aria-current="page"
        className="text-sm text-slate-200 font-medium"
      >
        {symbol}
      </span>
    </nav>
  )
}

export default React.memo(DrillBreadcrumb)