import { useState, useEffect } from 'react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'
import { useCandles } from '../../hooks/useCandles'
import { useUIStore } from '../../store/uiStore'
import WidgetCard from './WidgetCard'
import { formatPrice, formatTime } from '../../utils/formatters'
import type { CandlePoint } from '../../types'

interface PriceChartProps {
    symbol: string
}

// Custom tooltip so we can style it
function ChartTooltip({
    active,
    payload,
}: {
    active?: boolean
    payload?: Array<{ payload: CandlePoint }>
}) {
    if (!active || !payload?.length) return null
    const d = payload[0].payload

    return (
        <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs">
            <p className="text-slate-400 mb-1">{formatTime(d.time)}</p>
            <p className="text-white font-medium">{formatPrice(d.close)}</p>
            <p className="text-slate-400">
                H {formatPrice(d.high)} · L {formatPrice(d.low)}
            </p>
        </div>
    )
}

export default function PriceChart({ symbol }: PriceChartProps) {
    const dateRange = useUIStore((s) => s.dateRange)
    const { data, isLoading, isError, error, refetch, dataUpdatedAt } = useCandles(symbol, dateRange)

    // Chunked rendering — progressively reveal candles
    const [visibleCount, setVisibleCount] = useState(20)

    useEffect(() => {
        if (!data) return
        // setVisibleCount(20)  // reset when new data arrives

        const id = setInterval(() => {
            setVisibleCount((prev) => {
                if (prev >= data.length) {
                    clearInterval(id)
                    return prev
                }
                return prev + 20
            })
        }, 16)

        return () => clearInterval(id)
    }, [data])

    const visibleData = data?.slice(0, visibleCount) ?? []

    // Derive min/max for Y axis domain with padding
    const prices = visibleData.map((d) => d.close)
    const minPrice = prices.length ? Math.min(...prices) : 0
    const maxPrice = prices.length ? Math.max(...prices) : 0
    const padding = (maxPrice - minPrice) * 0.1 || 1

    const isPositive =
        visibleData.length >= 2
            ? visibleData[visibleData.length - 1].close >= visibleData[0].close
            : true

    const strokeColor = isPositive ? '#34d399' : '#f87171'
    // const fillColor = isPositive ? '#064e3b' : '#450a0a'

    return (
        <WidgetCard
            title={`${symbol} price`}
            subtitle={`${dateRange} · ${data?.length ?? 0} days`}
            isLoading={isLoading}
            error={isError ? (error as Error).message : null}
            onRetry={() => refetch()}
            variant="chart"
            className="h-72"
            dataUpdatedAt={dataUpdatedAt}   // ← add
            staleTime={60_000}              // ← add
        >
            <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={visibleData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id={`fill-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={strokeColor} stopOpacity={0.01} />
                        </linearGradient>
                    </defs>

                    <XAxis
                        dataKey="time"
                        tickFormatter={(v) =>
                            new Intl.DateTimeFormat('en-US', {
                                month: 'short', day: 'numeric',
                            }).format(new Date(v))
                        }
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={40}
                    />

                    <YAxis
                        domain={[minPrice - padding, maxPrice + padding]}
                        tickFormatter={(v) => `$${v.toFixed(0)}`}
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={52}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Area
                        type="monotone"
                        dataKey="close"
                        stroke={strokeColor}
                        strokeWidth={1.5}
                        fill={`url(#fill-${symbol})`}
                        dot={false}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </WidgetCard>
    )
}