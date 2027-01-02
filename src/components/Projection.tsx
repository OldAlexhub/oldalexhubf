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
} from 'recharts'
import { type Selection, type Estimate, type Catalog, cost, periods, term } from '../lib/estimate'
import { ServiceDetails } from './PriceGuide'
type Props = { r: Estimate; p: Catalog; a: Selection; change: (v: Partial<Selection>) => void }
export function NumberField({
  label,
  value,
  onChange,
  max = 10000000,
  min = 0,
  step = 0.01,
  hint = 'Unknown',
}: {
  label: string
  value?: number
  onChange: (n: number | undefined) => void
  max?: number
  min?: number
  step?: number
  hint?: string
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value ?? ''}
        placeholder={hint}
        onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.valueAsNumber)}
      />
    </label>
  )
}
export function Matrix({
  r,
  rows,
}: {
  r: Estimate
  rows: Record<string, (number | null | undefined)[]>
}) {
  return (
    <table className="priceTable">
      <thead>
        <tr>
          <th>USD</th>
          {r.options.map((o) => (
            <th key={o.name}>{o.name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Object.entries(rows).map(([name, vals]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {vals.map((v, i) => (
              <td
                data-label={r.options[i].name}
                key={i}
                className={r.selection.plan === i ? 'marked' : ''}
              >
                {cost(v)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
const colors = ['#a76915', '#196c6c', '#184883', '#7c578e']
export function Projection({ r, p, a, change }: Props) {
  const [yearly, annual] = useState(false)
  const options = r.options,
    chosen = options[a.plan]
  const row = (
    k:
      | 'monthly'
      | 'annual'
      | 'total'
      | 'annualTotal'
      | 'additional'
      | 'externalMonthly'
      | 'oneTime'
      | 'externalAnnual'
      | 'oah'
      | 'oahAnnual'
      | 'disk'
      | 'transfer'
      | 'engineering',
  ) => options.map((v) => v[k])
  const same = (n?: number | null) => options.map(() => n)
  const data = chosen.comparison.slice(0, a.years).map((v, j) => ({
    year: v.year,
    current: v.current,
    ...Object.fromEntries(options.map((o, i) => ['plan' + i, o.comparison[j].cost])),
  }))
  const expense = (k: string, label: string, max?: number, hint?: string) => (
    <NumberField
      key={k}
      label={label}
      value={a[k as keyof Selection] as number | undefined}
      max={max}
      hint={hint}
      onChange={(v) => change({ [k]: v })}
    />
  )
  return (
    <>
      <section id="ownership-options">
        <span className="eyebrow">After delivery</span>
        <h2>Choose who runs your software</h2>
        <p>
          All three options include the agreed custom source code, repository and administrative
          access, deployment instructions, database schema, documentation and data export after
          payment. The {p.warranty}-day defect warranty is separate from support. Covered defects
          are never billed as routine maintenance.
        </p>
        <div className="priceSwitch">
          {['Monthly', 'Annual'].map((v, i) => (
            <button key={v} aria-pressed={yearly === !!i} onClick={() => annual(!!i)}>
              {v}
            </button>
          ))}
        </div>
        <div className="models">
          {options.map((o, i) => (
            <button key={o.name} aria-pressed={a.plan === i} onClick={() => change({ plan: i })}>
              <strong>{o.name}</strong>
              {r.release && (
                <small>
                  Development discount {cost(o.discount)} ·{' '}
                  {o.commitment
                    ? 'Minimum 12 months ' + cost(o.commitment)
                    : i
                      ? 'Month-to-month'
                      : 'No subscription'}
                </small>
              )}
              <b>
                {cost(yearly ? o.annual : o.monthly)}
                {r.tier === 5 && i > 0 ? '+' : ''} <small>/ {yearly ? 'year' : 'month'}</small>
              </b>
              <span>
                {
                  [
                    'You own it and manage it. You handle hosting, maintenance, security, backups and recovery. External costs still apply.',
                    'You host it. We maintain the application. You handle servers, databases, monitoring, backups, scaling and recovery.',
                    'We host and maintain it. Server and database management, monitoring, backups, deployment and scaling are subject to limits.',
                  ][i]
                }
              </span>
              <small>
                {i
                  ? r.services['Included engineering hours per month'][i] + ' service hours / month'
                  : 'Optional engineering available'}{' '}
                · {r.services['Additional engineering per hour'][i]}/hr extra
              </small>
            </button>
          ))}
        </div>
        <p>
          {r.release
            ? 'Service hours cover agreed meetings, consulting, maintenance, troubleshooting and engineering. '
            : ''}
          Starting rates in USD. Annual charges equal 12 monthly charges. {term(p, 'billing')}
        </p>
        <ServiceDetails r={r} p={p} />
      </section>
      <section id="investment">
        <span className="eyebrow">Cash flow</span>
        <h2>Your Total Investment</h2>
        <p>
          Enter costs outside the base prices. Leave unknowns blank and enter zero only for
          confirmed exclusions. All totals are known subtotals before tax. Hosting applies to the
          first two options and internal maintenance only to independence.
        </p>
        <details className="priceDisclosure">
          <summary>Operating expenses and additional usage</summary>
          <div className="priceFields">
            {Object.entries(p.expenses)
              .slice(0, 4)
              .map(([k, v]) => expense(k, v + ' ($/mo)'))}
            {expense('extraHours', 'Total OAH engineering hours / month', 744, '0')}
            {expense('storage', 'Managed storage needed (GB)', 1e6, '0')}
            {expense('bandwidth', 'Monthly managed transfer (GB)', 1e6, '0')}
            {expense('escalation', 'Annual operating cost increase (%)', 50, '0')}
          </div>
          <p>
            Engineering hours exclude warranty fixes. Enter external engineering only for separate
            work. The projection assumes steady monthly usage without banked hours and adjusts
            recurring costs once a year.
          </p>
          <Matrix
            r={r}
            rows={{
              'OAH engineering above allowance': row('engineering'),
              'Additional storage': row('disk'),
              'Additional transfer': row('transfer'),
            }}
          />
        </details>
        <details className="priceDisclosure">
          <summary>One-time expenses and future development</summary>
          <p>
            Only enter work outside the estimated development scope. Future development is added at
            month 12.
          </p>
          <div className="priceFields">
            {Object.entries(p.expenses)
              .slice(4)
              .map(([k, v]) => expense(k, v + ' ($)'))}
          </div>
        </details>
        <details className="priceDisclosure" id="breakdown">
          <summary>View detailed breakdown</summary>
          <Matrix
            r={r}
            rows={{
              Consultation: same(0),
              Research: same(r.research),
              Proposal: same(0),
              Development: same(r.gross),
              'Agreement discount': options.map((o) => -o.discount),
              'Research credit': options.map((o) => -o.applied),
              'One-time OAH': options.map((o) => o.initial),
              'Additional migration': same(a.migration),
              'Additional training': same(a.training),
              Setup: same(a.setup),
              'Third parties': same(a.vendor),
              'One-time subtotal': row('oneTime'),
              'Future work at month 12': same(a.future),
              'Monthly OAH base': row('monthly'),
              'Monthly OAH extras': row('additional'),
              'Monthly OAH subtotal': row('oah'),
              'Annual OAH subtotal': row('oahAnnual'),
              'External monthly subtotal': row('externalMonthly'),
              'External annual subtotal': row('externalAnnual'),
              'Monthly operating subtotal': row('total'),
              'Annual operating subtotal': row('annualTotal'),
            }}
          />
        </details>
        <h3>OAH charges and estimated costs</h3>
        <p>
          {r.release
            ? 'OAH recurring billing starts on day 61, modeled from month three. External expenses start immediately.'
            : 'Twelve months of service each year.'}{' '}
          Assumes {a.escalation ?? 0}% annual escalation. OAH includes implementation and recurring
          services. Estimated costs also include your entered expenses.
        </p>
        <Matrix
          r={r}
          rows={{
            'One-time investment': row('oneTime'),
            'Monthly operating cost': row('total'),
            'Annual operating cost': row('annualTotal'),
            ...Object.fromEntries(
              periods.flatMap((y) => [
                ['Year ' + y + ' · OAH', options.map((o) => o.comparison[y - 1]?.oah)],
                ['Year ' + y + ' · with expenses', options.map((o) => o.comparison[y - 1]?.cost)],
              ]),
            ),
          }}
        />
        <div className="assumption">
          <b>Outside these subtotals</b>
          <p>
            {term(p, 'tax')} {term(p, 'vendors')} Unpriced services, taxes and unresolved expenses
            are excluded.
          </p>
          {options.map((o) =>
            o.unknown.length ? (
              <div key={o.name}>
                <b>{o.name}</b> · {o.unknown.join(', ')}
              </div>
            ) : null,
          )}
        </div>
      </section>
      <section id="compare">
        <span className="eyebrow">Build vs. Buy</span>
        <h2>Keep your software or replace it?</h2>
        <div className="priceFields">
          {expense('current', 'Current software per month ($)')}
          {expense('increase', 'Annual subscription increase (%)', 50, '0')}
        </div>
        {options.some((o) => o.initial === null) ? (
          <p>
            We need to assess your custom development requirements before a meaningful comparison is
            possible.
          </p>
        ) : (
          <>
            <div className="priceSwitch">
              {periods.map((y) => (
                <button key={y} aria-pressed={a.years === y} onClick={() => change({ years: y })}>
                  {y} {y === 1 ? 'year' : 'years'}
                </button>
              ))}
            </div>
            <div className="costChart">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={[
                    {
                      year: 0,
                      current: a.current == null ? null : 0,
                      plan0: options[0].oneTime,
                      plan1: options[1].oneTime,
                      plan2: options[2].oneTime,
                    },
                    ...data,
                  ]}
                  margin={{ top: 12, right: 18 }}
                >
                  <CartesianGrid vertical={false} stroke="#dce4eb" />
                  <XAxis dataKey="year" tickFormatter={(v) => 'Y' + v} />
                  <YAxis
                    width={68}
                    tickFormatter={(v) =>
                      '$' + Number(v).toLocaleString('en-US', { notation: 'compact' })
                    }
                  />
                  <Tooltip formatter={(v) => cost(Number(v))} labelFormatter={(v) => 'Year ' + v} />
                  {[...p.ownership, 'Current software'].map((name, i) => (
                    <Line
                      key={name}
                      name={name}
                      dataKey={i === 3 ? 'current' : 'plan' + i}
                      stroke={colors[i]}
                      strokeWidth={i === a.plan ? 4 : 2}
                      strokeDasharray={i === 3 ? '5 3' : undefined}
                      isAnimationActive={false}
                      dot={{ r: 2 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
              <div className="chartLabels">
                {[...p.ownership, 'Current software'].map((n, i) => (
                  <span key={n} style={{ color: colors[i] }}>
                    {n} ·{' '}
                    {cost(
                      i === 3
                        ? chosen.comparison[a.years - 1].current
                        : options[i].comparison[a.years - 1].cost,
                    )}
                  </span>
                ))}
              </div>
            </div>
            <Matrix
              r={r}
              rows={{
                'Difference vs. selection': r.difference,
                'Monthly operating savings': options.map((o) => o.operatingSavings),
                'Subscription replacement savings': options.map((o) => o.savings),
              }}
            />
            <div className="assumption" aria-live="polite">
              {chosen.savings == null ? (
                r.proposal ? (
                  'Savings and break-even require a current cost, complete expenses and confirmation of equivalent scope below.'
                ) : (
                  'Enter current software spending for savings and break-even.'
                )
              ) : (
                <>
                  <strong>
                    {chosen.savings < 0
                      ? 'Keeping your existing software costs ' + cost(-chosen.savings) + ' less.'
                      : chosen.savings === 0
                        ? 'Costs are equal.'
                        : 'Estimated savings of ' +
                          cost(chosen.savings) +
                          ' over ' +
                          a.years +
                          ' years.'}
                  </strong>
                  <p>
                    {chosen.breakEven
                      ? 'First break-even at month ' +
                        chosen.breakEven +
                        '. Later costs may reverse it.'
                      : 'Break-even is not reached within the selected period.'}{' '}
                    This compares known costs only.{' '}
                    {chosen.roi != null && <>Return on ownership cost {chosen.roi}%.</>}
                  </p>
                </>
              )}
            </div>
            {r.proposal ? (
              <a className="link" href="#alternatives">
                Compare five delivery options
              </a>
            ) : a.current == null ? (
              <Link className="link" to="/calculator">
                Open the standalone Build vs. Buy example →
              </Link>
            ) : (
              <Link
                className="link"
                to="/calculator"
                state={{
                  pricingInputs: {
                    implementation: chosen.oneTime,
                    maintenance: chosen.oah,
                    hosting: chosen.externalMonthly ?? 0,
                    delay: r.release ? 2 : 0,
                    monthly: a.current,
                    operatingIncrease: a.escalation ?? 0,
                    increase: a.increase ?? 0,
                    future: a.future ?? 0,
                    years: a.years,
                  },
                }}
              >
                Explore these figures in Build vs. Buy →
              </Link>
            )}
          </>
        )}
      </section>
    </>
  )
}
