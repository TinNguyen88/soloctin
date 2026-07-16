import type {
  CameraCapabilitiesInfo,
  CameraError,
  ExtendedMediaTrackCapabilities,
  ExtendedMediaTrackConstraintSet,
} from '@/types/camera'

const DEFAULT_CAPABILITIES: CameraCapabilitiesInfo = {
  hasTorch: false,
  hasZoom: false,
  zoomMin: 1,
  zoomMax: 1,
  zoomStep: 1,
}

export function classifyCameraError(err: unknown): CameraError {
  if (err instanceof DOMException) {
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      return {
        reason: 'permission-denied',
        message: 'Camera access was denied. Please allow camera permission to use this feature.',
      }
    }
    if (
      err.name === 'NotFoundError' ||
      err.name === 'OverconstrainedError' ||
      err.name === 'NotReadableError'
    ) {
      return {
        reason: 'unavailable',
        message: 'No camera could be accessed on this device right now.',
      }
    }
    if (err.name === 'SecurityError') {
      return {
        reason: 'unavailable',
        message: 'Camera access requires a secure connection (HTTPS).',
      }
    }
  }
  return {
    reason: 'unknown',
    message: 'Something went wrong while starting the camera.',
  }
}

export async function startCameraStream(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    const error: CameraError = {
      reason: 'unavailable',
      message: 'This browser does not support camera access.',
    }
    throw error
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    })
  } catch (err) {
    throw classifyCameraError(err)
  }
}

export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return
  for (const track of stream.getTracks()) {
    track.stop()
  }
}

export function getCameraCapabilities(stream: MediaStream): CameraCapabilitiesInfo {
  const track = stream.getVideoTracks()[0]
  if (!track?.getCapabilities) return DEFAULT_CAPABILITIES

  let caps: ExtendedMediaTrackCapabilities
  try {
    caps = track.getCapabilities() as ExtendedMediaTrackCapabilities
  } catch {
    return DEFAULT_CAPABILITIES
  }

  const hasTorch = caps.torch === true
  const zoomCap = caps.zoom

  if (typeof zoomCap === 'object' && zoomCap !== null && zoomCap.max > zoomCap.min) {
    return {
      hasTorch,
      hasZoom: true,
      zoomMin: zoomCap.min,
      zoomMax: zoomCap.max,
      zoomStep: zoomCap.step ?? 0.1,
    }
  }

  return { ...DEFAULT_CAPABILITIES, hasTorch }
}

export async function applyTorchConstraint(stream: MediaStream, on: boolean): Promise<boolean> {
  const track = stream.getVideoTracks()[0]
  if (!track) return false
  try {
    const constraint: ExtendedMediaTrackConstraintSet = { torch: on }
    await track.applyConstraints({ advanced: [constraint] })
    return true
  } catch {
    return false
  }
}

export async function applyZoomConstraint(stream: MediaStream, value: number): Promise<boolean> {
  const track = stream.getVideoTracks()[0]
  if (!track) return false
  try {
    const constraint: ExtendedMediaTrackConstraintSet = { zoom: value }
    await track.applyConstraints({ advanced: [constraint] })
    return true
  } catch {
    return false
  }
}
