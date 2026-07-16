export type DetectionMethod = 'bright-spot' | 'dark-circular'

/**
 * A region flagged by real-time pixel analysis of the live camera feed.
 * Coordinates and radius are normalized (0-1) relative to the analyzed
 * frame, so they can be positioned as an overlay regardless of the
 * video's actual rendered size.
 *
 * `confidence` is a heuristic score (0-1) derived from how strongly the
 * region matches the pattern the method looks for. It is never a claim
 * that a hidden camera is present - the UI must always present this as
 * "possible suspicious object," never a confirmed detection.
 */
export interface DetectionCandidate {
  id: string
  method: DetectionMethod
  x: number
  y: number
  radius: number
  confidence: number
}
