import { ShieldCheck, Lock, CloudOff, Ban } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/card'

const PRIVACY_POINTS = [
  { icon: Lock, text: 'No Login' },
  { icon: CloudOff, text: 'No Cloud' },
  { icon: Ban, text: 'No Ads' },
]

export function AboutPage() {
  return (
    <AppShell>
      <PageHeader title="About" backTo="/settings" />
      <div className="flex flex-col items-center gap-6 p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/15 text-accent">
          <ShieldCheck className="h-10 w-10" />
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <h2 className="text-2xl font-bold text-foreground">Sherlock Tin</h2>
          <p className="text-sm text-muted">Version 1.0.0</p>
          <p className="text-sm text-muted">Created by Nguyen Trung Tin</p>
        </div>

        <Card className="w-full p-5">
          <p className="mb-4 text-center text-base font-medium text-foreground">Privacy First</p>
          <div className="flex flex-col gap-3">
            {PRIVACY_POINTS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-accent" />
                <span className="text-base text-foreground">{text}</span>
              </div>
            ))}
          </div>
        </Card>

        <p className="max-w-xs text-center text-sm text-muted">
          Everything stays on your device. Sherlock Tin never uploads your photos, checklist, or
          history to any server.
        </p>
      </div>
    </AppShell>
  )
}
