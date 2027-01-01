import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts'
import { compare, sample, assumptions, usd, type Inputs } from '../shared/comparison'
const fields: Record<keyof Inputs, string> = {
  monthly: 'Current software per month ($)',
  implementation: 'Implementation ($)',
  maintenance: 'Monthly maintenance ($)',
  years: 'Comparison period (years)',
  subscriptions: 'Subscriptions',
  increase: 'Annual price increase (%)',
  users: 'Current users',
  growth: 'Annual user growth (%)',
  hosting: 'Monthly hosting ($)',
  annual: 'Other annual subscription costs ($)',
  migration: 'Migration ($)',
  future: 'Development at end of year one ($)',
  labor: 'Monthly labor savings ($)',
  discount: 'Annual discount rate (%)',operatingIncrease:'Annual operating cost increase (%)',
}
export function Calculator({
  compact = false,
  initial = sample,
}: {
  compact?: boolean
  initial?: Inputs
}) {
  const [inputs, set] = useState(initial),
    [advanced, expand] = useState(false),
    [annual, toggle] = useState(false),
    [error, message] = useState('')
  const valid = assumptions.safeParse(inputs)
  const r = valid.success ? compare(inputs) : null
  async function download() {
    message('')
    try {
      const res = await fetch('/api/comparison.pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs),
      })
      if (!res.ok) throw Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = 'Old-Alex-Hub-comparison.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
    } catch {
      message('Report unavailable. Please retry.')
    }
  }
  return (
    <div className="split">
      <div>
        <div className="fields">
          {(Object.keys(fields) as (keyof Inputs)[])
            .slice(0, compact || !advanced ? 4 : undefined)
            .map((k) => {
              const integer = ['years', 'users', 'subscriptions'].includes(k)
              return (
                <label key={k}>
                  {fields[k]}
                  <input
                    type="number"
                    min={integer ? 1 : 0}
                    max={k === 'years' ? 10 : fields[k].includes('%') ? 50 : 1e8}
                    step={integer ? 1 : 0.01}
                    value={Number.isNaN(inputs[k]) ? '' : inputs[k]??0}
                    onChange={(e) => set({ ...inputs, [k]: e.target.valueAsNumber })}
                  />
                </label>
              )
            })}
        </div>
        {!compact && (
          <button className="link my-4" aria-expanded={advanced} onClick={() => expand(!advanced)}>
            {advanced ? 'Hide' : 'Show'} advanced assumptions {advanced ? '−' : '+'}
          </button>
        )}
        <p className="text-sm">
          Example inputs in USD, separate from any project quote. Monthly expense includes all
          subscriptions and users. Prices and seat counts compound annually. Other annual costs are
          paid at the start of each year. Labor savings affect net benefit only.
        </p>
        {compact ? (
          <Link
            className="link"
            to={
              '/calculator?' +
              new URLSearchParams(Object.entries(inputs).map(([k, v]) => [k, String(v)]))
            }
          >
            Open full calculator →
          </Link>
        ) : (
          <button
            className="link"
            onClick={() => {
              set(sample)
              toggle(false)
              message('')
            }}
          >
            Restore example
          </button>
        )}
      </div>
      {!r ? (
        <p role="alert">
          Enter valid values. Use 1 to 10 years, positive counts, rates from 0 to 50% and
          nonnegative costs with at most two decimals.
        </p>
      ) : (
        <div className="panel min-w-0 costResults">
          <span className="eyebrow">
            {inputs.years} year net {r.savings < 0 ? 'cost increase' : 'savings'}
          </span>
          <h2 aria-live="polite">{usd(Math.abs(r.savings))}</h2>
          <p>
            {r.savings < 0
              ? 'Existing software is financially preferable.'
              : r.savings === 0
                ? 'The two options are equal.'
                : 'Custom technology has a net benefit.'}{' '}
            {r.percent != null && r.percent.toFixed(2) + '% of subscription costs.'}
          </p>
          {[
            ['Existing software', usd(r.buy)],
            ['Custom ownership', usd(r.build)],
            ['Monthly operating savings', usd(r.monthly)],
            ['Break-even', r.breakEven ? 'Month ' + r.breakEven : 'Not reached'],
          ].map(([l, v]) => (
            <div
              className="flex justify-between gap-3 border-b border-slate-200 py-2 text-sm"
              key={l}
            >
              {l}
              <b>{v}</b>
            </div>
          ))}
          {!compact && (
            <>
              <button className="link my-5" onClick={() => toggle(!annual)}>
                {annual ? 'Annual' : 'Cumulative'} cost · switch view
              </button>
              <ResponsiveContainer width="100%" height={245}>
                <LineChart
                  data={
                    annual
                      ? r.annual.slice(0, inputs.years)
                      : [
                          { year: 0, buy: 0, build: inputs.implementation + inputs.migration },
                          ...r.annual.slice(0, inputs.years),
                        ]
                  }
                  margin={{ right: 15 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    type="number"
                    dataKey="year"
                    domain={[0, inputs.years]}
                    allowDecimals={false}
                  />
                  <YAxis
                    width={76}
                    tickFormatter={(n) =>
                      '$' + Number(n).toLocaleString('en-US', { notation: 'compact' })
                    }
                  />
                  <Tooltip formatter={(v) => usd(Number(v))} />
                  <Legend />
                  {r.breakEven && !annual && (
                    <ReferenceLine x={r.breakEven / 12} stroke="#64748b" strokeDasharray="3 4" />
                  )}
                  <Line
                    name="Subscriptions"
                    dataKey={annual ? 'subscription' : 'buy'}
                    stroke="#2563eb"
                    dot={inputs.years === 1}
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                  <Line
                    name="Ownership"
                    dataKey={annual ? 'custom' : 'build'}
                    stroke="#087b71"
                    dot={inputs.years === 1}
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p>
                Current annual expense {usd(r.current)}. ROI on ownership costs{' '}
                {r.roi == null ? 'unavailable' : r.roi + '%'}. Net present value {usd(r.npv)}.
              </p>
              {[3, 5, 10].map((y) => (
                <p key={y}>
                  {y}-year savings <strong>{usd(r.annual[y - 1].savings)}</strong>
                </p>
              ))}
              <button className="btn primary" onClick={download}>
                Download PDF report
              </button>
              {error && <p role="alert">{error}</p>}
              <Link to="/start?problem=Expensive%20software%20subscriptions" className="link mt-5">
                Discuss these estimates →
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}
