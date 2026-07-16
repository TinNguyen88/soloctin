import { useCallback, useEffect, useRef, useState } from 'react'
import {
  applyTorchConstraint,
  applyZoomConstraint,
  getCameraCapabilities,
  startCameraStream,
  stopCameraStream,
} from '@/services/camera'
import type { CameraCapabilitiesInfo, CameraError } from '@/types/camera'

export interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>
  isReady: boolean
  error: CameraError | null
  capabilities: CameraCapabilitiesInfo
  torchOn: boolean
  zoom: number
  toggleTorch: () => Promise<void>
  changeZoom: (value: number) => Promise<void>
  retry: () => void
  /** Enables/disables the video track in place - much cheaper than
   *  stopping and re-acquiring the camera, useful for pausing decode work
   *  while the user is reviewing a still frame rather than the live feed. */
  setTrackEnabled: (enabled: boolean) => void
}

const DEFAULT_CAPABILITIES: CameraCapabilitiesInfo = {
  hasTorch: false,
  hasZoom: false,
  zoomMin: 1,
  zoomMax: 1,
  zoomStep: 1,
}

/**
 * Owns a single camera stream for as long as the calling component stays
 * mounted. Callers that need to show two different UI states for the same
 * live camera (e.g. "live" vs "reviewing a capture") should call this hook
 * once in a shared parent and pass the result down, rather than mounting
 * it in multiple places - re-mounting re-acquires the camera hardware,
 * which is slow and causes a visible flicker.
 */
export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<CameraError | null>(null)
  const [capabilities, setCapabilities] = useState<CameraCapabilitiesInfo>(DEFAULT_CAPABILITIES)
  const [torchOn, setTorchOn] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const videoEl = videoRef.current

    async function init() {
      setError(null)
      setIsReady(false)
      setTorchOn(false)
      setCapabilities(DEFAULT_CAPABILITIES)
      try {
        const stream = await startCameraStream()
        if (cancelled) {
          stopCameraStream(stream)
          return
        }
        streamRef.current = stream
        if (videoEl) {
          videoEl.srcObject = stream
          await videoEl.play().catch(() => {
            // Autoplay can be rejected on some browsers; the video will
            // still render once the user interacts with the page.
          })
        }
        const caps = getCameraCapabilities(stream)
        setCapabilities(caps)
        setZoom(caps.hasZoom ? caps.zoomMin : 1)
        setIsReady(true)
      } catch (err) {
        if (!cancelled) {
          setError(err as CameraError)
        }
      }
    }

    void init()

    return () => {
      cancelled = true
      stopCameraStream(streamRef.current)
      streamRef.current = null
      if (videoEl) {
        videoEl.srcObject = null
      }
    }
  }, [attempt])

  const toggleTorch = useCallback(async () => {
    if (!streamRef.current || !capabilities.hasTorch) return
    const next = !torchOn
    const ok = await applyTorchConstraint(streamRef.current, next)
    if (ok) setTorchOn(next)
  }, [capabilities.hasTorch, torchOn])

  const changeZoom = useCallback(
    async (value: number) => {
      if (!streamRef.current || !capabilities.hasZoom) return
      const ok = await applyZoomConstraint(streamRef.current, value)
      if (ok) setZoom(value)
    },
    [capabilities.hasZoom]
  )

  const retry = useCallback(() => {
    setAttempt((n) => n + 1)
  }, [])

  const setTrackEnabled = useCallback((enabled: boolean) => {
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = enabled
    })
  }, [])

  return {
    videoRef,
    isReady,
    error,
    capabilities,
    torchOn,
    zoom,
    toggleTorch,
    changeZoom,
    retry,
    setTrackEnabled,
  }
}
