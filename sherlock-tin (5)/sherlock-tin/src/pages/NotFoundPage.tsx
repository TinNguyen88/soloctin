import { Link } from '@tanstack/react-router'
import { Compass } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <AppShell>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <Compass className="h-10 w-10 text-muted" />
        <h1 className="text-xl font-semibold text-foreground">Page not found</h1>
        <Button asChild size="lg">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </AppShell>
  )
}
