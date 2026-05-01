import { memo, useCallback } from 'react'
import { useTickStore } from '../../store/tickStore'
import { useFlash } from '../../utils/useFlash'
import Sparkline from '../shared/Sparkline'
import { formatPrice, formatPercent } from '../../utils/formatters'
import type { FinnhubQuote } from '../../types'
import { useDrillState } from '../../hooks/useDrillState'
import { useQueryClient } from '@tanstack/react-query'
import { fetchQuote } from '../../api/finnhub'


interface WatchlistRowProps {
    symbol: string
    quote: FinnhubQuote | undefined
    isLoading: boolean
    index: number
}

// Stable fallback — defined outside component so reference never changes
const EMPTY_TICKS: number[] = []

function WatchlistRow({ symbol, quote, isLoading, index }: WatchlistRowProps) {
    const { drillToSymbol } = useDrillState()   // ← add this
    const live = useTickStore((s) => s.prices[symbol])
    const ticks = useTickStore((s) => s.ticks[symbol] ?? EMPTY_TICKS)
    const flash = useFlash(live?.price)

    const displayPrice = live?.price ?? quote?.c
    const isPositive = (quote?.dp ?? 0) >= 0
    const isEven = index % 2 === 0

    const flashBg =
        flash === 'up' ? 'bg-emerald-950/40' :
            flash === 'down' ? 'bg-red-950/40' :
                ''


    const queryClient = useQueryClient()

    const handleMouseEnter = useCallback(() => {
        queryClient.prefetchQuery({
            queryKey: ['quote', symbol],
            queryFn: () => fetchQuote(symbol),
            staleTime: 30_000,
        })
    }, [queryClient, symbol])


    if (isLoading) {
        return (
            <div
                className={`
          flex items-center px-4 gap-4 h-full border-b border-slate-700/40
          ${isEven ? 'bg-slate-800/40' : 'bg-slate-800/20'}
        `}
            >
                <div className="animate-pulse flex items-center gap-4 w-full">
                    <div className="h-3 w-12 rounded bg-slate-700" />
                    <div className="h-3 flex-1 rounded bg-slate-700" />
                    <div className="h-3 w-20 rounded bg-slate-700" />
                    <div className="h-3 w-14 rounded bg-slate-700" />
                    <div className="h-6 w-20 rounded bg-slate-700" />
                </div>
            </div>
        )
    }

    return (
        <div
            onClick={() => drillToSymbol(symbol)}
            onMouseEnter={handleMouseEnter}    // ← add this
            className={`
        flex items-center px-4 gap-4 h-full
        border-b border-slate-700/40
        transition-colors duration-700 cursor-pointer
        hover:bg-slate-700/30
        ${isEven ? 'bg-slate-800/40' : 'bg-slate-800/20'}
        ${flashBg}
      `}
        >
            <span className="text-sm font-medium text-white w-14 shrink-0">
                {symbol}
            </span>

            <span
                className={`
          text-sm tabular-nums font-medium w-24 shrink-0
          transition-colors duration-300
          ${flash === 'up' ? 'text-emerald-300' :
                        flash === 'down' ? 'text-red-300' :
                            'text-slate-200'}
        `}
            >
                {displayPrice !== undefined ? formatPrice(displayPrice) : '—'}
            </span>

            <span
                className={`
          text-xs tabular-nums w-20 shrink-0
          ${isPositive ? 'text-emerald-400' : 'text-red-400'}
        `}
            >
                {quote ? formatPercent(quote.dp) : '—'}
            </span>

            <span className="text-xs tabular-nums text-slate-500 w-20 shrink-0 hidden md:block">
                H {quote ? formatPrice(quote.h) : '—'}
            </span>

            <span className="text-xs tabular-nums text-slate-500 w-20 shrink-0 hidden md:block">
                L {quote ? formatPrice(quote.l) : '—'}
            </span>

            <div className="flex-1 h-8 hidden sm:block">
                <Sparkline data={ticks} positive={isPositive} />
            </div>

            <div className="shrink-0 w-4">
                {live && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
            </div>
        </div>
    )
}

export default memo(WatchlistRow, (prev, next) => {
    return (
        prev.symbol === next.symbol &&
        prev.isLoading === next.isLoading &&
        prev.index === next.index &&
        prev.quote?.c === next.quote?.c &&
        prev.quote?.dp === next.quote?.dp
    )
})