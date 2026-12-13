import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ConvexProvider } from 'convex/react'
import { convexClient } from './convexClient'
import ErrorBoundary from './components/ErrorBoundary'
import { initSmoothScroll } from './lib/smoothScroll'
import './index.css'

initSmoothScroll()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConvexProvider client={convexClient}>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ConvexProvider>
  </React.StrictMode>
)
