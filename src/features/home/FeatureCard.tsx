import { memo } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Card } from '@/components/ui/card'

interface FeatureCardProps {
  to: string
  icon: LucideIcon
  title: string
  description: string
}

function FeatureCardComponent({ to, icon: Icon, title, description }: FeatureCardProps) {
  return (
    <Link
      to={to}
      className="rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Card className="flex h-full flex-col gap-3 p-5 transition-colors hover:bg-surface-hover active:bg-surface-hover">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted">{description}</p>
        </div>
      </Card>
    </Link>
  )
}

export const FeatureCard = memo(FeatureCardComponent)
