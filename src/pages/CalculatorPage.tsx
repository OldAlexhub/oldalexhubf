import { Calculator } from '../components/calculator'
import { sample, assumptions } from '../shared/comparison'
import { useSearchParams } from 'react-router-dom'
export default function CalculatorPage() {
  const [params] = useSearchParams()
  const q = Object.fromEntries(params)
  const data = assumptions.safeParse({
    ...sample,
    ...Object.fromEntries(Object.entries(q).map(([k, v]) => [k, Number(v)])),
  })
  return (
    <section className="wrap calcPage">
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
