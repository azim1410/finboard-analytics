import { Component, type ReactNode } from 'react'

interface Props {
    children: ReactNode
    fallback?: ReactNode
    onRetry?: () => void
}

interface State {
    hasError: boolean
    message: string
}

export default class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props)
        this.state = { hasError: false, message: '' }
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, message: error.message }
    }

    handleRetry = () => {
        this.setState({ hasError: false, message: '' })
        this.props.onRetry?.()
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback

            return (
                <div className="flex flex-col items-center justify-center h-full gap-3 p-4">
                    <p className="text-sm text-slate-400 text-center">
                        {this.state.message || 'Something went wrong'}
                    </p>
                    <button
                        onClick={this.handleRetry}
                        className="px-3 py-1.5 text-xs rounded border border-slate-600
                       text-slate-300 hover:bg-slate-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}