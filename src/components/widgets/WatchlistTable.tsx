import { useState, useRef, useCallback, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { DEFAULT_SYMBOLS } from '../../config'
import { useWatchlistQuotes } from '../../hooks/useWatchlistQuotes'
import WatchlistRow from './WatchlistRow'
import WatchlistHeader from './WatchlistHeader'

const ROW_HEIGHT = 52
const INITIAL_COUNT = 10
const PAGE_SIZE = 10
const LOAD_DELAY_MS = 600

function useContainerSize(ref: React.RefObject<HTMLDivElement | null>) {
    const [size, setSize] = useState({ width: 0, height: 0 })

    useEffect(() => {
        const el = ref.current
        if (!el) return

        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect
            setSize((prev) => {
                // Only update if size actually changed — prevents unnecessary renders
                if (prev.width === Math.floor(width) && prev.height === Math.floor(height)) {
                    return prev
                }
                return { width: Math.floor(width), height: Math.floor(height) }
            })
        })

        ro.observe(el)
        return () => ro.disconnect()
    }, []) // ← empty array, refs are stable, no need to watch them

    return size
}

export default function WatchlistTable() {
    const [loadedCount, setLoadedCount] = useState(INITIAL_COUNT)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const loadingRef = useRef(false)
    const scrollRef = useRef<HTMLDivElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    const { height } = useContainerSize(containerRef)

    const loadedSymbols = DEFAULT_SYMBOLS.slice(0, loadedCount)
    const { quotes, loading } = useWatchlistQuotes(loadedSymbols)

    const skeletonCount = isLoadingMore
        ? Math.min(PAGE_SIZE, DEFAULT_SYMBOLS.length - loadedCount)
        : 0
    const totalRows = loadedCount + skeletonCount

    const virtualizer = useVirtualizer({
        count: totalRows,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => ROW_HEIGHT,
        overscan: 3,
    })

    const loadMore = useCallback(() => {
        if (loadingRef.current) return
        if (loadedCount >= DEFAULT_SYMBOLS.length) return

        loadingRef.current = true
        setIsLoadingMore(true)

        setTimeout(() => {
            setLoadedCount((prev) =>
                Math.min(prev + PAGE_SIZE, DEFAULT_SYMBOLS.length)
            )
            setIsLoadingMore(false)
            loadingRef.current = false
        }, LOAD_DELAY_MS)
    }, [loadedCount])

    const handleScroll = useCallback(() => {
        const el = scrollRef.current
        if (!el) return
        const distanceFromBottom =
            el.scrollHeight - el.scrollTop - el.clientHeight
        if (distanceFromBottom < ROW_HEIGHT * 3) loadMore()
    }, [loadMore])

    return (
        <div className="flex flex-col h-full">
            <WatchlistHeader />

            {/* Measure container */}
            <div ref={containerRef} className="flex-1 min-h-0">
                {height > 0 && (
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        style={{ height, overflow: 'auto', width: '100%' }}
                    >
                        {/* Total virtual height */}
                        <div
                            style={{
                                height: virtualizer.getTotalSize(),
                                width: '100%',
                                position: 'relative',
                            }}
                        >
                            {virtualizer.getVirtualItems().map((virtualRow) => {
                                const { index, key, start } = virtualRow
                                const isSkeletonRow = index >= loadedCount
                                const symbol = DEFAULT_SYMBOLS[index] ?? `row-${index}`

                                return (
                                    <div
                                        key={key}
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: ROW_HEIGHT,
                                            transform: `translateY(${start}px)`,
                                        }}
                                    >
                                        <WatchlistRow
                                            symbol={symbol}
                                            quote={isSkeletonRow ? undefined : quotes[symbol]}
                                            isLoading={
                                                isSkeletonRow || (loading[symbol] ?? false)
                                            }
                                            index={index}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-slate-700/60 shrink-0 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                    {loadedCount} of {DEFAULT_SYMBOLS.length} symbols
                </span>
                {loadedCount < DEFAULT_SYMBOLS.length && !isLoadingMore && (
                    <button
                        onClick={loadMore}
                        className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                        Load more
                    </button>
                )}
                {isLoadingMore && (
                    <span className="text-xs text-slate-500 animate-pulse">
                        Loading more...
                    </span>
                )}
                {loadedCount >= DEFAULT_SYMBOLS.length && (
                    <span className="text-xs text-slate-500">All symbols loaded</span>
                )}
            </div>
        </div>
    )
}