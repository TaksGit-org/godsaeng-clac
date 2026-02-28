'use client'

import Link from 'next/link'
import { PiggyBank, CreditCard, Calendar, Ruler } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const quickItems = [
  {
    href: '/savings',
    icon: PiggyBank,
    title: '적금 계산기',
    description: '복리/단리로 적금 수익 계산',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950',
  },
  {
    href: '/loan',
    icon: CreditCard,
    title: '대출 계산기',
    description: '원리금균등/원금균등/만기일시',
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-950',
  },
  {
    href: '/dday',
    icon: Calendar,
    title: '갓생 D-day',
    description: '목표일까지 남은 일수 관리',
    color: 'text-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-950',
  },
  {
    href: '/unit',
    icon: Ruler,
    title: '단위 변환',
    description: '넓이·길이·무게·온도 변환',
    color: 'text-orange-500',
    bg: 'bg-orange-50 dark:bg-orange-950',
  },
]

export default function QuickAccessWidget() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {quickItems.map((item) => {
        const Icon = item.icon
        return (
          <Link key={item.href} href={item.href}>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center mb-2`}>
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription className="text-xs">{item.description}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
