import { create } from 'zustand'
import { readStorage, writeStorage } from '@/services/storage'

const STORAGE_KEY = 'sherlock-tin:checklist'

interface ChecklistState {
  checkedIds: Record<string, boolean>
  toggleItem: (itemId: string) => void
  resetAll: () => void
}

function persist(checkedIds: Record<string, boolean>): void {
  writeStorage(STORAGE_KEY, checkedIds)
}

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  checkedIds: readStorage<Record<string, boolean>>(STORAGE_KEY, {}),

  toggleItem: (itemId) => {
    const next = { ...get().checkedIds, [itemId]: !get().checkedIds[itemId] }
    set({ checkedIds: next })
    persist(next)
  },

  resetAll: () => {
    set({ checkedIds: {} })
    persist({})
  },
}))
