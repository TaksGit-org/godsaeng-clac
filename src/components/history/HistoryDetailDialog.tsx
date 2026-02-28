'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { HistoryItem } from '@/types'

const TYPE_LABELS: Record<string, string> = {
  savings: '적금 계산기',
  loan: '대출 계산기',
  dday: 'D-day',
  unit: '단위 변환',
  inflation: '인플레이션',
  tax: '세금/환율',
}

function formatValue(value: unknown): string {
  if (typeof value === 'number') return value.toLocaleString()
  if (typeof value === 'boolean') return value ? '예' : '아니오'
  if (typeof value === 'string') return value
  return String(value)
}

const KEY_LABELS: Record<string, string> = {
  monthlyAmount: '월 납입금',
  annualRate: '연이율 (%)',
  months: '기간 (개월)',
  calcType: '계산 방식',
  applyTax: '세금 적용',
  principal: '원금',
  loanType: '상환 방식',
  presentValue: '현재 금액',
  years: '기간 (년)',
  interestBefore: '세전 이자',
  tax: '세금',
  interestAfter: '세후 이자',
  total: '최종 수령액',
  monthlyPayment: '월 납입금',
  totalInterest: '총 이자',
  totalPayment: '총 상환금액',
  futureValue: '명목 가치',
  realValue: '실질 가치',
}

interface Props {
  item: HistoryItem | null
  open: boolean
  onClose: () => void
}

export default function HistoryDetailDialog({ item, open, onClose }: Props) {
  if (!item) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Badge>{TYPE_LABELS[item.type] ?? item.type}</Badge>
            <span className="text-sm font-normal text-muted-foreground">상세 내역</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">입력값</p>
            <div className="space-y-1.5">
              {Object.entries(item.input_data).map(([key, val]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{KEY_LABELS[key] ?? key}</span>
                  <span className="font-medium">{formatValue(val)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t pt-3">
            <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">결과값</p>
            <div className="space-y-1.5">
              {Object.entries(item.result_data).map(([key, val]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{KEY_LABELS[key] ?? key}</span>
                  <span className="font-medium">{formatValue(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
