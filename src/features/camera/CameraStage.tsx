import type { ReactNode, RefObject } from 'react'
import { CameraPreview } from '@/components/common/CameraPreview'
import { ErrorBanner } from '@/components/common/ErrorBanner'
import type { CameraError } from '@/types/camera'

interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement | null>
  isReady: boolean
  error: CameraError | null
  onRetry: () => void
  filterStyle?: string
  /** Extra overlay content rendered above the video, e.g. a crosshair. */
  overlay?: ReactNode
}

/**
 * The live camera surface shared by every feature that shows a video feed.
 * Handles the three states every camera view needs: loading, error (with
 * retry), and ready - so each feature only has to describe what sits on
 * top of the video (if anything).
 */
export function CameraStage({
  videoRef,
  isReady,
  error,
  onRetry,
  filterStyle,
  overlay,
}: CameraStageProps) {
  if (error) {
    return (
      <div className="p-6">
        <ErrorBanner message={error.message} onRetry={onRetry} />
      </div>
    )
  }

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      <CameraPreview videoRef={videoRef} filterStyle={filterStyle} />
      {isReady && overlay}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center text-muted">
          Starting camera…
        </div>
      )}
    </div>
  )
}
