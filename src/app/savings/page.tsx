'use client'

import { useState, useCallback, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Save, PiggyBank } from 'lucide-react'
import { calcSavings, formatCurrency } from '@/lib/calculations'
import { useHistoryStore } from '@/store/useHistoryStore'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

function SavingsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { addHistory, histories } = useHistoryStore()

  const [monthlyAmount, setMonthlyAmount] = useState(500000)
  const [annualRate, setAnnualRate] = useState(3.5)
  const [months, setMonths] = useState(36)
  const [calcType, setCalcType] = useState<'simple' | 'compound'>('compound')
  const [applyTax, setApplyTax] = useState(true)

  // 히스토리 불러오기
  useEffect(() => {
    const historyId = searchParams.get('historyId')
    if (historyId) {
      const item = histories.find((h) => h.id === historyId)
      if (item && item.type === 'savings') {
        const d = item.input_data as Record<string, unknown>
        setMonthlyAmount(d.monthlyAmount as number)
        setAnnualRate(d.annualRate as number)
        setMonths(d.months as number)
        setCalcType(d.calcType as 'simple' | 'compound')
        setApplyTax(d.applyTax as boolean)
        router.replace('/savings')
      }
    }
  }, [searchParams, histories, router])

  const result = calcSavings(monthlyAmount, annualRate, months, calcType, applyTax)

  const handleSave = useCallback(() => {
    addHistory({
      type: 'savings',
      label: `월 ${formatCurrency(monthlyAmount)}, ${months}개월, 연 ${annualRate}%`,
      input_data: { monthlyAmount, annualRate, months, calcType, applyTax },
      result_data: {
        principal: result.principal,
        interestBefore: result.interestBefore,
        tax: result.tax,
        interestAfter: result.interestAfter,
        total: result.total,
      },
    })
    toast.success('저장되었습니다')
  }, [addHistory, monthlyAmount, annualRate, months, calcType, applyTax, result])

  const chartData = result.schedule.map((s) => ({
    month: `${s.month}개월`,
    원금: s.deposit,
    이자: s.interest,
    합계: s.cumulative,
  }))

  return (
    <div className="min-h-screen">
      <Header title="적금 계산기" />
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <PiggyBank className="w-6 h-6 text-emerald-500" />
          <h1 className="text-xl font-bold">적금 계산기</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 입력 폼 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">계산 입력</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>월 납입금</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={monthlyAmount}
                    onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                    min={0}
                  />
                  <span className="flex items-center text-sm text-muted-foreground">원</span>
                </div>
                <p className="text-xs text-muted-foreground">{formatCurrency(monthlyAmount)}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>연이율</Label>
                  <Badge variant="outline">{annualRate}%</Badge>
                </div>
                <Slider
                  min={0.1}
                  max={15}
                  step={0.1}
                  value={[annualRate]}
                  onValueChange={([v]) => setAnnualRate(v)}
                />
                <Input
                  type="number"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  min={0}
                  max={100}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>기간</Label>
                  <Badge variant="outline">{months}개월 ({Math.round(months/12 * 10) / 10}년)</Badge>
                </div>
                <Slider
                  min={1}
                  max={120}
                  step={1}
                  value={[months]}
                  onValueChange={([v]) => setMonths(v)}
                />
              </div>

              <div className="space-y-2">
                <Label>계산 방식</Label>
                <Select value={calcType} onValueChange={(v) => setCalcType(v as 'simple' | 'compound')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compound">복리</SelectItem>
                    <SelectItem value="simple">단리</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="applyTax"
                  checked={applyTax}
                  onCheckedChange={(v) => setApplyTax(Boolean(v))}
                />
                <Label htmlFor="applyTax" className="cursor-pointer">
                  이자소득세 적용 (15.4%)
                </Label>
              </div>

              <Button className="w-full bg-emerald-500 hover:bg-emerald-600 gap-2" onClick={handleSave}>
                <Save className="w-4 h-4" />
                결과 저장
              </Button>
            </CardContent>
          </Card>

          {/* 결과 */}
          <div className="space-y-4">
            <Card className="border-emerald-200 dark:border-emerald-900">
              <CardHeader>
                <CardTitle className="text-base">계산 결과</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ResultRow label="납입 원금" value={formatCurrency(result.principal)} />
                <ResultRow label="세전 이자" value={formatCurrency(result.interestBefore)} />
                {applyTax && <ResultRow label="이자소득세" value={`-${formatCurrency(result.tax)}`} variant="destructive" />}
                <ResultRow label="세후 이자" value={formatCurrency(result.interestAfter)} variant="success" />
                <div className="border-t pt-3">
                  <ResultRow label="최종 수령액" value={formatCurrency(result.total)} large />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">월별 누적 자산</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                      </linearGradient>
                      <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} interval={Math.floor(months / 6)} />
                    <YAxis
                      tick={{ fontSize: 10 }}
                      tickFormatter={(v) => `${Math.round(v / 10000)}만`}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      labelStyle={{ fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="원금" stroke="#10b981" fill="url(#colorPrincipal)" strokeWidth={2} />
                    <Area type="monotone" dataKey="합계" stroke="#6366f1" fill="url(#colorInterest)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function ResultRow({
  label,
  value,
  variant,
  large,
}: {
  label: string
  value: string
  variant?: 'success' | 'destructive'
  large?: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={`font-semibold ${large ? 'text-lg' : 'text-sm'} ${
          variant === 'success'
            ? 'text-emerald-500'
            : variant === 'destructive'
            ? 'text-red-500'
            : ''
        }`}
      >
        {value}
      </span>
    </div>
  )
}

export default function SavingsPage() {
  return (
    <Suspense>
      <SavingsContent />
    </Suspense>
  )
}
