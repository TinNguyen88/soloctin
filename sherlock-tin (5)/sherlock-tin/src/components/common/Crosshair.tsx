export function Crosshair() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2"
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full border-2 border-white/80" />
      <div className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-white/80" />
      <div className="absolute bottom-0 left-1/2 h-4 w-px -translate-x-1/2 bg-white/80" />
      <div className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-white/80" />
      <div className="absolute right-0 top-1/2 h-px w-4 -translate-y-1/2 bg-white/80" />
    </div>
  )
}
