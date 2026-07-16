import { History as HistoryIcon } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { HistoryItemCard } from '@/features/history/HistoryItemCard'
import { useHistoryStore } from '@/stores/historyStore'

export function HistoryPage() {
  const records = useHistoryStore((s) => s.records)
  const deleteRecord = useHistoryStore((s) => s.deleteRecord)

  return (
    <AppShell>
      <PageHeader title="History" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        {records.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
            <HistoryIcon className="h-10 w-10 text-muted" />
            <p className="text-base text-muted">No records yet.</p>
            <p className="max-w-xs text-sm text-muted">
              Records you save from Lens Reflection Scan will show up here.
            </p>
          </div>
        ) : (
          records.map((record) => (
            <HistoryItemCard key={record.id} record={record} onDelete={deleteRecord} />
          ))
        )}
      </div>
    </AppShell>
  )
}
