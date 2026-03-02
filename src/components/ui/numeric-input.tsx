'use client'

import { useState, useEffect, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface NumericInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number
  onChange: (value: number) => void
  allowDecimal?: boolean
}

export function NumericInput({ value, onChange, allowDecimal = false, className, ...props }: NumericInputProps) {
  const format = (num: number) =>
    allowDecimal
      ? num.toLocaleString('ko-KR', { maximumFractionDigits: 10 })
      : Math.floor(num).toLocaleString('ko-KR')

  const [display, setDisplay] = useState(value === 0 ? '' : format(value))

  // 외부에서 value가 바뀌면 (히스토리 불러오기 등) display 동기화
  useEffect(() => {
    setDisplay(value === 0 ? '' : format(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value

    // 허용 문자: 숫자, 콤마, (소수점)
    const cleaned = allowDecimal
      ? raw.replace(/[^0-9.]/g, '')
      : raw.replace(/[^0-9]/g, '')

    if (cleaned === '') {
      setDisplay('')
      onChange(0)
      return
    }

    // 소수점이 여러 개면 무시
    if (allowDecimal && (cleaned.match(/\./g) ?? []).length > 1) return

    const num = allowDecimal ? parseFloat(cleaned) : parseInt(cleaned, 10)
    if (isNaN(num)) return

    // 소수점 입력 중(끝에 '.' 또는 '.0' 등)이면 그대로 표시
    if (allowDecimal && (cleaned.endsWith('.') || cleaned.endsWith('.0'))) {
      setDisplay(format(num) + cleaned.slice(cleaned.indexOf('.')))
    } else {
      setDisplay(format(num))
    }

    onChange(num)
  }, [allowDecimal, onChange])

  const handleBlur = useCallback(() => {
    setDisplay(value === 0 ? '' : format(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <Input
      {...props}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      className={cn('tabular-nums', className)}
    />
  )
}
