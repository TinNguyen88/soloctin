export type CameraErrorReason = 'permission-denied' | 'unavailable' | 'unknown'

export interface CameraError {
  reason: CameraErrorReason
  message: string
}

export interface CameraCapabilitiesInfo {
  hasTorch: boolean
  hasZoom: boolean
  zoomMin: number
  zoomMax: number
  zoomStep: number
}

/** A user-marked or auto-detected rectangle on a frame, in normalized 0-1 coordinates. */
export interface MarkedSpot {
  id: string
  x: number
  y: number
  width: number
  height: number
  source: 'auto' | 'manual'
  /** Only present for auto-detected spots. */
  confidence?: number
}

/**
 * Torch and zoom are real capabilities exposed by browsers on supported
 * devices, but they are not part of the standard TypeScript DOM lib types.
 * These extended interfaces describe the additional fields safely, in one
 * shared place instead of being redeclared wherever they're needed.
 */
export interface ExtendedMediaTrackCapabilities extends MediaTrackCapabilities {
  torch?: boolean
  zoom?: { min: number; max: number; step: number } | boolean
}

export interface ExtendedMediaTrackConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean
  zoom?: number
}
