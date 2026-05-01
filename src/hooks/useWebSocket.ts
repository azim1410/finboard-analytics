import { useEffect, useRef, useCallback } from 'react'
import { WS_URL } from '../config'
import type { WSTick, ConnectionStatus } from '../types'

interface UseWebSocketOptions {
    symbols: string[]
    onBatch: (ticks: WSTick[]) => void
    onStatusChange: (status: ConnectionStatus) => void
}

export function useWebSocket({
    symbols,
    onBatch,
    onStatusChange,
}: UseWebSocketOptions) {
    const wsRef = useRef<WebSocket | null>(null)
    const bufferRef = useRef<WSTick[]>([])
    const rafIdRef = useRef<number | null>(null)
    const retryCountRef = useRef(0)
    const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const mountedRef = useRef(true)
    const connectRef = useRef<(() => void) | null>(null)

    // Stable refs so connect() closure never goes stale
    const onBatchRef = useRef(onBatch)
    const onStatusRef = useRef(onStatusChange)
    const symbolsRef = useRef(symbols)

    // Sync refs outside of render phase
    useEffect(() => {
        onBatchRef.current = onBatch
        onStatusRef.current = onStatusChange
        symbolsRef.current = symbols
    }, [onBatch, onStatusChange, symbols])

    // ── rAF flush ────────────────────────────────────────────────────────────
    const scheduleFlush = useCallback(() => {
        if (rafIdRef.current !== null) return   // already scheduled

        rafIdRef.current = requestAnimationFrame(() => {
            rafIdRef.current = null
            if (!bufferRef.current.length) return

            const batch = [...bufferRef.current]
            bufferRef.current = []
            onBatchRef.current(batch)
        })
    }, [])

    // ── Subscribe / unsubscribe helpers ──────────────────────────────────────
    const subscribe = useCallback((ws: WebSocket, syms: string[]) => {
        for (const sym of syms) {
            ws.send(JSON.stringify({ type: 'subscribe', symbol: sym }))
        }
    }, [])

    const unsubscribe = useCallback((ws: WebSocket, syms: string[]) => {
        for (const sym of syms) {
            ws.send(JSON.stringify({ type: 'unsubscribe', symbol: sym }))
        }
    }, [])

    // ── Main connect function ─────────────────────────────────────────────────
    const connect = useCallback(() => {
        if (!mountedRef.current) return

        onStatusRef.current('reconnecting')

        const ws = new WebSocket(WS_URL)
        wsRef.current = ws

        ws.onopen = () => {
            if (!mountedRef.current) { ws.close(); return }
            retryCountRef.current = 0
            onStatusRef.current('connected')
            subscribe(ws, symbolsRef.current)
        }

        ws.onmessage = (event: MessageEvent) => {
            try {
                const msg = JSON.parse(event.data as string)

                // Finnhub sends { type: "trade", data: [...] }
                if (msg.type !== 'trade' || !Array.isArray(msg.data)) return

                for (const trade of msg.data) {
                    bufferRef.current.push({
                        symbol: trade.s,
                        price: trade.p,
                        timestamp: trade.t,
                        volume: trade.v,
                    })
                }

                scheduleFlush()
            } catch {
                // Malformed message — ignore silently
            }
        }

        ws.onerror = () => {
            // onerror is always followed by onclose — let onclose handle retry
        }

        ws.onclose = () => {
            wsRef.current = null
            if (!mountedRef.current) return

            onStatusRef.current('disconnected')

            // Exponential backoff: 1s → 2s → 4s → … → 30s cap
            const delay = Math.min(1000 * 2 ** retryCountRef.current, 30_000)
            retryCountRef.current += 1

            retryTimerRef.current = setTimeout(() => connectRef.current?.(), delay)
        }
    }, [scheduleFlush, subscribe])

    // Store connect in ref so it can be called recursively
    useEffect(() => {
        connectRef.current = connect
    }, [connect])

    // ── Mount / unmount ───────────────────────────────────────────────────────
    useEffect(() => {
        mountedRef.current = true
        connect()

        return () => {
            mountedRef.current = false

            // Unsubscribe cleanly before closing
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                unsubscribe(wsRef.current, symbolsRef.current)
                wsRef.current.close()
            }

            // Cancel any pending rAF flush
            if (rafIdRef.current !== null) {
                cancelAnimationFrame(rafIdRef.current)
            }

            // Cancel any pending retry timer
            if (retryTimerRef.current !== null) {
                clearTimeout(retryTimerRef.current)
            }
        }
    }, [])
}