import { useState } from 'react'
import { memo } from 'react'
import { Trash2, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { formatDateTime } from '@/utils/date'
import type { HistoryRecord } from '@/types/history'

interface HistoryItemCardProps {
  record: HistoryRecord
  onDelete: (id: string) => void
}

function HistoryItemCardComponent({ record, onDelete }: HistoryItemCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <Card className="flex gap-4 p-4">
      <img
        src={record.photo}
        alt={`Saved scan at ${record.locationName}`}
        loading="lazy"
        className="h-20 w-20 shrink-0 rounded-2xl object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-1 text-base font-semibold text-foreground">
          <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span className="truncate">{record.locationName}</span>
        </div>
        <span className="text-xs text-muted">{formatDateTime(record.date)}</span>
        {record.notes && <p className="line-clamp-2 text-sm text-muted">{record.notes}</p>}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 text-danger hover:bg-danger/10"
        onClick={() => setConfirmOpen(true)}
        aria-label={`Delete record for ${record.locationName}`}
      >
        <Trash2 className="h-5 w-5" />
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this record?"
        description="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => onDelete(record.id)}
      />
    </Card>
  )
}

export const HistoryItemCard = memo(HistoryItemCardComponent)
