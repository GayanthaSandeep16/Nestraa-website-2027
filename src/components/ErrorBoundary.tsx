import React from 'react'

type Props = { children: React.ReactNode }
type State = { hasError: boolean; error?: Error }

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: any) {
    // You could log to monitoring here
    // console.error('ErrorBoundary caught', error, info)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined })
    // Try a hard reload which may retry network calls
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 p-4">
          <div className="max-w-lg">
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="mb-4">The app encountered an error while loading backend functions.</p>
            <div className="flex gap-3">
              <button onClick={this.handleRetry} className="px-4 py-2 bg-indigo-600 rounded">Retry</button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
