import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Crosshair } from '@/components/common/Crosshair'
import { CameraStage } from '@/features/camera/CameraStage'
import { DetectionOverlay } from '@/features/camera/DetectionOverlay'
import { LensScanControls } from '@/features/lens-scan/LensScanControls'
import { CapturedFrameView } from '@/features/lens-scan/CapturedFrameView'
import { SaveToHistoryDialog } from '@/features/history/SaveToHistoryDialog'
import { useCamera } from '@/hooks/useCamera'
import { useFrameScanner } from '@/hooks/useFrameScanner'
import { useHistoryStore } from '@/stores/historyStore'
import type { MarkedSpot } from '@/types/camera'

export function LensScanPage() {
  const navigate = useNavigate()
  const camera = useCamera()
  const { setTrackEnabled } = camera
  const addRecord = useHistoryStore((s) => s.addRecord)

  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [savedSpots, setSavedSpots] = useState<MarkedSpot[]>([])

  const isLive = camera.isReady && !capturedPhoto
  const candidates = useFrameScanner({ videoRef: camera.videoRef, active: isLive })

  // Pause the underlying video track (not the whole stream) while the
  // user is reviewing a captured frame - avoids burning battery decoding
  // a live feed nobody can see, without paying the cost of re-acquiring
  // the camera on every retake.
  useEffect(() => {
    setTrackEnabled(!capturedPhoto)
  }, [capturedPhoto, setTrackEnabled])

  function handleCapture() {
    const video = camera.videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Carry over whatever the real-time scanner had already found at the
    // moment of capture, so the user doesn't lose that signal once the
    // live feed freezes.
    const autoSpots: MarkedSpot[] = candidates.map((c) => ({
      id: c.id,
      x: Math.max(0, c.x - c.radius),
      y: Math.max(0, c.y - c.radius),
      width: c.radius * 2,
      height: c.radius * 2,
      source: 'auto',
      confidence: c.confidence,
    }))
    setSavedSpots(autoSpots)
    setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.85))
  }

  function handleSaveRequest(spots: MarkedSpot[]) {
    setSavedSpots(spots)
    setDialogOpen(true)
  }

  function handleConfirmSave(locationName: string, notes: string): boolean {
    if (!capturedPhoto) return false
    const autoCount = savedSpots.filter((s) => s.source === 'auto').length
    const manualCount = savedSpots.length - autoCount
    const parts: string[] = []
    if (autoCount > 0) parts.push(`${autoCount} possible suspicious object${autoCount > 1 ? 's' : ''} auto-detected`)
    if (manualCount > 0) parts.push(`${manualCount} manually marked`)
    const spotsNote = parts.length > 0 ? `${parts.join(', ')}. ` : ''

    const saved = addRecord({
      locationName,
      photo: capturedPhoto,
      notes: `${spotsNote}${notes}`.trim(),
    })
    if (saved) {
      setDialogOpen(false)
      setCapturedPhoto(null)
      setSavedSpots([])
      void navigate({ to: '/history' })
    }
    return saved
  }

  return (
    <AppShell>
      <PageHeader title="Lens Reflection Scan" />

      {/* The live camera stays mounted for the whole page - retaking a
          photo only clears local state, it never re-acquires the camera. */}
      <div className="relative flex flex-1 flex-col">
        <CameraStage
          videoRef={camera.videoRef}
          isReady={camera.isReady}
          error={camera.error}
          onRetry={camera.retry}
          overlay={
            <>
              <Crosshair />
              <DetectionOverlay candidates={candidates} />
            </>
          }
        />

        {capturedPhoto && (
          <div className="absolute inset-0 z-10 flex flex-col">
            <CapturedFrameView
              photo={capturedPhoto}
              initialSpots={savedSpots}
              onRetake={() => setCapturedPhoto(null)}
              onSave={handleSaveRequest}
            />
          </div>
        )}
      </div>

      {!capturedPhoto && !camera.error && (
        <LensScanControls camera={camera} candidateCount={candidates.length} onCapture={handleCapture} />
      )}

      <SaveToHistoryDialog
        open={dialogOpen}
        photo={capturedPhoto}
        onOpenChange={setDialogOpen}
        onConfirm={handleConfirmSave}
      />
    </AppShell>
  )
}
