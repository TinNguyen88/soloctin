import { memo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/utils/cn'

interface ChecklistItemRowProps {
  id: string
  label: string
  checked: boolean
  onToggle: (id: string) => void
}

function ChecklistItemRowComponent({ id, label, checked, onToggle }: ChecklistItemRowProps) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer touch-manipulation items-center gap-4 rounded-2xl px-2 py-3 hover:bg-surface-hover"
    >
      <Checkbox id={id} checked={checked} onCheckedChange={() => onToggle(id)} />
      <span className={cn('text-base text-foreground', checked && 'text-muted line-through')}>
        {label}
      </span>
    </label>
  )
}

export const ChecklistItemRow = memo(ChecklistItemRowComponent)
