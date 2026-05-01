export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected'

export type DateRange = '1D' | '5D' | '1M' | '3M'

export type SkeletonVariant = 'metric' | 'chart' | 'table'

export interface WidgetError {
  message: string
  code?: number
}

export interface FinnhubQuote {
  c: number   // current price
  d: number   // change
  dp: number  // change percent
  h: number   // day high
  l: number   // day low
  o: number   // open
  pc: number  // previous close
  t: number   // timestamp
}

export interface FinnhubCandle {
  c: number[]  // close prices
  h: number[]  // high prices
  l: number[]  // low prices
  o: number[]  // open prices
  t: number[]  // timestamps (unix seconds)
  v: number[]  // volume
  s: string    // status: "ok" | "no_data"
}

export interface FinnhubProfile {
  name: string
  ticker: string
  exchange: string
  ipo: string
  marketCapitalization: number
  shareOutstanding: number
  logo: string
  weburl: string
  finnhubIndustry: string
}

export interface CandlePoint {
  time: number   // unix ms — what Recharts will use
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface WSTick {
  symbol: string
  price: number
  timestamp: number
  volume: number
}

export interface LivePrice {
  price: number
  prev: number
  ts: number
}