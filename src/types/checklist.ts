export type ChecklistCategoryId = 'hotel' | 'bedroom' | 'bathroom' | 'living-room' | 'office'

export interface ChecklistItemDef {
  readonly id: string
  readonly label: string
}

export interface ChecklistCategoryDef {
  readonly id: ChecklistCategoryId
  readonly title: string
  readonly items: readonly ChecklistItemDef[]
}
