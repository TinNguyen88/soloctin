import { useEffect, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

interface SaveToHistoryDialogProps {
  open: boolean
  photo: string | null
  onOpenChange: (open: boolean) => void
  /** Returns false if the record could not actually be saved. */
  onConfirm: (locationName: string, notes: string) => boolean
}

export function SaveToHistoryDialog({
  open,
  photo,
  onOpenChange,
  onConfirm,
}: SaveToHistoryDialogProps) {
  const [locationName, setLocationName] = useState('')
  const [notes, setNotes] = useState('')
  const [saveFailed, setSaveFailed] = useState(false)

  // Each time the dialog opens for a new capture, start from a blank form -
  // otherwise cancelling once and reopening for a different photo would
  // silently reuse the previous location name and notes.
  useEffect(() => {
    if (open) {
      setLocationName('')
      setNotes('')
      setSaveFailed(false)
    }
  }, [open])

  function handleConfirm() {
    const ok = onConfirm(locationName.trim() || 'Untitled location', notes.trim())
    setSaveFailed(!ok)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save to History</DialogTitle>
          <DialogDescription>
            Add a location name and any notes to remember this check.
          </DialogDescription>
        </DialogHeader>

        {photo && (
          <img
            src={photo}
            alt="Captured preview"
            className="mb-4 h-40 w-full rounded-2xl object-cover"
          />
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="location-name">Location</Label>
            <Input
              id="location-name"
              placeholder="e.g. Hotel Room 302"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Anything you noticed…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {saveFailed && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-danger/10 p-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <p className="text-sm text-danger">
              Couldn't save. Your device's storage may be full. Try clearing old history entries
              in Settings, then save again.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button size="lg" onClick={handleConfirm}>
            Save
          </Button>
          <Button size="lg" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
