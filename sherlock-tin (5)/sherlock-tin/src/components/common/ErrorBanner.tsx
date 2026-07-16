import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorBannerProps {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-surface p-8 text-center"
    >
      <AlertCircle className="h-10 w-10 text-danger" />
      <p className="text-base text-foreground">{message}</p>
      {onRetry && (
        <Button size="md" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  )
}
