'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Receipt } from 'lucide-react'
import { calcIncomeTax, formatCurrency } from '@/lib/calculations'

// 주요 통화 목록
const CURRENCIES = [
  { code: 'USD', name: '미국 달러' },
  { code: 'EUR', name: '유로' },
  { code: 'JPY', name: '일본 엔 (100엔)' },
  { code: 'CNY', name: '중국 위안' },
  { code: 'GBP', name: '영국 파운드' },
  { code: 'AUD', name: '호주 달러' },
]

function IncomeTaxTab() {
  const [income, setIncome] = useState('')
  const incomeNum = parseFloat(income) || 0
  const result = calcIncomeTax(incomeNum)

  return (
    <div className="space-y-6 pt-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">연 소득 입력</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>연 소득 (만원)</Label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="예: 4000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
              />
              <span className="text-sm text-muted-foreground whitespace-nowrap">만원</span>
            </div>
            {incomeNum > 0 && (
              <p className="text-xs text-muted-foreground">{formatCurrency(incomeNum * 10000)}</p>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            * 2024년 기준 근로소득 간이세액 추정치입니다. 실제 세금은 공제 항목에 따라 다를 수 있습니다.
          </p>
        </CardContent>
      </Card>

      {incomeNum > 0 && (
        <Card className="border-amber-200 dark:border-amber-900">
          <CardHeader>
            <CardTitle className="text-base">세금 추정</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">연 소득</span>
              <span className="font-semibold">{incomeNum.toLocaleString()}만원</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">근로소득세 (추정)</span>
              <span className="font-semibold text-red-500">{formatCurrency(result.incomeTax)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">지방소득세 (10%)</span>
              <span className="font-semibold text-orange-500">{formatCurrency(result.localTax)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="text-sm text-muted-foreground">총 세금</span>
              <span className="text-lg font-bold text-red-500">{formatCurrency(result.totalTax)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">실효세율</span>
              <span className="font-semibold">{result.effectiveRate}%</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="text-sm text-muted-foreground">세후 연 소득 (추정)</span>
              <span className="text-lg font-bold text-emerald-500">
                {formatCurrency(incomeNum * 10000 - result.totalTax)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ExchangeTab() {
  const [amount, setAmount] = useState('')
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [exchangeRate, setExchangeRate] = useState('')

  const amountNum = parseFloat(amount) || 0
  const rateNum = parseFloat(exchangeRate) || 0
  const result = amountNum > 0 && rateNum > 0 ? amountNum * rateNum : null
  const reverseResult = amountNum > 0 && rateNum > 0 ? amountNum / rateNum : null

  return (
    <div className="space-y-6 pt-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">환율 계산</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>기준 통화</Label>
              <Select value={fromCurrency} onValueChange={setFromCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>{c.code} - {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>환율 (원/{fromCurrency})</Label>
              <Input
                type="number"
                placeholder="예: 1350"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>금액 ({fromCurrency})</Label>
            <Input
              type="number"
              placeholder="예: 100"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {result !== null && (
        <Card className="border-blue-200 dark:border-blue-900">
          <CardHeader>
            <CardTitle className="text-base">환산 결과</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">{amountNum.toLocaleString()} {fromCurrency}</span>
              <span className="text-lg font-bold text-blue-500">{formatCurrency(Math.round(result))}</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="text-sm text-muted-foreground">1 {fromCurrency}</span>
              <span className="font-semibold">{formatCurrency(rateNum)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">1만원</span>
              <span className="font-semibold">{(10000 / rateNum).toFixed(4)} {fromCurrency}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function TaxPage() {
  return (
    <div className="min-h-screen">
      <Header title="세금/환율 계산기" />
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Receipt className="w-6 h-6 text-amber-500" />
          <h1 className="text-xl font-bold">세금/환율 계산기</h1>
        </div>

        <Tabs defaultValue="tax">
          <TabsList className="grid grid-cols-2 w-full mb-2">
            <TabsTrigger value="tax">소득세 계산</TabsTrigger>
            <TabsTrigger value="exchange">환율 계산</TabsTrigger>
          </TabsList>
          <TabsContent value="tax">
            <IncomeTaxTab />
          </TabsContent>
          <TabsContent value="exchange">
            <ExchangeTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
