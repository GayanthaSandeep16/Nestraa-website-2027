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

  handleUseLocal = () => {
    try {
      localStorage.setItem('USE_LOCAL_DATA', '1')
    } catch (e) {}
    window.location.reload()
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
              <button onClick={this.handleUseLocal} className="px-4 py-2 bg-slate-700 rounded">Use Local Mode</button>
            </div>
            <p className="mt-4 text-sm text-slate-400">Selecting "Use Local Mode" will load local seed data and bypass Convex for development.</p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
