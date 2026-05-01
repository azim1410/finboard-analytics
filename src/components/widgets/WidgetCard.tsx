import type { ReactNode } from 'react'
import type { SkeletonVariant } from '../../types'
import SkeletonCard from '../shared/SkeletonCard'
import StaleIndicator from '../shared/StaleIndicator'

interface WidgetCardProps {
  title?: string
  subtitle?: string
  children?: ReactNode
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  variant?: SkeletonVariant
  className?: string
  dataUpdatedAt?: number    // ← new
  staleTime?: number        // ← new
}

export default function WidgetCard({
  title,
  subtitle,
  children,
  isLoading = false,
  error = null,
  onRetry,
  variant = 'metric',
  className = '',
  dataUpdatedAt,
  staleTime,
}: WidgetCardProps) {
  return (
    <div
      className={`
        bg-slate-800 border border-slate-700 rounded-xl
        flex flex-col overflow-hidden min-h-[120px]
        ${className}
      `}
    >
      {(title || subtitle) && (
        <div className="px-4 pt-4 pb-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {title && (
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider truncate">
                  {title}
                </p>
              )}
              {/* Stale badge sits next to title */}
              {dataUpdatedAt && staleTime && (
                <StaleIndicator
                  dataUpdatedAt={dataUpdatedAt}
                  staleTime={staleTime}
                />
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-500 shrink-0">{subtitle}</p>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 px-4 pb-4 flex flex-col justify-center min-h-0">
        {isLoading ? (
          <SkeletonCard variant={variant} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 h-full">
            <p className="text-xs text-slate-400 text-center">{error}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-3 py-1.5 text-xs rounded border border-slate-600
                           text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Retry
              </button>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col min-h-0">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}