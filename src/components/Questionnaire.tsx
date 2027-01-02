import { Link } from 'react-router-dom'
import { ethics } from '../shared/forms'
import {
  cost,
  type Catalog,
  type Selection,
  type Design,
  type Estimate,
  term,
} from '../lib/estimate'
import { NumberField } from './Projection'
import { Phases } from './PriceGuide'
type Change = (patch: Partial<Selection>) => void
export function Questionnaire({
  p,
  d,
  change,
}: {
  p: NonNullable<Catalog['release']>
  d: Design
  change: Change
}) {
  function update(patch: Partial<Design>) {
    const v = { ...d, ...patch }
    if (!v.products.includes(4)) v.mobile = []
    if (!v.products.includes(5)) v.desktop = []
    if (!v.products.includes(8)) v.ai = []
    if (!v.products.includes(6) && !v.functions.includes(14)) {
      delete v.workflows
      delete v.frequency
      delete v.volume
    }
    if (!v.products.includes(6) && !v.functions.includes(14) && !v.functions.includes(12))
      delete v.systems
    if (!v.functions.includes(15)) delete v.languages
    change({ design: v })
  }
  const list = (key: 'products' | 'functions' | 'mobile' | 'desktop' | 'ai', options: string[]) => (
    <div className="optionsPanel">
      {options.map((label, i) => {
        const selected = d[key].includes(i)
        return (
          <button
            key={label}
            aria-pressed={selected}
            onClick={() => {
              const rest = d[key].filter(
                (x) =>
                  x !== i &&
                  (!(key === 'mobile' || key === 'desktop') || i > 2 || x > 2) &&
                  !(key === 'products' && (x === 10 || i === 10)),
              )
              update({ [key]: selected ? rest : [...rest, i] })
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
  const count = (key: 'workflows' | 'systems' | 'languages' | 'volume', label: string) => (
    <NumberField
      label={label}
      value={d[key]}
      onChange={(v) => update({ [key]: v })}
      step={1}
      min={1}
      max={key === 'volume' ? 1e6 : 100}
      hint={key === 'volume' ? 'Not sure' : '1'}
    />
  )
  const automation = d.products.includes(6) || d.functions.includes(14)
  return (
    <>
      <div className="priceFields">
        <NumberField
          label="Departments"
          step={1}
          min={1}
          value={d.departments}
          onChange={(departments) => update({ departments })}
        />
        <label>
          Does the project support any of these activities?
          <select value={d.eligibility} onChange={(e) => update({ eligibility: e.target.value })}>
            <option value="">Select one</option>
            {ethics.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {d.eligibility && d.eligibility !== ethics[3] && (
        <p role="alert">
          Thank you for considering us. We cannot take on this work under our{' '}
          <Link className="link" to="/ethics">
            Business Ethics policy
          </Link>
          .
        </p>
      )}
      {d.eligibility === ethics[3] && (
        <>
          <section>
            <span className="eyebrow">02 / Products</span>
            <h2>What would you like to build?</h2>
            <p>
              Choose all that apply, starting with the most important. We count shared components
              once.
            </p>
            {list('products', p.products)}
          </section>
          {!!d.products.length && (
            <>
              <section>
                <span className="eyebrow">03 / Functionality</span>
                <h2>What should it do?</h2>
                {list('functions', p.functions)}
              </section>
              <section>
                <span className="eyebrow">04 / Special requirements</span>
                {[4, 5, 8].map(
                  (n, i) =>
                    d.products.includes(n) && (
                      <div key={n}>
                        <h3>{p.products[n]}</h3>
                        {list((['mobile', 'desktop', 'ai'] as const)[i], p.specials[i])}
                      </div>
                    ),
                )}
                <div className="priceFields">
                  {automation && (
                    <>
                      {count('workflows', 'Number of workflows')}
                      {count('volume', 'Transactions per month')}
                      <label>
                        Processing frequency
                        <select
                          value={d.frequency ?? 'Not sure'}
                          onChange={(e) => update({ frequency: e.target.value })}
                        >
                          {['Not sure', 'On demand', 'Daily', 'Hourly', 'Continuous'].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                  {(d.functions.includes(12) || d.products.includes(6)) &&
                    count('systems', 'Connected systems')}
                  {d.functions.includes(15) && count('languages', 'Additional languages')}
                </div>
                <p>
                  Leave uncertain details open for review. Each selected workflow, language or
                  connection starts with one unit.
                </p>
              </section>
              <section>
                <span className="eyebrow">05 / Technology management</span>
                <h2>Who will run it?</h2>
                <div className="priceFields">
                  {p.management.map((q, i) => (
                    <label key={q}>
                      {q}
                      <select
                        value={d.management[i]}
                        onChange={(e) =>
                          update({
                            management: d.management.map((v, j) => (i === j ? +e.target.value : v)),
                          })
                        }
                      >
                        {p.choices[i].map((v, j) => (
                          <option key={j} value={j}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={d.contract}
                    onChange={(e) => update({ contract: e.target.checked })}
                  />{' '}
                  Compare qualifying 12-month agreements with {p.discounts.join('% and ')}%
                  development discounts
                </label>
                <p>
                  Month-to-month service has no development discount. Your selection is illustrative
                  and creates no commitment.
                </p>
              </section>
            </>
          )}
        </>
      )}
    </>
  )
}
export function Release({
  p,
  a,
  r,
  change,
}: {
  p: Catalog
  a: Selection
  r: Estimate
  change: Change
}) {
  const b = r.release!,
    c = p.release!
  return (
    <section id="project">
      <span className="eyebrow">06 / Results</span>
      <h2>Your initial release</h2>
      <div className="assumption">
        {b.undecided ? 'Comparison baseline' : 'Recommended'} ·{' '}
        <b>{p.ownership[b.recommendation]}</b>
        <p>
          {b.why} {b.assessment}
        </p>
        {!b.undecided && (
          <button className="link" onClick={() => change({ plan: b.recommendation })}>
            Use recommendation
          </button>
        )}
      </div>
      <p>
        {r.classification} · Development ceiling {cost(b.ceiling)}. Shared requirements are included
        once. Figures below are baseline prices before the adjustment for company size.
      </p>
      {b.items.map((v) => (
        <details key={v.name}>
          <summary>
            {v.name}
            {v.count > 1 ? ' × ' + v.count : ''}
            {v.required ? ' · Required' : ''}
            <b>{cost(v.amount)}</b>
          </summary>
          <p>
            {v.scope || 'Baseline scope to confirm.'}{' '}
            {v.supports?.length
              ? 'Needed for ' + v.supports.join(', ') + '. Shared services are billed once.'
              : ''}{' '}
            {cost(v.unit)} per unit.
          </p>
        </details>
      ))}
      {!!b.deferred.length && (
        <p className="assumption">
          Outside this initial release · {b.deferred.join(', ')}. We suggest starting with the items
          above and quoting deferred work separately.
        </p>
      )}
      {!!b.review.length && (
        <p>Needs assessment and excluded from totals · {b.review.join(', ')}.</p>
      )}
      {r.initial === null && (
        <p role="alert">
          This combination needs a scope or agreement review. Try a smaller release or
          month-to-month terms. We cannot quote it within the current limits.
        </p>
      )}
      <dl className="ledger">
        {Object.entries({
          'Feature subtotal': b.subtotal,
          'Size-adjusted development': r.gross,
          'Agreement discount': -r.discount,
          'Research fee': r.research,
          'Credit applied': -r.applied,
          'Remaining implementation': r.balance,
          'Combined investment': r.initial,
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{cost(v)}</dd>
          </div>
        ))}
      </dl>
      <label className="checkLine">
        <input
          type="checkbox"
          checked={a.credit}
          onChange={(e) => change({ credit: e.target.checked })}
        />{' '}
        Model up to {p.creditPercent}% research credit within {p.creditDays} days
      </label>
      <p>
        Verified payments only, credited once against the earliest installments. Eligibility and
        partial credits depend on the agreement. {term(p, 'credit')}
      </p>
      <Phases p={p} r={r} />
      <h3>Development payments</h3>
      {r.schedule.map((v) => (
        <details key={v.name}>
          <summary>
            {v.percent}% · {v.name}
            <b>{cost(v.due)}</b>
          </summary>
          <p>
            {v.trigger}. Gross {cost(v.gross)}, credit {cost(v.credit)}, discount {cost(v.discount)}
            , remaining {cost(v.remaining)}. {term(p, 'milestoneDue')}
          </p>
        </details>
      ))}
      <details>
        <summary>Delivery and refinement schedule</summary>
        <p>
          After written scope and architecture approval, payment, access and capacity confirmation.
          External approvals and customer delays can affect these dates.
        </p>
        {c.stages.map((v, i) => (
          <p key={v}>
            Days {i ? c.ends[i - 1] + 1 : 1} to {c.ends[i]} · {v}
          </p>
        ))}
        <Link className="link" to="/commitments">
          Service commitments
        </Link>
      </details>
    </section>
  )
}
