import { RouterProvider } from '@tanstack/react-router'
import { ErrorBoundary } from '@/components/layout/ErrorBoundary'
import { router } from '@/router'

function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  )
}

export default App
