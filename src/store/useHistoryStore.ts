import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { HistoryItem, DdayItem } from '@/types'

interface HistoryStore {
  histories: HistoryItem[]
  ddays: DdayItem[]
  addHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void
  removeHistory: (id: string) => void
  clearHistory: () => void
  addDday: (item: Omit<DdayItem, 'id'>) => void
  removeDday: (id: string) => void
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set) => ({
      histories: [],
      ddays: [],
      addHistory: (item) =>
        set((state) => ({
          histories: [
            {
              ...item,
              id: crypto.randomUUID(),
              timestamp: Date.now(),
            },
            ...state.histories,
          ],
        })),
      removeHistory: (id) =>
        set((state) => ({
          histories: state.histories.filter((h) => h.id !== id),
        })),
      clearHistory: () => set({ histories: [] }),
      addDday: (item) =>
        set((state) => ({
          ddays: [
            {
              ...item,
              id: crypto.randomUUID(),
            },
            ...state.ddays,
          ],
        })),
      removeDday: (id) =>
        set((state) => ({
          ddays: state.ddays.filter((d) => d.id !== id),
        })),
    }),
    {
      name: 'godsaeng-calc-store',
    }
  )
)
