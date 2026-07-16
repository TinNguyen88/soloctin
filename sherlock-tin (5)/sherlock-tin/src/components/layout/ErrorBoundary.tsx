import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Logged for local debugging only; nothing is sent anywhere.
    console.error('Sherlock Tin encountered an error:', error, info)
  }

  handleReload = () => {
    this.setState({ hasError: false })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-danger" />
          <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
          <p className="max-w-sm text-muted">
            Sherlock Tin ran into an unexpected problem. Your data on this device is safe.
          </p>
          <Button size="lg" onClick={this.handleReload}>
            Go back home
          </Button>
        </div>
      )
    }
    return this.props.children
  }
}
