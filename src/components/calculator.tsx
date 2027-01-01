import { useEffect } from 'react'
import { api } from '../lib/api'
import type { Row } from './workspace'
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
  discount: 'Annual discount rate (%)',
  delay: 'Months before OAH service starts',
  operatingIncrease: 'Annual operating cost increase (%)',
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
              const integer = ['years', 'users', 'subscriptions', 'delay'].includes(k)
              return (
                <label key={k}>
                  {fields[k]}
                  <input
                    type="number"
                    min={integer && k !== 'delay' ? 1 : 0}
                    max={
                      k === 'years' ? 10 : k === 'delay' ? 120 : fields[k].includes('%') ? 50 : 1e8
                    }
                    step={integer ? 1 : 0.01}
                    value={Number.isNaN(inputs[k]) ? '' : (inputs[k] ?? 0)}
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
          paid at the start of each year. Labor savings affect net benefit only. The default service
          start is day 61. Change the delay in advanced assumptions to compare other terms.
        </p>
        {!compact && r && <Alternatives base={inputs} />}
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
              set({ ...sample, implementation: 1440, maintenance: 2000, delay: 2 })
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
function Alternatives({ base }: { base: Inputs }) {
  const [sources, load] = useState<Row>(),
    [job, pick] = useState(0),
    [result, set] = useState<Row>(),
    [error, msg] = useState('')
  const [values, assign] = useState<Row>({})
  useEffect(() => {
    api('public/benchmarks')
      .then((r) => load(r.benchmarks))
      .catch(() => msg('Benchmarks unavailable.'))
  }, [])
  const key = JSON.stringify({ values, job, base })
  const wage = sources?.jobs[job]
  return (
    <details className="my-6">
      <summary className="font-semibold">Compare hiring and outsourced engineering</summary>
      <p>
        Use the same monthly workload and scope. Enter zero for confirmed exclusions. Compare the
        ownership inputs above against these recurring alternatives.
      </p>
      {wage && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            msg('')
            try {
              const fields = Object.fromEntries(
                [...new FormData(e.currentTarget)].map(([k, v]) => [k, Number(v)]),
              )
              set({ ...(await api('public/alternatives', { base, ...fields })), key })
            } catch (e) {
              msg((e as Error).message)
            }
          }}
        >
          <label>
            US wage benchmark
            <select
              value={job}
              onChange={(e) => {
                pick(+e.target.value)
                assign({ ...values, hourly: undefined })
              }}
            >
              {sources!.jobs.map((x: Row, i: number) => (
                <option key={i} value={i}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <p>
            <a className="underline" href={wage.url}>
              {wage.period} wage table
            </a>{' '}
            · {usd(wage.annual)} annual mean.{' '}
            <a href={sources!.benefits.url} className="underline">
              {sources!.benefits.period} compensation mix
            </a>
            . Reviewed {wage.reviewed}.
          </p>
          <div className="fields">
            {Object.entries({
              hourly: 'Hourly wage ($)',
              hours: 'Hours needed monthly',
              benefits: 'Benefits share of compensation (%)',
              management: 'Management per month ($)',
              infrastructure: 'Infrastructure per month ($)',
              outsourced: 'Outsourcing quote per month ($)',
              setup: 'Outsourcing setup ($)',
            }).map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  type="number"
                  min={0}
                  step=".01"
                  name={k}
                  required
                  value={
                    values[k] ??
                    (k === 'hourly' ? wage.hourly : k === 'benefits' ? sources!.benefits.share : '')
                  }
                  onChange={(e) => assign({ ...values, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <button className="btn primary">Compare four options</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {result?.key === key && (
        <>
          <p>
            Monthly wages {usd(result.wages)} plus benefits {usd(result.benefits)}. Management and
            infrastructure apply to hiring and outsourcing. Positive savings favor ownership.
          </p>
          {result.rows.map((r: Row, i: number) => (
            <article key={i}>
              <h3>
                {['Subscriptions', 'Internal hiring', 'Outsourced engineering', 'Old Alex Hub'][i]}
              </h3>
              {[1, 3, 5, 10].map((y) => (
                <div key={y}>
                  Year {y} · {usd(r.list[y - 1])}
                </div>
              ))}
              {i !== 3 && (
                <p>
                  {base.years}-year savings {usd(r.saving)} · ROI{' '}
                  {r.roi == null ? 'Unavailable' : r.roi + '%'} ·{' '}
                  {r.crossing
                    ? 'Break-even at month ' + r.crossing
                    : 'Break-even is not reached within the selected period.'}
                </p>
              )}
            </article>
          ))}
        </>
      )}
    </details>
  )
}
