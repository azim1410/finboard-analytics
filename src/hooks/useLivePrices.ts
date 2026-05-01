import { useCallback } from 'react'
import { useWebSocket } from './useWebSocket'
import { useTickStore } from '../store/tickStore'
import { useUIStore } from '../store/uiStore'
import { DEFAULT_SYMBOLS } from '../config'
import type { WSTick, ConnectionStatus } from '../types'

export function useLivePrices() {
  const applyBatch        = useTickStore((s) => s.applyBatch)
  const setConnectionStatus = useUIStore((s) => s.setConnectionStatus)
  const setLastUpdatedAt    = useUIStore((s) => s.setLastUpdatedAt)

  const handleBatch = useCallback((ticks: WSTick[]) => {
    applyBatch(ticks)
    setLastUpdatedAt(Date.now())
  }, [applyBatch, setLastUpdatedAt])

  const handleStatusChange = useCallback((status: ConnectionStatus) => {
    setConnectionStatus(status)
  }, [setConnectionStatus])

  useWebSocket({
    symbols: DEFAULT_SYMBOLS,
    onBatch: handleBatch,
    onStatusChange: handleStatusChange,
  })
}