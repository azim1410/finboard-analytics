import { useQueries } from '@tanstack/react-query'
import { fetchQuote } from '../api/finnhub'
import type { FinnhubQuote } from '../types'

async function fetchQuoteWithDelay(
  symbol: string,
  delayMs: number
): Promise<FinnhubQuote> {
  await new Promise((r) => setTimeout(r, delayMs))
  return fetchQuote(symbol)
}

export function useWatchlistQuotes(symbols: string[]) {
  const results = useQueries({
    queries: symbols.map((symbol, index) => ({
      queryKey: ['quote', symbol],
      queryFn: () => fetchQuoteWithDelay(symbol, index * 200),
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    })),
  })

  const quotes: Record<string, FinnhubQuote> = {}
  const loading: Record<string, boolean> = {}
  const errors: Record<string, string> = {}

  results.forEach((result, i) => {
    const symbol = symbols[i]

    // Use status string directly — avoids boolean flag timing issues
    if (result.status === 'success' && result.data) {
      quotes[symbol] = result.data as FinnhubQuote
    } else if (result.status === 'error') {
      errors[symbol] = (result.error as Error).message
    } else {
      loading[symbol] = true
    }
  })

  console.log('Quotes:', quotes)
  console.log('Loading:', loading)
  console.log('Errors:', errors)

  return { quotes, loading, errors }
}