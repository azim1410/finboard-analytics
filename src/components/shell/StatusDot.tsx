import type { ConnectionStatus } from '../../types'

interface StatusDotProps {
    status: ConnectionStatus
}

const CONFIG = {
    connected: { color: 'bg-emerald-400', label: 'Live' },
    reconnecting: { color: 'bg-amber-400 animate-pulse', label: 'Reconnecting' },
    disconnected: { color: 'bg-slate-500', label: 'Offline' },
}

export default function StatusDot({ status }: StatusDotProps) {
    const { color, label } = CONFIG[status]

    return (
        <div className="flex items-center gap-2">
            <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${color}`} />
            <span className="text-xs text-slate-400">{label}</span>
        </div>
    )
}