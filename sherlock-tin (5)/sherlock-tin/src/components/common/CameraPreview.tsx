import type { RefObject } from 'react'
import { cn } from '@/utils/cn'

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>
  className?: string
  filterStyle?: string
}

/**
 * Renders with `object-contain` (not `object-cover`) deliberately: any
 * detection overlay drawn on top computes its coordinates from the full,
 * uncropped video frame. `object-cover` would crop part of that frame
 * out of view, which would make overlay markers land in the wrong place
 * relative to what's actually visible. Showing the whole frame (with
 * letterboxing if the aspect ratios differ) keeps every marker accurate.
 */
export function CameraPreview({ videoRef, className, filterStyle }: CameraPreviewProps) {
  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden="true"
      className={cn('h-full w-full object-contain', className)}
      style={filterStyle ? { filter: filterStyle } : undefined}
    />
  )
}
