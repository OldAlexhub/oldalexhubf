import { Calculator } from '../../components/calculator'
export const metadata = {
  title: 'Build vs buy calculator',
  alternates: { canonical: '/calculator' },
}
import { sample, assumptions } from '../../../packages/shared/comparison'
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const q = await searchParams
  const data = assumptions.safeParse({
    ...sample,
    ...Object.fromEntries(Object.entries(q).map(([k, v]) => [k, Number(v)])),
  })
  return (
    <section className="wrap">
      <span className="eyebrow">Financial comparison</span>
      <h1>Build or buy?</h1>
      <p>
        Compare the cost of renewing your subscriptions with owning a custom system. Use your
        figures to replace the illustrative estimates.
      </p>
      <Calculator initial={data.data} />
    </section>
  )
}
