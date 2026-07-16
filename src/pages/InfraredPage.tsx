import { useState } from 'react'
import { Info, Eye } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { CameraStage } from '@/features/camera/CameraStage'
import { DetectionOverlay } from '@/features/camera/DetectionOverlay'
import { ZoomControl } from '@/features/camera/ZoomControl'
import { Slider } from '@/components/ui/slider'
import { useCamera } from '@/hooks/useCamera'
import { useFrameScanner } from '@/hooks/useFrameScanner'

export function InfraredPage() {
  const { videoRef, isReady, error, capabilities, zoom, changeZoom, retry } = useCamera()
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)

  const candidates = useFrameScanner({ videoRef, active: isReady })
  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%)`

  return (
    <AppShell>
      <PageHeader title="Infrared Camera Check" />

      <div className="flex flex-1 flex-col">
        <CameraStage
          videoRef={videoRef}
          isReady={isReady}
          error={error}
          onRetry={retry}
          filterStyle={filterStyle}
          overlay={<DetectionOverlay candidates={candidates} />}
        />

        {!error && (
          <div className="flex flex-col gap-4 bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
            {candidates.length > 0 && (
              <p role="status" className="flex items-center justify-center gap-2 text-center text-sm font-medium text-danger">
                <Eye className="h-4 w-4" aria-hidden="true" />
                {candidates.length} possible suspicious object{candidates.length > 1 ? 's' : ''} detected
              </p>
            )}
            {capabilities.hasZoom && (
              <ZoomControl
                min={capabilities.zoomMin}
                max={capabilities.zoomMax}
                step={capabilities.zoomStep}
                value={zoom}
                onChange={(v) => void changeZoom(v)}
              />
            )}
            <div className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm text-muted">Brightness</span>
              <Slider
                min={50}
                max={200}
                step={5}
                value={[brightness]}
                onValueChange={([v]) => setBrightness(v)}
                aria-label="Brightness"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm text-muted">Contrast</span>
              <Slider
                min={50}
                max={200}
                step={5}
                value={[contrast]}
                onValueChange={([v]) => setContrast(v)}
                aria-label="Contrast"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 border-t border-border p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-muted">
          Turn off the room lights and dim your surroundings. Many hidden cameras use small
          infrared LEDs for night vision, which can appear as a faint glowing dot even when
          invisible to the naked eye. The app continuously scans the live feed for small bright
          points and dark circular shapes while you slowly pan the room - any hit is only ever a
          possible suspicious object, not a confirmed camera.
        </p>
      </div>
    </AppShell>
  )
}
