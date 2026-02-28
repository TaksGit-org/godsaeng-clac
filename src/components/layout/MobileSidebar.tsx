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
} from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'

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

interface MobileSidebarProps {
  open: boolean
  onClose: () => void
}

export default function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="p-6 border-b">
          <SheetTitle className="text-emerald-500">갓생 계산기</SheetTitle>
        </SheetHeader>
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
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
      </SheetContent>
    </Sheet>
  )
}
