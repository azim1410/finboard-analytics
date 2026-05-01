import { useQuery } from '@tanstack/react-query'
import { fetchQuote } from '../api/finnhub'

export function useQuote(symbol: string) {
  return useQuery({
    queryKey: ['quote', symbol],
    queryFn: () => fetchQuote(symbol),
    staleTime: 30_000,
    refetchInterval: 60_000,  // background refresh every 60s as fallback
  })
}