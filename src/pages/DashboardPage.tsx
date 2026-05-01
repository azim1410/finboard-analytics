import { useState, Suspense, lazy } from 'react'
import { useLivePrices } from '../hooks/useLivePrices'
import { useDrillState } from '../hooks/useDrillState'
import ErrorBoundary from '../components/shared/ErrorBoundary'
import DrillBreadcrumb from '../components/shared/DrillBreadcrumb'
import QuoteCard from '../components/widgets/QuoteCard'
import PriceChart from '../components/widgets/PriceChart'
import WidgetCard from '../components/widgets/WidgetCard'
import SkeletonCard from '../components/shared/SkeletonCard'

const WatchlistTable = lazy(() => import('../components/widgets/WatchlistTable'))
const SymbolDetailView = lazy(() => import('../components/widgets/SymbolDetailView'))

const QUOTE_SYMBOLS = ['AAPL', 'MSFT', 'GOOGL', 'NVDA']
const CHART_SYMBOL = 'AAPL'

function useRetryKey() {
  const [key, setKey] = useState(0)
  return { key, retry: () => setKey((k) => k + 1) }
}

function QuoteCardWithBoundary({ symbol }: { symbol: string }) {
  const { key, retry } = useRetryKey()
  return (
    <ErrorBoundary key={key} onRetry={retry}>
      <QuoteCard symbol={symbol} onRetry={retry} />
    </ErrorBoundary>
  )
}

function PriceChartWithBoundary({ symbol }: { symbol: string }) {
  const { key, retry } = useRetryKey()
  return (
    <ErrorBoundary key={key} onRetry={retry}>
      <PriceChart symbol={symbol} />
    </ErrorBoundary>
  )
}

// ── Watchlist view (depth 0) ─────────────────────────────────────────────────
function WatchlistView() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {QUOTE_SYMBOLS.map((sym) => (
          <QuoteCardWithBoundary key={sym} symbol={sym} />
        ))}
      </div>

      <PriceChartWithBoundary symbol={CHART_SYMBOL} />

      <WidgetCard
        title="Watchlist"
        subtitle="Live prices · click a symbol to drill in"
        className="h-[520px]"
      >
        <ErrorBoundary>
          <Suspense fallback={<SkeletonCard variant="table" />}>
            <WatchlistTable />
          </Suspense>
        </ErrorBoundary>
      </WidgetCard>
    </div>
  )
}

// ── Symbol detail view (depth 1) ─────────────────────────────────────────────
function DetailView({ symbol }: { symbol: string }) {
  const { key, retry } = useRetryKey()
  return (
    <ErrorBoundary key={key} onRetry={retry}>
      <Suspense fallback={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SkeletonCard variant="metric" />
          <SkeletonCard variant="metric" />
          <SkeletonCard variant="metric" />
        </div>
      }>
        <SymbolDetailView symbol={symbol} />
      </Suspense>
    </ErrorBoundary>
  )
}

// ── Page root ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  useLivePrices()
  const { symbol } = useDrillState()

  return (
    <div className="flex flex-col">
      <DrillBreadcrumb />
      {symbol
        ? <DetailView symbol={symbol} />
        : <WatchlistView />
      }
    </div>
  )
}