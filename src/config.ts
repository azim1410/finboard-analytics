export const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_KEY as string

export const WS_URL = `wss://ws.finnhub.io?token=${FINNHUB_KEY}`

export const REST_URL = 'https://finnhub.io/api/v1'

export const DEFAULT_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA',
  'META', 'TSLA', 'JPM', 'V',    'UNH',
  'XOM',  'JNJ',  'WMT', 'PG',   'MA',
  'HD',   'CVX',  'MRK', 'ABBV', 'PEP',
]