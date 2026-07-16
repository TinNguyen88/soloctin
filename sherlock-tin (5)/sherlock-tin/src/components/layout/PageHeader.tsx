import { ChevronLeft } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

interface PageHeaderProps {
  title: string
  backTo?: string
}

export function PageHeader({ title, backTo = '/' }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] backdrop-blur">
      <Button asChild variant="ghost" size="icon" className="shrink-0 rounded-full">
        <Link to={backTo} aria-label="Go back">
          <ChevronLeft className="h-6 w-6" />
        </Link>
      </Button>
      <h1 className="truncate text-lg font-semibold text-foreground">{title}</h1>
    </header>
  )
}
