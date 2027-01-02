import { useState, type Dispatch, type SetStateAction } from 'react'
import { api, policyPreview } from '../lib/api'
import type { Row } from './workspace'
import { cost, range, type Estimate, type Rate } from '../lib/estimate'
import { plans } from '../shared/proposal'

const serviceFields: Record<string, string> = {
  hours: 'Engineering hours per month',
  additional: 'Additional hourly rate ($)',
  increment: 'Minimum billing increment (hours)',
  rollover: 'Unused hours policy',
  availability: 'Support availability',
  response: 'Response target',
  overages: 'Overage conditions',
  capacity: 'Hosting specifications',
  storage: 'Storage included (GB)',
  transfer: 'Transfer included (GB per month)',
  storageRate: 'Storage overage ($/GB)',
  transferRate: 'Transfer overage ($/GB)',
  backup: 'Backup frequency',
  retention: 'Backup retention',
  monitoring: 'Monitoring',
  recovery: 'Recovery procedures',
  ssl: 'SSL management',
}
const optionalMoney = [
  'independentIncrement',
  'high',
  'deliveryCost',
  'researchCost',
  'storage',
  'transfer',
  'increment',
  'storageRate',
  'transferRate',
]
type Check = {
  issues: string[]
  active: Rate[]
  rates: Rate[]
  proposed: Estimate
  previous: Estimate | null
}
export function OfferEditor({
  policy,
  set,
  o,
}: {
  policy: Row
  set: Dispatch<SetStateAction<Row>>
  o: Row
}) {
  const offer = policy.offer
  const [solution, pick] = useState(0),
    [tier, choose] = useState(1),
    [plan, select] = useState(0)
  const [error, msg] = useState(''),
    [check, review] = useState<{ report: Check; key: string }>()
  const key = JSON.stringify([policy, solution, tier])
  const report = check?.key === key ? check.report : null
  function edit(fn: (v: Row) => void) {
    set((old) => {
      const copy = structuredClone(old)
      fn(copy.offer)
      copy.offer.reviewed = false
      return copy
    })
  }
  function field(path: (string | number)[], name: string, title: string) {
    const v = path.reduce<Row>((obj, k) => obj[k], offer)[name]
    const nullable =
      optionalMoney.includes(name) ||
      v === null ||
      (path[0] === 'release' && ['capacity', 'preferred', 'hours'].includes(name)) ||
      ['reserve', 'costs'].includes(String(path.at(-1)))
    const numeric = nullable || typeof v === 'number'
    return (
      <label key={[...path, name].join('.')}>
        {title}
        <input
          type={numeric ? 'number' : 'text'}
          min={numeric ? 0 : undefined}
          step={numeric ? 0.01 : undefined}
          value={v ?? ''}
          placeholder={nullable ? 'Needs review' : ''}
          maxLength={numeric ? undefined : name === 'scope' ? 240 : 500}
          onChange={(e) => {
            const value = numeric
              ? nullable && e.target.value === ''
                ? null
                : +e.target.value
              : e.target.value
            edit((d) => {
              path.reduce<Row>((obj, k) => obj[k], d)[name] = value
            })
          }}
        />
      </label>
    )
  }
  const chooser = (
    <div className="fields">
      <label>
        Company tier
        <select value={tier} onChange={(e) => choose(+e.target.value)}>
          {o.tiers.map((v: string, i: number) => (
            <option value={i} key={i}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label>
        Preview product
        <select value={solution} onChange={(e) => pick(+e.target.value)}>
          {o.names.slice(0, 6).map((v: string, i: number) => (
            <option key={i} value={i}>
              {v}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
  return (
    <div className="offerEditor">
      <h3>Customer pricing and readiness</h3>
      <p>
        Choose a tier and solution to edit or preview. A blank rate or cost is unresolved. Enter
        zero only for verified exclusions. Save a draft to keep your work.
      </p>
      {chooser}
      <details>
        <summary>Initial release and service discounts</summary>
        <div className="fields">
          {field(['release', 'ceilings'], String(tier), 'Release ceiling ($)')}
          {field(['release'], 'researchPercent', 'Research (%)')}
          {field(['release'], 'capacity', 'Available engineering hours per release')}
          {field(['release', 'discounts'], '0', 'Maintain (%)')}
          {field(['release', 'discounts'], '1', 'Host and maintain (%)')}
          {field(['release'], 'preferred', 'Existing customer rate reduction (%)')}
          {field([], 'creditPercent', 'Eligible research payment (%)')}
          {field([], 'independentIncrement', 'Independent billing increment (hours)')}
          {field([], 'independentRate', 'Independent engineering ($/hour)')}
        </div>
        <h4>Launch delivery costs ($)</h4>
        <div className="fields">
          {o.reserves.map((label: string, i: number) =>
            field(['release', 'reserve'], String(i), label),
          )}
        </div>
        <h4>Service workload weights (%)</h4>
        <div className="fields">
          {o.factors.map((label: string, i: number) =>
            field(['release', 'weights'], String(i), label),
          )}
        </div>
      </details>
      <details>
        <summary>Feature catalog</summary>
        <p>
          Hours use the Frontend internal labor rate. Enter baseline scope and effort for each
          feature.
        </p>
        {o.names.map((name: string, i: number) => (
          <details key={name}>
            <summary>{name}</summary>
            <div className="fields">
              {['scope', 'price', 'hours'].map((k, j) =>
                field(
                  ['release', 'items', i],
                  k,
                  ['Included scope', 'Unit price ($)', 'Engineering hours'][j],
                ),
              )}
            </div>
          </details>
        ))}
      </details>
      <details>
        <summary>Service allowances and delivery costs · {o.tiers[tier]}</summary>
        <label>
          Service
          <select value={plan} onChange={(e) => select(+e.target.value)}>
            {plans.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <div className="fields">
          {Object.entries(serviceFields)
            .slice(0, plan ? undefined : 7)
            .map(([k, v]) => field(['services', plan, tier], k, v))}
        </div>
        <h4>Internal delivery cost per month</h4>
        <p>
          Engineering is calculated separately using the plan’s internal hourly cost. Enter
          non-engineering expenses below.
        </p>
        <div className="fields">
          {o.monthly.map((k: string, i: number) =>
            field(['services', plan, tier, 'costs'], String(i), k + ' ($)'),
          )}
        </div>
        {tier > 0 && (
          <button
            type="button"
            className="link"
            onClick={() =>
              edit((v) => {
                v.services[plan][tier] = structuredClone(v.services[plan][tier - 1])
              })
            }
          >
            Copy allowances and costs from {o.tiers[tier - 1]} into this tier
          </button>
        )}
      </details>
      <details>
        <summary>Commercial terms and billing</summary>
        <div className="fields">
          {Object.entries(o.commercialLabels).map(([k, v]) => field(['terms'], k, String(v)))}
        </div>
      </details>
      <details>
        <summary>Additional charges and vendor policies</summary>
        <p>
          Document the rate or calculation method, even when the provider bills the customer.
          Additional work requires prior authorization.
        </p>
        {Object.entries(o.extraLabels).map(([k, title]) => (
          <details key={k}>
            <summary>{String(title)}</summary>
            <div className="fields">
              {Object.entries({
                allowance: 'Included allowance',
                unit: 'Billing unit',
                method: 'Unit price or calculation',
                trigger: 'When applicable',
              }).map(([n, v]) => field(['extras', k], n, v))}
              <label>
                Billing responsibility
                <select
                  value={offer.extras[k].handling}
                  onChange={(e) => {
                    const v = e.target.value
                    edit((d) => {
                      d.extras[k].handling = v
                    })
                  }}
                >
                  {['Review', 'Included', 'Direct', 'Pass-through', 'OAH', 'Tax'].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
          </details>
        ))}
      </details>
      <label>
        <input
          type="checkbox"
          checked={offer.reviewed}
          onChange={(e) => set({ ...policy, offer: { ...offer, reviewed: e.target.checked } })}
        />
        I verified delivery assumptions, customer-facing wording, terms, and service limits for this
        policy.
      </label>
      <button
        className="btn outlineBtn"
        type="button"
        onClick={async () => {
          msg('')
          try {
            review({
              key,
              report: await api('admin/policy/preview', { policy, selection: { tier, solution } }),
            })
          } catch (e) {
            msg((e as Error).message)
          }
        }}
      >
        Preview and check readiness
      </button>
      {error && <p role="alert">{error}</p>}
      {report && (
        <>
          <h4>
            {report.issues.length
              ? report.issues.length + ' items to review'
              : 'Ready for approval'}
          </h4>
          <ul className="max-h-64 overflow-auto">
            {report.issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
          <h4>Customer preview · {report.proposed.classification}</h4>
          {report.proposed.release && (
            <button
              type="button"
              className="btn"
              onClick={async () => {
                try {
                  await policyPreview({ policy, selection: { tier, solution }, document: true })
                } catch (e) {
                  msg((e as Error).message)
                }
              }}
            >
              Download internal preview PDF
            </button>
          )}
          <p>
            {report.proposed.solution} · {range(report.proposed)}. Research from{' '}
            {cost(report.proposed.research)}. Credit {cost(report.proposed.applied)}. Combined{' '}
            {cost(report.proposed.initial)}.
          </p>
          {report.previous && (
            <p>
              Previous development range · {range(report.previous)} · research{' '}
              {cost(report.previous.research)}
            </p>
          )}
          <p>Installments · {report.proposed.schedule.map((row) => cost(row.due)).join(' / ')}</p>
          <table>
            <thead>
              <tr>
                <th>Active → draft</th>
                <th>Research</th>
                <th>Client hosted</th>
                <th>Managed</th>
              </tr>
            </thead>
            <tbody>
              {report.rates.map((rate, i) => (
                <tr key={rate.name}>
                  <th>{rate.name}</th>
                  <td>
                    {cost(report.active[i].research)} → {cost(rate.research)}
                  </td>
                  {[1, 2].map((j) => (
                    <td key={j}>
                      {cost(report.active[i].monthly[j])} → {cost(rate.monthly[j])} monthly
                      <br />
                      {cost(rate.annual[j])} annually
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <details>
            <summary>Preview disclosures</summary>
            {Object.entries(report.proposed.services).map(([label, values]) => (
              <p key={label}>
                <b>{label}</b> · {values.join(' / ')}
              </p>
            ))}
          </details>
        </>
      )}
    </div>
  )
}
