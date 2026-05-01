import { create } from 'zustand'
import type { ConnectionStatus, DateRange } from '../types'

interface UIState {
  connectionStatus: ConnectionStatus
  lastUpdatedAt: number | null
  dateRange: DateRange
  setConnectionStatus: (status: ConnectionStatus) => void
  setLastUpdatedAt: (ts: number) => void
  setDateRange: (range: DateRange) => void
}

export const useUIStore = create<UIState>((set) => ({
  connectionStatus: 'disconnected',
  lastUpdatedAt: null,
  dateRange: '1D',
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  setLastUpdatedAt: (ts) => set({ lastUpdatedAt: ts }),
  setDateRange: (range) => set({ dateRange: range }),
}))