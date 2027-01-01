import { Calculator } from '../components/calculator'
import { sample, assumptions } from '../shared/comparison'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
export default function CalculatorPage() {
  const shared = useLocation().state?.pricingInputs
  const [params] = useSearchParams()
  const q = Object.fromEntries(params)
  const data = assumptions.safeParse({
    ...sample,
    implementation: 1440,
    maintenance: 2000,
    delay: 2,
    ...shared,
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
      <Link className="link mb-5" to="/pricing">
        Compare ownership plans and pricing →
      </Link>
      {shared && (
        <p>
          Imported known costs only. Implementation includes one-time expenses and the monthly
          figure includes all entered operating expenses. Unpriced items and taxes remain excluded.
        </p>
      )}
      <Calculator initial={data.data} />
    </section>
  )
}
