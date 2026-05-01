import { useEffect, useState } from 'react'
import type { ConnectionStatus } from '../../types'

interface StaleBannerProps {
    status: ConnectionStatus
    lastUpdatedAt: number | null
}

function getElapsed(ts: number): string {
    const secs = Math.floor((Date.now() - ts) / 1000)
    if (secs < 60) return `${secs}s ago`
    const mins = Math.floor(secs / 60)
    if (mins < 60) return `${mins}m ago`
    return `${Math.floor(mins / 60)}h ago`
}

export default function StaleBanner({ status, lastUpdatedAt }: StaleBannerProps) {
    const [elapsed, setElapsed] = useState('')

    useEffect(() => {
        if (status === 'connected' || !lastUpdatedAt) return

        const update = () => setElapsed(getElapsed(lastUpdatedAt))
        update()
        const id = setInterval(update, 1000)
        return () => clearInterval(id)
    }, [status, lastUpdatedAt])

    if (status === 'connected') return null

    return (
        <div
            role="status"
            aria-live="polite"
            className="w-full px-4 py-2 text-xs flex items-center gap-2
                 bg-amber-950 border-b border-amber-800 text-amber-300"
        >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
            {status === 'reconnecting'
                ? 'Reconnecting to live data...'
                : lastUpdatedAt
                    ? `Data as of ${elapsed} — disconnected`
                    : 'Disconnected from live data'}
        </div>
    )
}