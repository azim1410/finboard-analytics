import { create } from 'zustand'
import type { WSTick, LivePrice } from '../types'

// Stable empty array — shared reference, never causes selector loops
const EMPTY_TICKS: number[] = []

interface TickState {
  prices: Record<string, LivePrice>
  ticks: Record<string, number[]>
  applyBatch: (ticks: WSTick[]) => void
}

export const useTickStore = create<TickState>((set) => ({
  prices: {},
  ticks: {},

  applyBatch: (incoming) => {
    set((state) => {
      const nextPrices = { ...state.prices }
      const nextTicks  = { ...state.ticks }

      for (const tick of incoming) {
        const sym  = tick.symbol
        const prev = state.prices[sym]?.price ?? tick.price

        nextPrices[sym] = {
          price: tick.price,
          prev,
          ts: tick.timestamp,
        }

        const existing = state.ticks[sym] ?? EMPTY_TICKS
        nextTicks[sym]  = [...existing, tick.price].slice(-10)
      }

      return { prices: nextPrices, ticks: nextTicks }
    })
  },
}))