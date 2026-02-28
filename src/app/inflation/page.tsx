'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, Save } from 'lucide-react'
import { calcInflation, formatCurrency } from '@/lib/calculations'
import { useHistoryStore } from '@/store/useHistoryStore'
import { toast } from 'sonner'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

export default function InflationPage() {
  const { addHistory } = useHistoryStore()
  const [presentValue, setPresentValue] = useState(1000000)
  const [annualRate, setAnnualRate] = useState(3.0)
  const [years, setYears] = useState(10)

  const result = calcInflation(presentValue, annualRate, years)

  const chartData = result.schedule.map((s) => ({
    year: `${s.year}년`,
    '명목 가치': s.futureValue,
    '실질 가치': s.realValue,
  }))

  const handleSave = () => {
    addHistory({
      type: 'inflation',
      label: `${formatCurrency(presentValue)}, 연 ${annualRate}%, ${years}년`,
      input_data: { presentValue, annualRate, years },
      result_data: {
        futureValue: result.futureValue,
        realValue: result.realValue,
      },
    })
    toast.success('저장되었습니다')
  }

  return (
    <div className="min-h-screen">
      <Header title="인플레이션 계산기" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-indigo-500" />
          <h1 className="text-xl font-bold">인플레이션 계산기</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 입력 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">계산 입력</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>현재 금액</Label>
                <Input
                  type="number"
                  value={presentValue}
                  onChange={(e) => setPresentValue(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">{formatCurrency(presentValue)}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>연 인플레이션율</Label>
                  <Badge variant="outline">{annualRate}%</Badge>
                </div>
                <Slider
                  min={0.1}
                  max={20}
                  step={0.1}
                  value={[annualRate]}
                  onValueChange={([v]) => setAnnualRate(v)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>기간</Label>
                  <Badge variant="outline">{years}년</Badge>
                </div>
                <Slider
                  min={1}
                  max={50}
                  step={1}
                  value={[years]}
                  onValueChange={([v]) => setYears(v)}
                />
              </div>

              <Button className="w-full bg-indigo-500 hover:bg-indigo-600 gap-2" onClick={handleSave}>
                <Save className="w-4 h-4" />
                결과 저장
              </Button>
            </CardContent>
          </Card>

          {/* 결과 */}
          <div className="space-y-4">
            <Card className="border-indigo-200 dark:border-indigo-900">
              <CardHeader>
                <CardTitle className="text-base">계산 결과</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">현재 금액</span>
                  <span className="font-semibold">{formatCurrency(presentValue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{years}년 후 명목 가치</span>
                  <span className="font-semibold text-orange-500">{formatCurrency(result.futureValue)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-sm text-muted-foreground">{years}년 후 실질 가치</span>
                  <span className="text-lg font-bold text-indigo-500">{formatCurrency(result.realValue)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  * 실질 가치: 인플레이션을 감안한 오늘 가격 기준 구매력
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">연도별 가치 변화</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="year" tick={{ fontSize: 10 }} interval={Math.floor(years / 5)} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 10000)}만`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Line type="monotone" dataKey="명목 가치" stroke="#f97316" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="실질 가치" stroke="#6366f1" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
