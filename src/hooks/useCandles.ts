import { useQuery } from '@tanstack/react-query'
import { fetchCandles } from '../api/finnhub'
import type { DateRange } from '../types'

export function useCandles(symbol: string, range: DateRange) {
  return useQuery({
    queryKey: ['candles', symbol, range],
    queryFn: () => fetchCandles(symbol, range),
    staleTime: 60_000,
    retry: false,   // fetchCandles has its own fallback — no point retrying
  })
}