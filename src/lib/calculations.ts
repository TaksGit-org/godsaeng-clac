// ─── 적금 계산 ───────────────────────────────────────────────
export interface SavingsScheduleItem {
  month: number
  deposit: number
  interest: number
  cumulative: number
}

export interface SavingsResult {
  principal: number
  interestBefore: number
  tax: number
  interestAfter: number
  total: number
  schedule: SavingsScheduleItem[]
}

export function calcSavings(
  monthlyAmount: number,
  annualRate: number,
  months: number,
  type: 'simple' | 'compound',
  applyTax = true
): SavingsResult {
  const r = annualRate / 100 / 12
  const principal = monthlyAmount * months
  let interestBefore = 0
  const schedule: SavingsScheduleItem[] = []

  if (type === 'simple') {
    let cumulative = 0
    for (let m = 1; m <= months; m++) {
      const remainingMonths = months - m + 1
      const monthInterest = monthlyAmount * (annualRate / 100) * (remainingMonths / 12)
      interestBefore += monthInterest
      cumulative = monthlyAmount * m + interestBefore
      schedule.push({
        month: m,
        deposit: monthlyAmount * m,
        interest: Math.round(interestBefore),
        cumulative: Math.round(cumulative),
      })
    }
  } else {
    // 복리: 매월 납입금 × ((1+r)^n - 1) / r
    if (r === 0) {
      interestBefore = 0
      for (let m = 1; m <= months; m++) {
        schedule.push({
          month: m,
          deposit: monthlyAmount * m,
          interest: 0,
          cumulative: monthlyAmount * m,
        })
      }
    } else {
      let balance = 0
      let totalDeposit = 0
      for (let m = 1; m <= months; m++) {
        balance = balance * (1 + r) + monthlyAmount
        totalDeposit += monthlyAmount
        schedule.push({
          month: m,
          deposit: totalDeposit,
          interest: Math.round(balance - totalDeposit),
          cumulative: Math.round(balance),
        })
      }
      interestBefore = balance - principal
    }
  }

  interestBefore = Math.round(interestBefore)
  const tax = applyTax ? Math.round(interestBefore * 0.154) : 0
  const interestAfter = interestBefore - tax
  const total = principal + interestAfter

  return { principal, interestBefore, tax, interestAfter, total, schedule }
}

