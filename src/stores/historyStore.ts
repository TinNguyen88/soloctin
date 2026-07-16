import { create } from 'zustand'
import { readStorage, writeStorage } from '@/services/storage'
import { generateId } from '@/utils/id'
import type { HistoryRecord, NewHistoryRecord } from '@/types/history'

const STORAGE_KEY = 'sherlock-tin:history'

interface HistoryState {
  records: HistoryRecord[]
  /** Returns false if the record could not be persisted (e.g. storage
   *  full or unavailable) - callers should not treat the save as
   *  successful in that case, since it would be lost on reload. */
  addRecord: (record: NewHistoryRecord) => boolean
  deleteRecord: (id: string) => void
  clearHistory: () => void
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  records: readStorage<HistoryRecord[]>(STORAGE_KEY, []),

  addRecord: (record) => {
    const newRecord: HistoryRecord = {
      ...record,
      id: generateId(),
      date: new Date().toISOString(),
    }
    const next = [newRecord, ...get().records]
    const persisted = writeStorage(STORAGE_KEY, next)
    if (persisted) {
      set({ records: next })
    }
    return persisted
  },

  deleteRecord: (id) => {
    const next = get().records.filter((r) => r.id !== id)
    // Deleting should always reflect in the UI even if the write itself
    // fails (e.g. storage briefly unavailable) - keeping a "deleted" item
    // visible would be more confusing than the (rare) risk of it
    // reappearing after a reload.
    set({ records: next })
    writeStorage(STORAGE_KEY, next)
  },

  clearHistory: () => {
    set({ records: [] })
    writeStorage(STORAGE_KEY, [])
  },
}))
