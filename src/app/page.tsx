import Header from '@/components/layout/Header'
import QuickAccessWidget from '@/components/dashboard/QuickAccessWidget'
import DdaySummaryWidget from '@/components/dashboard/DdaySummaryWidget'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <Header title="대시보드" />
      <div className="p-6 max-w-4xl mx-auto space-y-8">
        {/* Hero */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">갓생 계산기</h1>
            <p className="text-sm text-muted-foreground">갓생을 위한 스마트 금융 계산기</p>
          </div>
        </div>

        {/* Quick Access */}
        <section>
          <h2 className="text-base font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
            빠른 접근
          </h2>
          <QuickAccessWidget />
        </section>

        {/* D-day Summary */}
        <section>
          <h2 className="text-base font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
            D-day 현황
          </h2>
          <DdaySummaryWidget />
        </section>

        {/* Tips */}
        <Card className="border-emerald-200 dark:border-emerald-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-emerald-600 dark:text-emerald-400">갓생 Tip</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              복리 효과를 활용하면 같은 금액을 저축해도 단리보다 훨씬 큰 수익을 얻을 수 있어요.
              적금 계산기에서 복리를 선택해 차이를 직접 확인해 보세요!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
