import { fetchCandles } from '../../api/finnhub'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useUIStore } from '../../store/uiStore'
import { useQuote } from '../../hooks/useQuote'
import { useProfile } from '../../hooks/useProfile'
import { useCandles } from '../../hooks/useCandles'
import ErrorBoundary from '../shared/ErrorBoundary'
import QuoteCard from './QuoteCard'
import PriceChart from './PriceChart'
import WidgetCard from './WidgetCard'
import { formatPrice, formatCompact } from '../../utils/formatters'

interface SymbolDetailViewProps {
    symbol: string
}

function ProfileCard({ symbol }: { symbol: string }) {
    const { data, isLoading, isError, error, refetch } = useProfile(symbol)

    return (
        <WidgetCard
            title="Company profile"
            isLoading={isLoading}
            error={isError ? (error as Error).message : null}
            onRetry={() => refetch()}
            variant="metric"
        >
            {data && (
                <div className="flex flex-col gap-3">
                    {/* Logo + name row */}
                    <div className="flex items-center gap-3">
                        {data.logo && (
                            <img
                                src={data.logo}
                                alt={data.name}
                                className="w-8 h-8 rounded object-contain bg-white p-0.5"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none'
                                }}
                            />
                        )}
                        <div>
                            <p className="text-sm font-medium text-white">{data.name}</p>
                            <p className="text-xs text-slate-400">{data.exchange}</p>
                        </div>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
                        <div>
                            <p className="text-xs text-slate-500">Industry</p>
                            <p className="text-xs text-slate-300 mt-0.5">
                                {data.finnhubIndustry || '—'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Market cap</p>
                            <p className="text-xs text-slate-300 mt-0.5">
                                ${formatCompact(data.marketCapitalization)}M
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">IPO date</p>
                            <p className="text-xs text-slate-300 mt-0.5">
                                {data.ipo || '—'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Shares out</p>
                            <p className="text-xs text-slate-300 mt-0.5">
                                {formatCompact(data.shareOutstanding)}M
                            </p>
                        </div>
                    </div>

                    {/* Website link */}
                    {data.weburl && (
                        <a
                            href={data.weburl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-400 hover:text-blue-300 transition-colors mt-1"
                        >
                            {data.weburl.replace(/^https?:\/\//, '')} ↗
                        </a>
                    )}
                </div>
            )}
        </WidgetCard>
    )
}

function StatsCard({ symbol }: { symbol: string }) {
    const dateRange = useUIStore((s) => s.dateRange)
    const { data: quote, isLoading } = useQuote(symbol)
    const { data: candles } = useCandles(symbol, dateRange)

    const high52w = candles?.length
        ? Math.max(...candles.map((c) => c.high))
        : null
    const low52w = candles?.length
        ? Math.min(...candles.map((c) => c.low))
        : null

    return (
        <WidgetCard
            title="Key stats"
            isLoading={isLoading}
            variant="metric"
        >
            {quote && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {[
                        { label: 'Open', value: formatPrice(quote.o) },
                        { label: 'Prev close', value: formatPrice(quote.pc) },
                        { label: 'Day high', value: formatPrice(quote.h) },
                        { label: 'Day low', value: formatPrice(quote.l) },
                        { label: 'Range high', value: high52w ? formatPrice(high52w) : '—' },
                        { label: 'Range low', value: low52w ? formatPrice(low52w) : '—' },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-xs text-slate-500">{label}</p>
                            <p className="text-sm font-medium text-slate-200 tabular-nums mt-0.5">
                                {value}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </WidgetCard>
    )
}

export default function SymbolDetailView({ symbol }: SymbolDetailViewProps) {
    const queryClient = useQueryClient()

    // Prefetch candles for all date ranges on mount
    // so switching ranges feels instant
    useEffect(() => {
        const ranges = ['1D', '5D', '1M', '3M'] as const
        for (const range of ranges) {
            queryClient.prefetchQuery({
                queryKey: ['candles', symbol, range],
                queryFn: () => fetchCandles(symbol, range),
                staleTime: 60_000,
            })
        }
    }, [symbol, queryClient])

    return (
        <div className="flex flex-col gap-4">

            {/* Top row — quote + profile + stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ErrorBoundary>
                    <QuoteCard symbol={symbol} />
                </ErrorBoundary>

                <ErrorBoundary>
                    <ProfileCard symbol={symbol} />
                </ErrorBoundary>

                <ErrorBoundary>
                    <StatsCard symbol={symbol} />
                </ErrorBoundary>
            </div>

            {/* Price chart — full width */}
            <ErrorBoundary>
                <PriceChart symbol={symbol} />
            </ErrorBoundary>

        </div>
    )
}