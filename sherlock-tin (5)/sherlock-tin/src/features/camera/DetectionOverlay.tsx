import type { DetectionCandidate } from '@/types/detection'

interface DetectionOverlayProps {
  candidates: DetectionCandidate[]
}

/** Renders a ring over each currently-detected candidate region. */
export function DetectionOverlay({ candidates }: DetectionOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {candidates.map((c) => {
        const color = c.method === 'bright-spot' ? '#ffd23f' : '#ff453a'
        const sizePercent = Math.max(c.radius * 2 * 100, 6)
        return (
          <div
            key={c.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{
              left: `${c.x * 100}%`,
              top: `${c.y * 100}%`,
              width: `${sizePercent}%`,
              height: `${sizePercent}%`,
              borderColor: color,
              boxShadow: `0 0 6px ${color}`,
            }}
          />
        )
      })}
    </div>
  )
}
