'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Calendar, Plus, Trash2 } from 'lucide-react'
import { calcDday } from '@/lib/calculations'
import { useHistoryStore } from '@/store/useHistoryStore'
import { toast } from 'sonner'

function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function DdayPage() {
  const { ddays, addDday, removeDday } = useHistoryStore()
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [targetDate, setTargetDate] = useState('')

  const handleAdd = () => {
    if (!name.trim()) { toast.error('목표 이름을 입력해주세요'); return }
    if (!targetDate) { toast.error('목표일을 입력해주세요'); return }
    if (targetDate <= startDate) { toast.error('목표일은 시작일 이후여야 합니다'); return }
    addDday({ name: name.trim(), startDate, targetDate })
    setName('')
    setTargetDate('')
    toast.success('D-day가 추가되었습니다')
  }

  return (
    <div className="min-h-screen">
      <Header title="갓생 D-day" />
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="w-6 h-6 text-purple-500" />
          <h1 className="text-xl font-bold">갓생 D-day</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 추가 폼 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">새 목표 추가</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>목표 이름</Label>
                <Input
                  placeholder="예: 토익 시험, 프로젝트 마감"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
              </div>
              <div className="space-y-2">
                <Label>시작일</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>목표일</Label>
                <Input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  min={startDate}
                />
              </div>
              <Button
                className="w-full bg-purple-500 hover:bg-purple-600 gap-2"
                onClick={handleAdd}
              >
                <Plus className="w-4 h-4" />
                목표 추가
              </Button>
            </CardContent>
          </Card>

          {/* D-day 목록 */}
          <div className="space-y-4">
            {ddays.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">아직 추가된 D-day가 없습니다</p>
                  <p className="text-xs mt-1">왼쪽 폼에서 새 목표를 추가해보세요</p>
                </CardContent>
              </Card>
            ) : (
              ddays.map((dday) => {
                const result = calcDday(dday.startDate, dday.targetDate)
                const isDone = result.dday <= 0
                return (
                  <Card key={dday.id} className={isDone ? 'opacity-70' : ''}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-sm">{dday.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatDate(dday.startDate)} → {formatDate(dday.targetDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              isDone
                                ? 'bg-gray-500'
                                : result.dday <= 7
                                ? 'bg-red-500'
                                : result.dday <= 30
                                ? 'bg-orange-500'
                                : 'bg-purple-500'
                            }
                          >
                            {isDone ? `D+${Math.abs(result.dday)}` : `D-${result.dday}`}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => { removeDday(dday.id); toast.success('삭제되었습니다') }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <Progress value={result.progressPercent} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
                        <span>{result.elapsed}일 경과</span>
                        <span>{result.progressPercent}%</span>
                        <span>총 {result.total}일</span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
