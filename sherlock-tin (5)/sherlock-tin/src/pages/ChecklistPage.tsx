import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Progress } from '@/components/ui/progress'
import { ChecklistCategorySection } from '@/features/checklist/ChecklistCategorySection'
import { CHECKLIST_CATEGORIES } from '@/features/checklist/checklistData'
import { useChecklistStore } from '@/stores/checklistStore'

export function ChecklistPage() {
  const checkedIds = useChecklistStore((s) => s.checkedIds)
  const toggleItem = useChecklistStore((s) => s.toggleItem)

  const totalItems = CHECKLIST_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0)
  const totalDone = CHECKLIST_CATEGORIES.reduce(
    (sum, c) => sum + c.items.filter((item) => checkedIds[item.id]).length,
    0
  )
  const overallPercent = totalItems === 0 ? 0 : Math.round((totalDone / totalItems) * 100)

  return (
    <AppShell>
      <PageHeader title="Privacy Checklist" />
      <div className="flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-2 rounded-3xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-base font-medium text-foreground">Overall progress</span>
            <span className="text-sm text-muted">
              {totalDone}/{totalItems}
            </span>
          </div>
          <Progress value={overallPercent} />
        </div>

        {CHECKLIST_CATEGORIES.map((category) => (
          <ChecklistCategorySection
            key={category.id}
            category={category}
            checkedIds={checkedIds}
            onToggle={toggleItem}
          />
        ))}
      </div>
    </AppShell>
  )
}
