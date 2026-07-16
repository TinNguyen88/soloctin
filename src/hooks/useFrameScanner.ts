import { useEffect, useRef, useState } from 'react'
import { analyzeFrame } from '@/services/detection'
import type { DetectionCandidate } from '@/types/detection'

const SCAN_INTERVAL_MS = 280 // ~3.5 scans/sec - enough to feel live without draining battery
const ANALYSIS_MAX_DIM = 220 // px - keep the analysis frame small for speed

interface UseFrameScannerOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>
  /** Scanning only runs while true (e.g. camera ready and not reviewing a capture). */
  active: boolean
}

function candidatesEqual(a: DetectionCandidate[], b: DetectionCandidate[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (
      a[i].id !== b[i].id ||
      Math.abs(a[i].x - b[i].x) > 0.005 ||
      Math.abs(a[i].y - b[i].y) > 0.005
    ) {
      return false
    }
  }
  return true
}

/**
 * Continuously analyzes the live camera feed in the background using
 * requestAnimationFrame (which automatically pauses when the tab/page is
 * not visible, unlike setInterval) and a small off-screen canvas that is
 * created once and reused every scan, to avoid per-frame allocation.
 */
export function useFrameScanner({ videoRef, active }: UseFrameScannerOptions) {
  const [candidates, setCandidates] = useState<DetectionCandidate[]>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const lastScanRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const candidatesRef = useRef<DetectionCandidate[]>([])

  useEffect(() => {
    if (!active) {
      setCandidates([])
      candidatesRef.current = []
      return
    }

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas')
    }
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    let cancelled = false

    function tick(timestamp: number) {
      if (cancelled) return
      const video = videoRef.current

      if (video && ctx && video.videoWidth > 0 && timestamp - lastScanRef.current >= SCAN_INTERVAL_MS) {
        lastScanRef.current = timestamp
        const aspect = video.videoWidth / video.videoHeight
        const w = aspect >= 1 ? ANALYSIS_MAX_DIM : Math.round(ANALYSIS_MAX_DIM * aspect)
        const h = aspect >= 1 ? Math.round(ANALYSIS_MAX_DIM / aspect) : ANALYSIS_MAX_DIM
        if (canvas.width !== w) canvas.width = w
        if (canvas.height !== h) canvas.height = h

        try {
          ctx.drawImage(video, 0, 0, w, h)
          const imageData = ctx.getImageData(0, 0, w, h)
          const found = analyzeFrame(imageData)
          if (!candidatesEqual(found, candidatesRef.current)) {
            candidatesRef.current = found
            setCandidates(found)
          }
        } catch {
          // A transient decode/security error on a single frame shouldn't
          // interrupt scanning - just skip this frame and try again.
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [active, videoRef])

  return candidates
}
