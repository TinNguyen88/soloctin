import type { DetectionCandidate, DetectionMethod } from '@/types/detection'

/**
 * Real-time hidden-camera candidate detection, run directly on pixels
 * from the live camera feed. There is no mocked or randomized output
 * here - every candidate returned is derived from actual brightness and
 * contrast measurements of the current frame.
 *
 * Two independent, classical (non-ML) signals are combined:
 *
 * 1. Bright-spot / lens-glint detection - a small glass lens catches
 *    light (flash, flashlight, ambient IR illuminator) as a small,
 *    compact, near-white highlight. This is the same principle every
 *    consumer "hidden camera detector" app uses, and is most effective
 *    with the room darkened and the flashlight or an IR source on.
 *
 * 2. Dark-circular-blob detection - a camera lens aperture reads as a
 *    small, roughly circular region distinctly darker than its immediate
 *    surroundings, similar to how a pupil stands out against the iris.
 *    This works in normal ambient light and does not need the flash.
 *
 * We do not use a pretrained ML model (e.g. ML Kit / MediaPipe) because
 * no public model exists for "detect a hidden camera lens" - running one
 * of those SDKs here would add multiple megabytes of download for a task
 * they were never trained on, which would not make results more accurate,
 * only slower and heavier. These two lightweight, inspectable heuristics
 * are the same category of signal real detector hardware/apps rely on.
 *
 * Every candidate is a probabilistic signal, never a confirmed detection.
 * Callers must always present results as "possible suspicious object."
 */

const CELL_SIZE = 6 // px, per analysis-grid cell (before downscale factor)
const RING_RADIUS = 2 // cells, for local-contrast comparison

interface GridCell {
  avgLuminance: number
  avgSpread: number
}

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function buildGrid(imageData: ImageData): { cells: GridCell[]; cols: number; rows: number } {
  const { data, width, height } = imageData
  const cols = Math.max(1, Math.floor(width / CELL_SIZE))
  const rows = Math.max(1, Math.floor(height / CELL_SIZE))
  const cells: GridCell[] = new Array(cols * rows)

  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let lumSum = 0
      let spreadSum = 0
      let samples = 0
      const startX = cx * CELL_SIZE
      const startY = cy * CELL_SIZE
      for (let y = startY; y < startY + CELL_SIZE && y < height; y += 2) {
        for (let x = startX; x < startX + CELL_SIZE && x < width; x += 2) {
          const i = (y * width + x) * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          lumSum += luminance(r, g, b)
          spreadSum += Math.max(r, g, b) - Math.min(r, g, b)
          samples++
        }
      }
      cells[cy * cols + cx] = {
        avgLuminance: samples > 0 ? lumSum / samples : 0,
        avgSpread: samples > 0 ? spreadSum / samples : 0,
      }
    }
  }

  return { cells, cols, rows }
}

interface CellBlob {
  minCx: number
  maxCx: number
  minCy: number
  maxCy: number
  cellCount: number
  scoreSum: number
}

/** Flood-fills connected cells matching `isMatch` into blobs. */
function extractBlobs(
  cols: number,
  rows: number,
  isMatch: (cx: number, cy: number) => number | null
): CellBlob[] {
  const visited = new Uint8Array(cols * rows)
  const blobs: CellBlob[] = []

  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      const idx = cy * cols + cx
      if (visited[idx]) continue
      const score = isMatch(cx, cy)
      if (score === null) {
        visited[idx] = 1
        continue
      }

      // BFS flood fill over 4-connected matching neighbors.
      const blob: CellBlob = {
        minCx: cx,
        maxCx: cx,
        minCy: cy,
        maxCy: cy,
        cellCount: 0,
        scoreSum: 0,
      }
      const stack: Array<[number, number]> = [[cx, cy]]
      visited[idx] = 1

      while (stack.length > 0) {
        const next = stack.pop()
        if (!next) break
        const [nx, ny] = next
        const nScore = isMatch(nx, ny)
        if (nScore === null) continue

        blob.minCx = Math.min(blob.minCx, nx)
        blob.maxCx = Math.max(blob.maxCx, nx)
        blob.minCy = Math.min(blob.minCy, ny)
        blob.maxCy = Math.max(blob.maxCy, ny)
        blob.cellCount++
        blob.scoreSum += nScore

        const neighbors: Array<[number, number]> = [
          [nx + 1, ny],
          [nx - 1, ny],
          [nx, ny + 1],
          [nx, ny - 1],
        ]
        for (const [ax, ay] of neighbors) {
          if (ax < 0 || ay < 0 || ax >= cols || ay >= rows) continue
          const aIdx = ay * cols + ax
          if (visited[aIdx]) continue
          visited[aIdx] = 1
          stack.push([ax, ay])
        }
      }

      blobs.push(blob)
    }
  }

  return blobs
}

