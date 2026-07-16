import { useRef, useState, type MouseEvent } from 'react'
import { RotateCcw, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { generateId } from '@/utils/id'
import type { MarkedSpot } from '@/types/camera'

interface CapturedFrameViewProps {
  photo: string
  /** Spots already found by real-time detection at the moment of capture. */
  initialSpots: MarkedSpot[]
  onRetake: () => void
  onSave: (markedSpots: MarkedSpot[]) => void
}

const MARK_SIZE = 0.08 // normalized (0-1) width/height of a manually-added marker

export function CapturedFrameView({
  photo,
  initialSpots,
  onRetake,
  onSave,
}: CapturedFrameViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [spots, setSpots] = useState<MarkedSpot[]>(initialSpots)

  function handleTap(e: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    const spot: MarkedSpot = {
      id: generateId(),
      x: Math.min(Math.max(x - MARK_SIZE / 2, 0), 1 - MARK_SIZE),
      y: Math.min(Math.max(y - MARK_SIZE / 2, 0), 1 - MARK_SIZE),
      width: MARK_SIZE,
      height: MARK_SIZE,
      source: 'manual',
    }
    setSpots((prev) => [...prev, spot])
  }

  function removeSpot(id: string) {
    setSpots((prev) => prev.filter((s) => s.id !== id))
  }

  const autoCount = spots.filter((s) => s.source === 'auto').length
  const manualCount = spots.length - autoCount

  return (
    <div className="flex flex-1 flex-col">
      <div
        ref={containerRef}
        onClick={handleTap}
        className="relative flex-1 cursor-crosshair touch-manipulation overflow-hidden bg-black"
      >
        <img src={photo} alt="Captured frame for review" className="h-full w-full object-contain" />
        {spots.map((spot, index) => (
          <button
            key={spot.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              removeSpot(spot.id)
            }}
            className="absolute rounded-full border-2"
            style={{
              left: `${spot.x * 100}%`,
              top: `${spot.y * 100}%`,
              width: `${spot.width * 100}%`,
              height: `${spot.height * 100}%`,
              borderColor: spot.source === 'auto' ? '#ffd23f' : '#ff453a',
              backgroundColor: spot.source === 'auto' ? 'rgba(255,210,63,0.12)' : 'rgba(255,69,58,0.12)',
            }}
            aria-label={`Remove mark ${index + 1}`}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <p className="text-center text-sm text-muted">
          Tap the image to mark a possible suspicious object. Tap a mark again to remove it.
        </p>
        {spots.length > 0 && (
          <p className="flex items-center justify-center gap-1 text-center text-sm text-danger">
            <Trash2 className="h-4 w-4" />
            {autoCount > 0 && `${autoCount} auto-detected`}
            {autoCount > 0 && manualCount > 0 && ' + '}
            {manualCount > 0 && `${manualCount} manually marked`}
          </p>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" size="lg" className="flex-1" onClick={onRetake}>
            <RotateCcw className="h-5 w-5" /> Retake
          </Button>
          <Button size="lg" className="flex-1" onClick={() => onSave(spots)}>
            <Save className="h-5 w-5" /> Save
          </Button>
        </div>
      </div>
    </div>
  )
}
