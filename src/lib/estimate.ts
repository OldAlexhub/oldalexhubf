import { usd } from '../shared/comparison'
export type Design = {
  eligibility: string
  departments?: number
  products: number[]
  functions: number[]
  mobile: number[]
  desktop: number[]
  ai: number[]
  management: number[]
  workflows?: number
  systems?: number
  languages?: number
  volume?: number
  frequency?: string
  contract: boolean
}
export const blankDesign: Design = {
  eligibility: '',
  products: [],
  functions: [],
  mobile: [],
  desktop: [],
  ai: [],
  management: Array(8).fill(0),
  contract: false,
}
export type Brief = Record<string, any>
export type Selection = {
  brief?: Brief
  design?: Design
  tier?: number
  company?: Record<string, number>
  solution: number | null
  answers: number[]
  plan: number
  years: number
  current?: number
  investment?: number
  credit: boolean
  creditLimit?: number
  version?: number
  escalation?: number
  increase?: number
  extraHours?: number
  storage?: number
  bandwidth?: number
  hosting?: number
  maintenance?: number
  engineering?: number
  other?: number
  training?: number
  migration?: number
  setup?: number
  vendor?: number
  future?: number
}
export const initialSelection: Selection = {
  tier: 1,
  solution: 3,
  plan: 1,
  years: 5,
  answers: Array(12).fill(0),
  credit: true,
}
export type Rate = { name: string; research: number; monthly: number[]; annual: number[] }
export type Catalog = {
  release?: {
    products: string[]
    functions: string[]
    specials: string[][]
    management: string[]
    choices: string[][]
    stages: string[]
    ends: number[]
    ceilings: number[]
    discounts: number[]
    items: { price: number; scope: string; name: string }[]
  }
  preview: boolean
  version: number
  tiers: string[]
  ownership: string[]
  bounds: number[][]
  questions: string[]
  scaleNames: string[]
  expenses: Record<string, string>
  solutions: string[]
  rates: Rate[]
  terms: Record<string, string>
  warranty: number
  consultation: number
  creditDays: number
  creditPercent: number
}
type Option = {
  discount: number
  applied: number
  commitment: number
  initial: number | null
  roi: number | null
  name: string
  monthly: number
  annual: number
  oah: number
  oahAnnual: number
  externalMonthly: number | null
  externalAnnual: number | null
  total: number
  annualTotal: number
  additional: number
  engineering: number
  disk: number | null
  transfer: number | null
  oneTime: number | null
  oneTimeExtras: number | null
  unknown: string[]
  comparison: {
    year: number
    current: number | null
    oah: number
    cost: number
    savings: number | null
  }[]
  breakEven: number | null
  savings: number | null
  operatingSavings: number | null
}
export type Estimate = {
  proposal?: Brief
  discount: number
  release?: {
    undecided: boolean
    recommendation: number
    why: string
    assessment: string
    ceiling: number
    review: string[]
    deferred: string[]
    subtotal: number
    items: {
      name: string
      count: number
      unit: number
      amount: number
      scope: string
      required: boolean
      supports?: string[]
    }[]
  }
  version: number
  preview: boolean
  reference: string
  selection: Selection
  classification: string
  tier: number
  used: string[]
  solution: string
  complexity: string
  included?: string
  research: number
  eligible: number
  applied: number
  low: number | null
  high: number | null
  gross: number | null
  balance: number | null
  initial: number | null
  schedule: {
    name: string
    discount: number
    percent: number
    gross: number
    credit: number
    due: number
    remaining: number
    trigger: string
  }[]
  services: Record<string, string[]>
  extras: {
    name: string
    allowance: string
    unit: string
    method: string
    trigger: string
    handling: string
    approval: string
  }[]
  options: Option[]
  difference: (number | null)[]
}
export const cost = (n?: number | null) =>
  n == null ? 'To assess' : usd(n === 0 ? 0 : n).replace(/\.00$/, '')
export const range = (r: Estimate) =>
  r.release
    ? cost(r.gross)
    : r.low === null
      ? 'Needs assessment'
      : r.high == null
        ? 'From ' + cost(r.low)
        : cost(r.low) + ' – ' + cost(r.high)
export const periods = [1, 3, 5, 10]
export const term = (p: Catalog, k: string) =>
  p.terms[k] || 'To be confirmed in the written proposal.'