// ─── 대출 계산 ───────────────────────────────────────────────
export interface LoanScheduleItem {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

export interface LoanResult {
  monthlyPayment: number
  totalInterest: number
  totalPayment: number
  schedule: LoanScheduleItem[]
}

export function calcLoan(
  loanAmount: number,
  annualRate: number,
  months: number,
  type: 'equal-payment' | 'equal-principal' | 'bullet'
): LoanResult {
  const r = annualRate / 100 / 12
  const schedule: LoanScheduleItem[] = []

  if (type === 'equal-payment') {
    // 원리금균등: 월납입금 = P × r(1+r)^n / ((1+r)^n - 1)
    let monthlyPayment: number
    if (r === 0) {
      monthlyPayment = loanAmount / months
    } else {
      monthlyPayment =
        (loanAmount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    }
    monthlyPayment = Math.round(monthlyPayment)

    let balance = loanAmount
    let totalInterest = 0

    for (let m = 1; m <= months; m++) {
      const interest = Math.round(balance * r)
      const principal = monthlyPayment - interest
      balance = Math.max(0, balance - principal)
      totalInterest += interest
      schedule.push({
        month: m,
        payment: monthlyPayment,
        principal: Math.round(principal),
        interest,
        balance: Math.round(balance),
      })
    }

    return {
      monthlyPayment,
      totalInterest: Math.round(totalInterest),
      totalPayment: monthlyPayment * months,
      schedule,
    }
  } else if (type === 'equal-principal') {
    // 원금균등: 원금 = P/n, 이자 = 잔액 × r
    const principalPerMonth = Math.round(loanAmount / months)
    let balance = loanAmount
    let totalInterest = 0
    let totalPayment = 0

    for (let m = 1; m <= months; m++) {
      const interest = Math.round(balance * r)
      const payment = principalPerMonth + interest
      balance = Math.max(0, balance - principalPerMonth)
      totalInterest += interest
      totalPayment += payment
      schedule.push({
        month: m,
        payment,
        principal: principalPerMonth,
        interest,
        balance: Math.round(balance),
      })
    }

    return {
      monthlyPayment: schedule[0]?.payment ?? 0,
      totalInterest: Math.round(totalInterest),
      totalPayment: Math.round(totalPayment),
      schedule,
    }
  } else {
    // 만기일시: 매달 이자만 납입, 만기에 원금 일시 상환
    const monthlyInterest = Math.round(loanAmount * r)
    let totalInterest = 0

    for (let m = 1; m <= months; m++) {
      const isLast = m === months
      const payment = isLast ? loanAmount + monthlyInterest : monthlyInterest
      totalInterest += monthlyInterest
      schedule.push({
        month: m,
        payment,
        principal: isLast ? loanAmount : 0,
        interest: monthlyInterest,
        balance: isLast ? 0 : loanAmount,
      })
    }

    return {
      monthlyPayment: monthlyInterest,
      totalInterest,
      totalPayment: loanAmount + totalInterest,
      schedule,
    }
  }
}

// ─── D-day 계산 ──────────────────────────────────────────────
export interface DdayResult {
  dday: number          // 양수: 남은 일수, 음수: 지난 일수
  progressPercent: number
  elapsed: number
  total: number
}

export function calcDday(startDate: string, targetDate: string): DdayResult {
  const start = new Date(startDate).getTime()
  const target = new Date(targetDate).getTime()
  const now = Date.now()

  const total = Math.ceil((target - start) / (1000 * 60 * 60 * 24))
  const elapsed = Math.ceil((now - start) / (1000 * 60 * 60 * 24))
  const dday = Math.ceil((target - now) / (1000 * 60 * 60 * 24))
  const progressPercent =
    total <= 0 ? 100 : Math.min(100, Math.max(0, (elapsed / total) * 100))

  return {
    dday,
    progressPercent: Math.round(progressPercent * 10) / 10,
    elapsed: Math.max(0, elapsed),
    total: Math.max(0, total),
  }
}

// ─── 단위 변환 ───────────────────────────────────────────────
type UnitCategory = 'area' | 'length' | 'weight' | 'temperature'

export const UNIT_CATEGORIES: Record<UnitCategory, { from: string[]; label: string }> = {
  area: { from: ['평', 'm²'], label: '넓이' },
  length: { from: ['인치', 'cm', 'm'], label: '길이' },
  weight: { from: ['kg', 'lb'], label: '무게' },
  temperature: { from: ['℃', '℉'], label: '온도' },
}

export function convertUnit(value: number, from: string, to: string): number {
  if (from === to) return value

  // 넓이
  if (from === '평' && to === 'm²') return Math.round(value * 3.3058 * 100) / 100
  if (from === 'm²' && to === '평') return Math.round((value / 3.3058) * 100) / 100

  // 길이
  if (from === '인치' && to === 'cm') return Math.round(value * 2.54 * 100) / 100
  if (from === 'cm' && to === '인치') return Math.round((value / 2.54) * 100) / 100
  if (from === 'cm' && to === 'm') return Math.round((value / 100) * 100) / 100
  if (from === 'm' && to === 'cm') return Math.round(value * 100 * 100) / 100
  if (from === '인치' && to === 'm') return Math.round(value * 0.0254 * 100) / 100
  if (from === 'm' && to === '인치') return Math.round((value / 0.0254) * 100) / 100

  // 무게
  if (from === 'kg' && to === 'lb') return Math.round(value * 2.20462 * 100) / 100
  if (from === 'lb' && to === 'kg') return Math.round((value / 2.20462) * 100) / 100

  // 온도
  if (from === '℃' && to === '℉') return Math.round((value * 9/5 + 32) * 100) / 100
  if (from === '℉' && to === '℃') return Math.round(((value - 32) * 5/9) * 100) / 100

  return value
}

// ─── 인플레이션 계산 ─────────────────────────────────────────
export interface InflationResult {
  futureValue: number
  realValue: number
  schedule: { year: number; futureValue: number; realValue: number }[]
}

export function calcInflation(
  presentValue: number,
  annualRate: number,
  years: number
): InflationResult {
  const r = annualRate / 100
  const schedule = []

  for (let y = 1; y <= years; y++) {
    const futureValue = Math.round(presentValue * Math.pow(1 + r, y))
    const realValue = Math.round(presentValue / Math.pow(1 + r, y))
    schedule.push({ year: y, futureValue, realValue })
  }

  const futureValue = Math.round(presentValue * Math.pow(1 + r, years))
  const realValue = Math.round(presentValue / Math.pow(1 + r, years))

  return { futureValue, realValue, schedule }
}

// ─── 소득세 계산 ─────────────────────────────────────────────
export interface TaxBracket {
  min: number
  max: number
  rate: number
  deduction: number
}

// 2024 근로소득세 구간 (단위: 만원)
const TAX_BRACKETS: TaxBracket[] = [
  { min: 0, max: 1400, rate: 0.06, deduction: 0 },
  { min: 1400, max: 5000, rate: 0.15, deduction: 126 },
  { min: 5000, max: 8800, rate: 0.24, deduction: 576 },
  { min: 8800, max: 15000, rate: 0.35, deduction: 1544 },
  { min: 15000, max: 30000, rate: 0.38, deduction: 1994 },
  { min: 30000, max: 50000, rate: 0.40, deduction: 2594 },
  { min: 50000, max: 100000, rate: 0.42, deduction: 3594 },
  { min: 100000, max: Infinity, rate: 0.45, deduction: 6594 },
]

export interface IncomeTaxResult {
  incomeTax: number
  localTax: number
  totalTax: number
  effectiveRate: number
}

export function calcIncomeTax(annualIncomeManWon: number): IncomeTaxResult {
  // 근로소득 공제 (간략화)
  let deductedIncome = annualIncomeManWon
  if (annualIncomeManWon <= 500) {
    deductedIncome = annualIncomeManWon * 0.3
  } else if (annualIncomeManWon <= 1500) {
    deductedIncome = 150 + (annualIncomeManWon - 500) * 0.4
  } else if (annualIncomeManWon <= 4500) {
    deductedIncome = 550 + (annualIncomeManWon - 1500) * 0.15
  } else if (annualIncomeManWon <= 10000) {
    deductedIncome = 1000 + (annualIncomeManWon - 4500) * 0.05
  } else {
    deductedIncome = annualIncomeManWon - 2000
  }

  const bracket = TAX_BRACKETS.find(
    (b) => deductedIncome >= b.min && deductedIncome < b.max
  ) ?? TAX_BRACKETS[TAX_BRACKETS.length - 1]

  const incomeTax = Math.max(
    0,
    Math.round((deductedIncome * bracket.rate - bracket.deduction) * 10000)
  )
  const localTax = Math.round(incomeTax * 0.1)
  const totalTax = incomeTax + localTax
  const effectiveRate =
    annualIncomeManWon === 0
      ? 0
      : Math.round((totalTax / (annualIncomeManWon * 10000)) * 1000) / 10

  return { incomeTax, localTax, totalTax, effectiveRate }
}

export function formatCurrency(amount: number): string {
  if (Math.abs(amount) >= 100000000) {
    const eok = Math.floor(Math.abs(amount) / 100000000)
    const remainder = Math.abs(amount) % 100000000
    if (remainder === 0) return `${amount < 0 ? '-' : ''}${eok}억원`
    const man = Math.floor(remainder / 10000)
    if (man === 0) return `${amount < 0 ? '-' : ''}${eok}억원`
    return `${amount < 0 ? '-' : ''}${eok}억 ${man.toLocaleString()}만원`
  }
  if (Math.abs(amount) >= 10000) {
    const man = Math.floor(Math.abs(amount) / 10000)
    const remainder = Math.abs(amount) % 10000
    if (remainder === 0) return `${amount < 0 ? '-' : ''}${man}만원`
    return `${amount < 0 ? '-' : ''}${man}만 ${remainder.toLocaleString()}원`
  }
  return `${amount.toLocaleString()}원`
}
