'use client'

import { useHistoryStore } from '@/store/useHistoryStore'
import { calcDday } from '@/lib/calculations'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Calendar, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DdaySummaryWidget() {
  const ddays = useHistoryStore((s) => s.ddays)

  if (ddays.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-500" />
            D-day 목표
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-muted-foreground">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">등록된 D-day가 없습니다</p>
            <Link href="/dday">
              <Button variant="outline" size="sm" className="mt-3 gap-1">
                <Plus className="w-3 h-3" />
                목표 추가
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Calendar className="w-4 h-4 text-purple-500" />
          D-day 목표
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {ddays.slice(0, 3).map((dday) => {
          const result = calcDday(dday.startDate, dday.targetDate)
          const isDone = result.dday <= 0
          return (
            <div key={dday.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium truncate max-w-[180px]">{dday.name}</span>
                <Badge variant={isDone ? 'secondary' : 'default'} className={isDone ? '' : 'bg-purple-500'}>
                  {isDone ? `D+${Math.abs(result.dday)}` : `D-${result.dday}`}
                </Badge>
              </div>
              <Progress value={result.progressPercent} className="h-1.5" />
              <p className="text-xs text-muted-foreground text-right">
                {result.progressPercent}% 진행
              </p>
            </div>
          )
        })}
        {ddays.length > 3 && (
          <Link href="/dday" className="text-xs text-muted-foreground hover:text-foreground transition-colors block text-center">
            +{ddays.length - 3}개 더 보기
          </Link>
        )}
      </CardContent>
    </Card>
  )
}
