import { useState } from 'react'
import { Info, Trash2, ChevronRight } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useHistoryStore } from '@/stores/historyStore'

export function SettingsPage() {
  const clearHistory = useHistoryStore((s) => s.clearHistory)
  const recordCount = useHistoryStore((s) => s.records.length)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <AppShell>
      <PageHeader title="Settings" />
      <div className="flex flex-col gap-4 p-5">
        <Link to="/about" className="rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Card className="flex items-center gap-4 p-5 hover:bg-surface-hover">
            <Info className="h-6 w-6 text-accent" aria-hidden="true" />
            <span className="flex-1 text-base font-medium text-foreground">About</span>
            <ChevronRight className="h-5 w-5 text-muted" aria-hidden="true" />
          </Card>
        </Link>

        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4">
            <Trash2 className="h-6 w-6 text-danger" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="text-base font-medium text-foreground">Clear History</span>
              <span className="text-sm text-muted">
                {recordCount} record{recordCount === 1 ? '' : 's'} stored on this device
              </span>
            </div>
          </div>
          <Button
            variant="danger"
            size="lg"
            disabled={recordCount === 0}
            onClick={() => setConfirmOpen(true)}
          >
            Clear History
          </Button>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Clear all history?"
        description={`This will permanently delete all ${recordCount} saved records on this device. This cannot be undone.`}
        confirmLabel="Clear History"
        onConfirm={clearHistory}
      />
    </AppShell>
  )
}