function blobToCandidate(
  blob: CellBlob,
  cols: number,
  rows: number,
  method: DetectionMethod,
  confidence: number
): DetectionCandidate {
  const boxW = blob.maxCx - blob.minCx + 1
  const boxH = blob.maxCy - blob.minCy + 1
  const centerCx = blob.minCx + boxW / 2
  const centerCy = blob.minCy + boxH / 2
  return {
    id: `${method}-${blob.minCx}-${blob.minCy}-${blob.maxCx}-${blob.maxCy}`,
    method,
    x: centerCx / cols,
    y: centerCy / rows,
    radius: Math.max(boxW / cols, boxH / rows) / 2,
    confidence,
  }
}

function detectBrightSpotBlobs(
  cells: GridCell[],
  cols: number,
  rows: number
): DetectionCandidate[] {
  const isHot = (cx: number, cy: number): number | null => {
    const cell = cells[cy * cols + cx]
    if (!cell) return null
    if (cell.avgLuminance > 222 && cell.avgSpread < 45) {
      return cell.avgLuminance
    }
    return null
  }

  const blobs = extractBlobs(cols, rows, isHot)
  const candidates: DetectionCandidate[] = []
  const frameCells = cols * rows

  for (const blob of blobs) {
    const boxW = blob.maxCx - blob.minCx + 1
    const boxH = blob.maxCy - blob.minCy + 1
    const areaRatio = (boxW * boxH) / frameCells
    // Reject specks too small to be reliable signal, and broad areas too
    // large to be a lens glint (window glare, a lamp, a bright wall).
    if (areaRatio < 0.0006 || areaRatio > 0.05) continue

    const compactness = Math.min(boxW, boxH) / Math.max(boxW, boxH)
    const fillRatio = blob.cellCount / (boxW * boxH)
    const avgLum = blob.scoreSum / blob.cellCount
    const brightnessScore = clamp01((avgLum - 222) / 33)
    const confidence = clamp01(compactness * 0.35 + fillRatio * 0.35 + brightnessScore * 0.3)

    if (confidence < 0.4) continue
    candidates.push(blobToCandidate(blob, cols, rows, 'bright-spot', confidence))
  }

  return candidates
}

function detectDarkCircularBlobs(
  cells: GridCell[],
  cols: number,
  rows: number
): DetectionCandidate[] {
  function ringAverage(cx: number, cy: number): number | null {
    let sum = 0
    let count = 0
    for (let dy = -RING_RADIUS; dy <= RING_RADIUS; dy++) {
      for (let dx = -RING_RADIUS; dx <= RING_RADIUS; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        if (dist !== RING_RADIUS) continue // only the outer ring, not the center
        const nx = cx + dx
        const ny = cy + dy
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
        sum += cells[ny * cols + nx].avgLuminance
        count++
      }
    }
    return count > 0 ? sum / count : null
  }

  const isDarkCandidate = (cx: number, cy: number): number | null => {
    if (cx < RING_RADIUS || cy < RING_RADIUS || cx >= cols - RING_RADIUS || cy >= rows - RING_RADIUS) {
      return null
    }
    const cell = cells[cy * cols + cx]
    const surrounding = ringAverage(cx, cy)
    if (surrounding === null) return null
    const delta = surrounding - cell.avgLuminance
    // The candidate cell must be meaningfully darker than its immediate
    // surroundings, and the surroundings must not themselves be near-
    // black (a dark room/shadow would otherwise match everywhere).
    if (delta > 32 && surrounding > 40) {
      return delta
    }
    return null
  }

  const blobs = extractBlobs(cols, rows, isDarkCandidate)
  const candidates: DetectionCandidate[] = []
  const frameCells = cols * rows

  for (const blob of blobs) {
    const boxW = blob.maxCx - blob.minCx + 1
    const boxH = blob.maxCy - blob.minCy + 1
    const areaRatio = (boxW * boxH) / frameCells
    // A lens reads as a small, roughly circular dark region - reject
    // specks and reject large dark areas (shadows, dark furniture).
    if (areaRatio < 0.0004 || areaRatio > 0.02) continue

    const compactness = Math.min(boxW, boxH) / Math.max(boxW, boxH)
    if (compactness < 0.55) continue // reject elongated shapes (shadows, edges, cables)

    const fillRatio = blob.cellCount / (boxW * boxH)
    const avgDelta = blob.scoreSum / blob.cellCount
    const darknessScore = clamp01(avgDelta / 80)
    const confidence = clamp01(compactness * 0.35 + fillRatio * 0.25 + darknessScore * 0.4)

    if (confidence < 0.4) continue
    candidates.push(blobToCandidate(blob, cols, rows, 'dark-circular', confidence))
  }

  return candidates
}

/**
 * Runs both detection methods against a single video frame (already
 * drawn into an off-screen canvas by the caller) and returns every
 * candidate region found, sorted by confidence (highest first).
 */
export function analyzeFrame(imageData: ImageData): DetectionCandidate[] {
  const { cells, cols, rows } = buildGrid(imageData)
  const results = [
    ...detectBrightSpotBlobs(cells, cols, rows),
    ...detectDarkCircularBlobs(cells, cols, rows),
  ]
  return results.sort((a, b) => b.confidence - a.confidence)
}
