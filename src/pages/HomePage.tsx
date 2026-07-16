import { Link } from '@tanstack/react-router'
import { ScanLine, Radio, ListChecks, History, Settings, ShieldCheck } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { FeatureCard } from '@/features/home/FeatureCard'

export function HomePage() {
  return (
    <AppShell>
      <div className="flex items-center justify-end px-3 pb-1 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <Button asChild variant="ghost" size="icon" className="rounded-full text-muted hover:text-foreground">
          <Link to="/settings" aria-label="Settings">
            <Settings className="h-6 w-6" />
          </Link>
        </Button>
      </div>

      <div className="flex flex-1 flex-col px-6 pb-8 pt-4">
        <div className="flex flex-col items-center gap-3 pb-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/15 text-accent">
            <ShieldCheck className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Sherlock Tin</h1>
          <p className="text-base text-muted">Protect Your Privacy</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FeatureCard
            to="/lens-scan"
            icon={ScanLine}
            title="Lens Reflection Scan"
            description="Spot possible reflective camera lenses."
          />
          <FeatureCard
            to="/infrared"
            icon={Radio}
            title="Infrared Camera Check"
            description="Look for infrared LED glow in the dark."
          />
          <FeatureCard
            to="/checklist"
            icon={ListChecks}
            title="Privacy Checklist"
            description="Check common hiding spots room by room."
          />
          <FeatureCard
            to="/history"
            icon={History}
            title="History"
            description="Review your saved inspection records."
          />
        </div>
      </div>

      <footer className="px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] text-center text-sm text-muted">
        Created by Nguyen Trung Tin
      </footer>
    </AppShell>
  )
}
