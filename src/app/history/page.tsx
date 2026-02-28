'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { History, Trash2, Download, ExternalLink } from 'lucide-react'
import { useHistoryStore } from '@/store/useHistoryStore'
import { HistoryItem } from '@/types'
import HistoryDetailDialog from '@/components/history/HistoryDetailDialog'
import { toast } from 'sonner'

const TYPE_LABELS: Record<string, string> = {
  savings: '적금',
  loan: '대출',
  dday: 'D-day',
  unit: '단위변환',
  inflation: '인플레이션',
  tax: '세금/환율',
}

const TYPE_PATHS: Record<string, string> = {
  savings: '/savings',
  loan: '/loan',
  inflation: '/inflation',
}

const TYPE_COLORS: Record<string, string> = {
  savings: 'bg-emerald-500',
  loan: 'bg-blue-500',
  dday: 'bg-purple-500',
  unit: 'bg-orange-500',
  inflation: 'bg-indigo-500',
  tax: 'bg-amber-500',
}

function formatTimestamp(ts: number) {
  return new Date(ts).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDateForFilename() {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

export default function HistoryPage() {
  const { histories, removeHistory, clearHistory } = useHistoryStore()
  const router = useRouter()
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleLoad = (item: HistoryItem) => {
    const path = TYPE_PATHS[item.type]
    if (!path) {
      toast.info('이 계산기는 불러오기를 지원하지 않습니다')
      return
    }
    router.push(`${path}?historyId=${item.id}`)
  }

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(histories, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `godsaeng-history-${formatDateForFilename()}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('JSON 파일이 다운로드되었습니다')
  }

  const handleExportCSV = () => {
    const headers = ['날짜', '유형', '요약']
    const rows = histories.map((h) => [
      formatTimestamp(h.timestamp),
      TYPE_LABELS[h.type] ?? h.type,
      h.label,
    ])
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `godsaeng-history-${formatDateForFilename()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV 파일이 다운로드되었습니다')
  }

  return (
    <div className="min-h-screen">
      <Header title="히스토리" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-gray-500" />
            <h1 className="text-xl font-bold">히스토리</h1>
            <Badge variant="secondary">{histories.length}건</Badge>
          </div>

          {histories.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-1" onClick={handleExportJSON}>
                <Download className="w-3 h-3" />
                JSON
              </Button>
              <Button variant="outline" size="sm" className="gap-1" onClick={handleExportCSV}>
                <Download className="w-3 h-3" />
                CSV
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="gap-1">
                    <Trash2 className="w-3 h-3" />
                    전체 초기화
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>히스토리를 모두 삭제할까요?</AlertDialogTitle>
                    <AlertDialogDescription>
                      저장된 {histories.length}건의 히스토리가 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive hover:bg-destructive/90"
                      onClick={() => { clearHistory(); toast.success('히스토리가 초기화되었습니다') }}
                    >
                      삭제
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>

        {histories.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">저장된 히스토리가 없습니다</p>
              <p className="text-xs mt-1">계산기를 사용하고 결과를 저장해보세요</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">저장된 계산 결과</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>날짜</TableHead>
                      <TableHead>유형</TableHead>
                      <TableHead>요약</TableHead>
                      <TableHead className="text-right">작업</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {histories.map((item) => (
                      <TableRow
                        key={item.id}
                        className="cursor-pointer"
                        onClick={() => { setSelectedItem(item); setDialogOpen(true) }}
                      >
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTimestamp(item.timestamp)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${TYPE_COLORS[item.type] ?? ''}`}>
                            {TYPE_LABELS[item.type] ?? item.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate">{item.label}</TableCell>
                        <TableCell className="text-right">
                          <div
                            className="flex justify-end gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {TYPE_PATHS[item.type] && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                title="불러오기"
                                onClick={() => handleLoad(item)}
                              >
                                <ExternalLink className="w-3 h-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              title="삭제"
                              onClick={() => { removeHistory(item.id); toast.success('삭제되었습니다') }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <HistoryDetailDialog
        item={selectedItem}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  )
}
