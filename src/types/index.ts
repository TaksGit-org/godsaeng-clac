export type CalculatorType = 'savings' | 'loan' | 'dday' | 'unit' | 'inflation' | 'tax'

export interface HistoryItem {
  id: string
  timestamp: number
  type: CalculatorType
  label: string
  input_data: Record<string, unknown>
  result_data: Record<string, unknown>
}

export interface DdayItem {
  id: string
  name: string
  startDate: string   // ISO string
  targetDate: string  // ISO string
}
