'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  PiggyBank,
  CreditCard,
  Calendar,
  Ruler,
  TrendingUp,
  Receipt,
  History,
  LayoutDashboard,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/', label: '대시보드', icon: LayoutDashboard },
  { href: '/savings', label: '적금 계산기', icon: PiggyBank },
  { href: '/loan', label: '대출 계산기', icon: CreditCard },
  { href: '/dday', label: '갓생 D-day', icon: Calendar },
  { href: '/unit', label: '단위 변환', icon: Ruler },
  { href: '/inflation', label: '인플레이션', icon: TrendingUp },
  { href: '/tax', label: '세금/환율', icon: Receipt },
  { href: '/history', label: '히스토리', icon: History },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-background h-screen sticky top-0">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-emerald-500">갓생 계산기</h1>
        <p className="text-xs text-muted-foreground mt-1">God-saeng Calc</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-emerald-500 text-white font-medium'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {theme === 'dark' ? '라이트 모드' : '다크 모드'}
        </Button>
      </div>
    </aside>
  )
}
