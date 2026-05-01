import React from 'react'
import { useQuote } from '../../hooks/useQuote'
import { useProfile } from '../../hooks/useProfile'
import { useTickStore } from '../../store/tickStore'
import { useFlash } from '../../utils/useFlash'
import WidgetCard from './WidgetCard'
import {
    formatPrice,
    formatChange,
    formatPercent,
} from '../../utils/formatters'

interface QuoteCardProps {
    symbol: string
    onRetry?: () => void
}

function QuoteCard({ symbol, onRetry }: QuoteCardProps) {
    const quote = useQuote(symbol)
    const profile = useProfile(symbol)

    // Live price from WebSocket tick store — selector scoped to this symbol only
    const live = useTickStore((s) => s.prices[symbol])

    // Use live price if available, fall back to REST quote
    const displayPrice = live?.price ?? quote.data?.c
    const flash = useFlash(live?.price)

    const isLoading = quote.isLoading
    const errorMsg = quote.isError ? (quote.error as Error).message : null
    const isPositive = (quote.data?.d ?? 0) >= 0
    const companyName = profile.data?.name ?? symbol

    // Flash background color classes
    const flashBg =
        flash === 'up' ? 'bg-emerald-950/60' :
            flash === 'down' ? 'bg-red-950/60' :
                ''

    return (
        <WidgetCard
            title={symbol}
            subtitle={isLoading ? 'Loading...' : companyName}
            isLoading={isLoading}
            error={errorMsg}
            onRetry={() => {
                quote.refetch()
                onRetry?.()
            }}
            variant="metric"
            dataUpdatedAt={quote.dataUpdatedAt}   // ← add
            staleTime={30_000}                    // ← add
        >
            {quote.data && (
                <div
                    className={`
            flex flex-col gap-1 rounded-lg px-2 py-1.5 -mx-2 -my-1.5
            transition-colors duration-700
            ${flashBg}
          `}
                >
                    {/* Live price with flash */}
                    <p
                        className={`
              text-2xl font-medium tabular-nums transition-colors duration-300
              ${flash === 'up' ? 'text-emerald-300' :
                                flash === 'down' ? 'text-red-300' :
                                    'text-white'}
            `}
                    >
                        {displayPrice !== undefined ? formatPrice(displayPrice) : '—'}
                    </p>

                    {/* Change from REST baseline */}
                    <div className="flex items-center gap-2">
                        <span
                            className={`text-sm font-medium tabular-nums ${isPositive ? 'text-emerald-400' : 'text-red-400'
                                }`}
                        >
                            {formatChange(quote.data.d)}
                        </span>
                        <span
                            className={`text-xs tabular-nums px-1.5 py-0.5 rounded ${isPositive
                                ? 'bg-emerald-950 text-emerald-400'
                                : 'bg-red-950 text-red-400'
                                }`}
                        >
                            {formatPercent(quote.data.dp)}
                        </span>
                    </div>

                    {/* High / Low */}
                    <div className="flex gap-3 mt-1">
                        <span className="text-xs text-slate-500">
                            H{' '}
                            <span className="text-slate-400 tabular-nums">
                                {formatPrice(quote.data.h)}
                            </span>
                        </span>
                        <span className="text-xs text-slate-500">
                            L{' '}
                            <span className="text-slate-400 tabular-nums">
                                {formatPrice(quote.data.l)}
                            </span>
                        </span>
                    </div>

                    {/* Live indicator dot */}
                    {live && (
                        <div className="flex items-center gap-1.5 mt-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-xs text-slate-500">Live</span>
                        </div>
                    )}
                </div>
            )}
        </WidgetCard>
    )
}

export default React.memo(QuoteCard)