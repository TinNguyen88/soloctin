export interface HistoryRecord {
  id: string
  date: string // ISO string
  locationName: string
  photo: string // base64 data URL
  notes: string
}

export type NewHistoryRecord = Omit<HistoryRecord, 'id' | 'date'>
