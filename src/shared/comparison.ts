import { Decimal as D } from 'decimal.js'
import { z } from 'zod'
const money = z.number().min(0).max(1e10).multipleOf(0.01)
const rate = z.number().min(0).max(50)
export const assumptions = z.object({
  delay: z.number().int().min(0).max(120).optional(),
  monthly: money,
  subscriptions: z.number().int().positive(),
  increase: rate,
  users: z.number().int().positive(),
  growth: rate,
  implementation: money,
  maintenance: money,
  hosting: money,
  annual: money,
  migration: money,
  future: money,
  labor: money,
  years: z.number().int().min(1).max(10),
  discount: rate,
  operatingIncrease: rate.optional(),
})
export type Inputs = z.infer<typeof assumptions>
export const sample: Inputs = {
  monthly: 3000,
  implementation: 30000,
  maintenance: 799,
  hosting: 0,
  years: 5,
  subscriptions: 1,
  increase: 0,
  users: 1,
  growth: 0,
  annual: 0,
  migration: 0,
  future: 0,
  labor: 0,
  discount: 0,
}
export const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export function compare(raw: Inputs, alternativeSetup = 0) {
  const a = assumptions.parse(raw)
  const cash = (n: D) => n.toDecimalPlaces(2)
  const initial = D.sum(a.implementation, a.migration)
  const operating = D.sum(a.maintenance, a.hosting)
  let buy = new D(alternativeSetup),
    build = initial,
    benefit = new D(0),
    npv = initial.neg(),
    breakEven: number | null = null
  const annual = []
  for (let year = 1; year <= 10; year++) {
    const seatFactor = new D(a.growth)
      .div(100)
      .plus(1)
      .pow(year - 1)
    const monthly = cash(
      new D(a.monthly)
        .mul(
          new D(a.increase)
            .div(100)
            .plus(1)
            .pow(year - 1),
        )
        .mul(seatFactor),
    )
    const adjusted = cash(
      operating.mul(
        new D(a.operatingIncrease ?? 0)
          .div(100)
          .plus(1)
          .pow(year - 1),
      ),
    )
    const old = year === 1 ? new D(0) : buy,
      prior = year === 1 ? new D(0) : build
    for (let m = 1; m <= 12; m++) {
      const month = 12 * (year - 1) + m
      const current = monthly.plus(m === 1 ? a.annual : 0)
      const running = (month <= (a.delay ?? 0) ? new D(a.hosting) : adjusted).plus(
        month === 12 ? a.future : 0,
      )
      buy = buy.plus(current)
      build = build.plus(running)
      benefit = benefit.plus(a.labor)
      const flow = current.minus(running).plus(a.labor)
      npv = npv.plus(cash(flow.div(new D(a.discount).div(100).plus(1).pow(new D(month).div(12)))))
      if (
        breakEven === null &&
        buy.plus(benefit).gte(build) &&
        (flow.gt(0) || (alternativeSetup > 0 && month === 1))
      )
        breakEven = month
    }
    const savings = buy.minus(build).plus(benefit)
    annual.push({
      year,
      buy: buy.toNumber(),
      build: build.toNumber(),
      subscription: buy.minus(old).toNumber(),
      custom: build.minus(prior).toNumber(),
      labor: benefit.toNumber(),
      savings: savings.toNumber(),
      npv: npv.toNumber(),
      breakEven,
      percent: buy.eq(0) ? null : cash(savings.div(buy).mul(100)).toNumber(),
      roi: build.eq(0) ? null : cash(savings.div(build).mul(100)).toNumber(),
    })
  }
  return {
    ...annual[a.years - 1],
    annual,
    current: annual[0].subscription,
    monthly: cash(
      new D(a.monthly).plus(new D(a.annual).div(12)).plus(a.labor).minus(operating),
    ).toNumber(),
  }
}
