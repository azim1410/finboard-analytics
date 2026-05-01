import { useSearchParams } from 'react-router-dom'
import { useCallback } from 'react'

export function useDrillState() {
    const [searchParams, setSearchParams] = useSearchParams()

    const symbol = searchParams.get('symbol')

    const drillToSymbol = useCallback((sym: string) => {
        setSearchParams({ symbol: sym }, { replace: false })
    }, [setSearchParams])

    const drillUp = useCallback(() => {
        setSearchParams({}, { replace: false })
    }, [setSearchParams])

    return { symbol, drillToSymbol, drillUp }
}