import { useEffect, useState } from 'react'

interface StaleIndicatorProps {
  dataUpdatedAt: number   // timestamp from TanStack Query
  staleTime: number       // ms — same value you passed to useQuery
}

export default function StaleIndicator({
  dataUpdatedAt,
  staleTime,
}: StaleIndicatorProps) {
  const [isStale, setIsStale] = useState(false)

  useEffect(() => {
    // Check immediately
    const check = () => {
      setIsStale(Date.now() - dataUpdatedAt > staleTime)
    }
    check()

    // Re-check every 10 seconds
    const id = setInterval(check, 10_000)
    return () => clearInterval(id)
  }, [dataUpdatedAt, staleTime])

  if (!isStale) return null

  return (
    <span
      title="Data may be outdated"
      className="
        inline-flex items-center gap-1
        text-[10px] font-medium px-1.5 py-0.5 rounded
        bg-amber-950 text-amber-400 border border-amber-800/50
      "
    >
      <span className="inline-block w-1 h-1 rounded-full bg-amber-400" />
      Stale
    </span>
  )
}