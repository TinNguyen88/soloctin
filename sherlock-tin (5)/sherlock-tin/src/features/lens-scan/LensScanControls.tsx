import { Flashlight, FlashlightOff, Circle, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ZoomControl } from '@/features/camera/ZoomControl'
import type { UseCameraResult } from '@/hooks/useCamera'

interface LensScanControlsProps {
  camera: UseCameraResult
  candidateCount: number
  onCapture: () => void
}

export function LensScanControls({ camera, candidateCount, onCapture }: LensScanControlsProps) {
  const { isReady, capabilities, torchOn, zoom, toggleTorch, changeZoom } = camera

  return (
    <div className="flex flex-col gap-4 bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
      {candidateCount > 0 ? (
        <p role="status" className="flex items-center justify-center gap-2 text-center text-sm font-medium text-danger">
          <Eye className="h-4 w-4" aria-hidden="true" />
          {candidateCount} possible suspicious object{candidateCount > 1 ? 's' : ''} detected
        </p>
      ) : (
        <p className="text-center text-sm text-muted">
          Center the crosshair on a suspected object and hold steady. Small, bright reflective
          points or small dark circular shapes may indicate a possible suspicious object.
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

      <div className="flex items-center justify-center gap-6">
        {capabilities.hasTorch && (
          <Button
            variant="secondary"
            size="icon"
            onClick={() => void toggleTorch()}
            aria-label={torchOn ? 'Turn off flashlight' : 'Turn on flashlight'}
          >
            {torchOn ? <Flashlight className="h-6 w-6" /> : <FlashlightOff className="h-6 w-6" />}
          </Button>
        )}
        <Button
          size="icon"
          className="h-16 w-16 rounded-full"
          onClick={onCapture}
          disabled={!isReady}
          aria-label="Capture image"
        >
          <Circle className="h-8 w-8" fill="currentColor" />
        </Button>
      </div>
    </div>
  )
}
