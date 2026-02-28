'use client'

import { useState, useCallback, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { Save, CreditCard, ChevronDown, ChevronUp } from 'lucide-react'
import { calcLoan, formatCurrency } from '@/lib/calculations'
import { useHistoryStore } from '@/store/useHistoryStore'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

type LoanType = 'equal-payment' | 'equal-principal' | 'bullet'

function LoanContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { addHistory, histories } = useHistoryStore()

  const [principal, setPrincipal] = useState(100000000)
  const [annualRate, setAnnualRate] = useState(4.0)
  const [months, setMonths] = useState(120)
  const [loanType, setLoanType] = useState<LoanType>('equal-payment')
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    const historyId = searchParams.get('historyId')
    if (historyId) {
      const item = histories.find((h) => h.id === historyId)
      if (item && item.type === 'loan') {
        const d = item.input_data as Record<string, unknown>
        setPrincipal(d.principal as number)
        setAnnualRate(d.annualRate as number)
        setMonths(d.months as number)
        setLoanType(d.loanType as LoanType)
        router.replace('/loan')
      }
    }
  }, [searchParams, histories, router])

  const result = calcLoan(principal, annualRate, months, loanType)

  const displayedSchedule = showAll ? result.schedule : result.schedule.slice(0, 12)

  const chartData = result.schedule
    .filter((_, i) => i % Math.ceil(months / 24) === 0 || i === months - 1)
    .map((s) => ({
      month: `${s.month}개월`,
      원금: s.principal,
      이자: s.interest,
    }))

  const handleSave = useCallback(() => {
    addHistory({
      type: 'loan',
      label: `${formatCurrency(principal)}, 연 ${annualRate}%, ${months}개월`,
      input_data: { principal, annualRate, months, loanType },
      result_data: {
        monthlyPayment: result.monthlyPayment,
        totalInterest: result.totalInterest,
        totalPayment: result.totalPayment,
      },
    })
    toast.success('저장되었습니다')
  }, [addHistory, principal, annualRate, months, loanType, result])

  const loanTypeLabel: Record<LoanType, string> = {
    'equal-payment': '원리금균등',
    'equal-principal': '원금균등',
    bullet: '만기일시',
  }

  return (
    <div className="min-h-screen">
      <Header title="대출 계산기" />
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard className="w-6 h-6 text-blue-500" />
          <h1 className="text-xl font-bold">대출 계산기</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 입력 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">계산 입력</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>대출 금액</Label>
                <Input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                  min={0}
                />
                <p className="text-xs text-muted-foreground">{formatCurrency(principal)}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>연이율</Label>
                  <Badge variant="outline">{annualRate}%</Badge>
                </div>
                <Slider
                  min={0.1}
                  max={20}
                  step={0.1}
                  value={[annualRate]}
                  onValueChange={([v]) => setAnnualRate(v)}
                />
                <Input
                  type="number"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  min={0}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>대출 기간</Label>
                  <Badge variant="outline">{months}개월 ({Math.round(months/12 * 10)/10}년)</Badge>
                </div>
                <Slider
                  min={1}
                  max={360}
                  step={1}
                  value={[months]}
                  onValueChange={([v]) => setMonths(v)}
                />
              </div>

              <div className="space-y-2">
                <Label>상환 방식</Label>
                <Select value={loanType} onValueChange={(v) => setLoanType(v as LoanType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equal-payment">원리금균등 상환</SelectItem>
                    <SelectItem value="equal-principal">원금균등 상환</SelectItem>
                    <SelectItem value="bullet">만기일시 상환</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="w-full bg-blue-500 hover:bg-blue-600 gap-2" onClick={handleSave}>
                <Save className="w-4 h-4" />
                결과 저장
              </Button>
            </CardContent>
          </Card>

          {/* 결과 */}
          <div className="space-y-4">
            <Card className="border-blue-200 dark:border-blue-900">
              <CardHeader>
                <CardTitle className="text-base">
                  계산 결과
                  <Badge className="ml-2 bg-blue-500">{loanTypeLabel[loanType]}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    {loanType === 'bullet' ? '월 이자' : '첫 달 납입금'}
                  </span>
                  <span className="font-semibold">{formatCurrency(result.monthlyPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">총 이자</span>
                  <span className="font-semibold text-red-500">{formatCurrency(result.totalInterest)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-sm text-muted-foreground">총 상환금액</span>
                  <span className="text-lg font-bold">{formatCurrency(result.totalPayment)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">월별 원금/이자 비중</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 10000)}만`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Bar dataKey="원금" stackId="a" fill="#3b82f6" />
                    <Bar dataKey="이자" stackId="a" fill="#f87171" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">상환 스케줄</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-auto max-h-64">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">월</TableHead>
                        <TableHead className="text-xs text-right">납입금</TableHead>
                        <TableHead className="text-xs text-right">원금</TableHead>
                        <TableHead className="text-xs text-right">이자</TableHead>
                        <TableHead className="text-xs text-right">잔액</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayedSchedule.map((s) => (
                        <TableRow key={s.month}>
                          <TableCell className="text-xs">{s.month}</TableCell>
                          <TableCell className="text-xs text-right">{formatCurrency(s.payment)}</TableCell>
                          <TableCell className="text-xs text-right">{formatCurrency(s.principal)}</TableCell>
                          <TableCell className="text-xs text-right text-red-500">{formatCurrency(s.interest)}</TableCell>
                          <TableCell className="text-xs text-right">{formatCurrency(s.balance)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {result.schedule.length > 12 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-2 gap-1 text-xs"
                    onClick={() => setShowAll(!showAll)}
                  >
                    {showAll ? <><ChevronUp className="w-3 h-3" />접기</> : <><ChevronDown className="w-3 h-3" />전체 보기 ({result.schedule.length}개월)</>}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoanPage() {
  return (
    <Suspense>
      <LoanContent />
    </Suspense>
  )
}
