import { useEffect, useRef, useState } from 'react'

type FlashDirection = 'up' | 'down' | null

export function useFlash(price: number | undefined): FlashDirection {
  const prevRef = useRef<number | undefined>(undefined)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [flash, setFlash] = useState<FlashDirection>(null)

  useEffect(() => {
    if (price === undefined) return

    // First render — just store the value, don't flash
    if (prevRef.current === undefined) {
      prevRef.current = price
      return
    }

    // No change — do nothing
    if (price === prevRef.current) return

    // Clear any existing timer before setting a new one
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    const direction: FlashDirection = price > prevRef.current ? 'up' : 'down'
    prevRef.current = price
    setFlash(direction)

    timerRef.current = setTimeout(() => {
      setFlash(null)
      timerRef.current = null
    }, 800)

    // Cleanup on unmount
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [price]) // ← only re-runs when price changes

  return flash
}