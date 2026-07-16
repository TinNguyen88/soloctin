import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ChecklistItemRow } from '@/features/checklist/ChecklistItemRow'
import type { ChecklistCategoryDef } from '@/types/checklist'

interface ChecklistCategorySectionProps {
  category: ChecklistCategoryDef
  checkedIds: Record<string, boolean>
  onToggle: (id: string) => void
}

export function ChecklistCategorySection({
  category,
  checkedIds,
  onToggle,
}: ChecklistCategorySectionProps) {
  const total = category.items.length
  const done = category.items.filter((item) => checkedIds[item.id]).length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{category.title}</CardTitle>
          <span className="text-sm text-muted">
            {done}/{total}
          </span>
        </div>
        <Progress value={percent} />
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {category.items.map((item) => (
          <ChecklistItemRow
            key={item.id}
            id={item.id}
            label={item.label}
            checked={!!checkedIds[item.id]}
            onToggle={onToggle}
          />
        ))}
      </CardContent>
    </Card>
  )
}
