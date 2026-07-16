import { Slider } from '@/components/ui/slider'

interface ZoomControlProps {
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  label?: string
}

export function ZoomControl({ min, max, step, value, onChange, label = 'Zoom' }: ZoomControlProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-sm text-muted">{label}</span>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        aria-label={label}
      />
    </div>
  )
}
