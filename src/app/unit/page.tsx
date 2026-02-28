'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Ruler, ArrowRight } from 'lucide-react'
import { convertUnit } from '@/lib/calculations'

const UNIT_OPTIONS = {
  area: ['평', 'm²'],
  length: ['인치', 'cm', 'm'],
  weight: ['kg', 'lb'],
  temperature: ['℃', '℉'],
}

const TAB_LABELS = {
  area: '넓이',
  length: '길이',
  weight: '무게',
  temperature: '온도',
}

type Category = keyof typeof UNIT_OPTIONS

function UnitTab({ category }: { category: Category }) {
  const units = UNIT_OPTIONS[category]
  const [value, setValue] = useState('')
  const [from, setFrom] = useState(units[0])
  const [to, setTo] = useState(units[1])

  const inputNum = parseFloat(value)
  const result = !isNaN(inputNum) && value !== '' ? convertUnit(inputNum, from, to) : null

  return (
    <div className="space-y-6 pt-4">
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <Label>입력 값</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="flex-1"
            />
            <Select value={from} onValueChange={(v) => setFrom(v)}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {units.map((u) => (
                  <SelectItem key={u} value={u}>{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-center pb-2">
          <ArrowRight className="w-5 h-5 text-muted-foreground" />
        </div>

        <div className="space-y-2">
          <Label>결과</Label>
          <div className="flex gap-2">
            <div className="flex-1 h-10 px-3 rounded-md border bg-muted flex items-center font-mono text-sm">
              {result !== null ? result.toLocaleString() : '—'}
            </div>
            <Select value={to} onValueChange={(v) => setTo(v)}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {units.map((u) => (
                  <SelectItem key={u} value={u}>{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {result !== null && (
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-900 p-4 text-center">
          <p className="text-sm text-muted-foreground">변환 결과</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {value} {from} = {result} {to}
          </p>
        </div>
      )}

      {/* 자주 쓰는 참고값 */}
      <ReferenceTable category={category} />
    </div>
  )
}

function ReferenceTable({ category }: { category: Category }) {
  const refs: Record<Category, { from: string; to: string; fromVal: number; toVal: number }[]> = {
    area: [
      { from: '평', to: 'm²', fromVal: 10, toVal: 33.06 },
      { from: '평', to: 'm²', fromVal: 20, toVal: 66.12 },
      { from: '평', to: 'm²', fromVal: 30, toVal: 99.17 },
      { from: '평', to: 'm²', fromVal: 33, toVal: 109.09 },
    ],
    length: [
      { from: '인치', to: 'cm', fromVal: 6, toVal: 15.24 },
      { from: '인치', to: 'cm', fromVal: 13, toVal: 33.02 },
      { from: '인치', to: 'cm', fromVal: 15, toVal: 38.1 },
      { from: '인치', to: 'cm', fromVal: 27, toVal: 68.58 },
    ],
    weight: [
      { from: 'kg', to: 'lb', fromVal: 50, toVal: 110.23 },
      { from: 'kg', to: 'lb', fromVal: 60, toVal: 132.28 },
      { from: 'kg', to: 'lb', fromVal: 70, toVal: 154.32 },
      { from: 'kg', to: 'lb', fromVal: 80, toVal: 176.37 },
    ],
    temperature: [
      { from: '℃', to: '℉', fromVal: 0, toVal: 32 },
      { from: '℃', to: '℉', fromVal: 20, toVal: 68 },
      { from: '℃', to: '℉', fromVal: 36.5, toVal: 97.7 },
      { from: '℃', to: '℉', fromVal: 100, toVal: 212 },
    ],
  }

  const items = refs[category]
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-2">참고 변환값</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {items.map((item, i) => (
          <div key={i} className="rounded-md bg-muted p-2 text-center text-xs">
            <p className="font-medium">{item.fromVal} {item.from}</p>
            <p className="text-muted-foreground">= {item.toVal} {item.to}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function UnitPage() {
  return (
    <div className="min-h-screen">
      <Header title="단위 변환" />
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Ruler className="w-6 h-6 text-orange-500" />
          <h1 className="text-xl font-bold">단위 변환</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">단위를 선택하고 변환하세요</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="area">
              <TabsList className="grid grid-cols-4 w-full">
                {(Object.keys(TAB_LABELS) as Category[]).map((cat) => (
                  <TabsTrigger key={cat} value={cat}>{TAB_LABELS[cat]}</TabsTrigger>
                ))}
              </TabsList>
              {(Object.keys(TAB_LABELS) as Category[]).map((cat) => (
                <TabsContent key={cat} value={cat}>
                  <UnitTab category={cat} />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
