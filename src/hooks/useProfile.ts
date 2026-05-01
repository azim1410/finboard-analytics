import { useQuery } from '@tanstack/react-query'
import { fetchProfile } from '../api/finnhub'

export function useProfile(symbol: string) {
  return useQuery({
    queryKey: ['profile', symbol],
    queryFn: () => fetchProfile(symbol),
    staleTime: 10 * 60_000,   // profile data rarely changes — 10 min
    gcTime: 30 * 60_000,
  })
}