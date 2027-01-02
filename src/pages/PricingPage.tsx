import { Context, Staffing, Competition, Proposal } from '../components/Preliminary'
import { Questionnaire, Release } from '../components/Questionnaire'
import { blankDesign } from '../lib/estimate'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check, Download, ArrowRight, RotateCcw, ChevronDown } from 'lucide-react'
import { api } from '../lib/api'
import {
  type Selection,
  type Catalog,
  type Estimate,
  cost,
  range,
  term,
  initialSelection,
} from '../lib/estimate'
import { NumberField, Projection } from '../components/Projection'
import { Faq, Phases } from '../components/PriceGuide'
import './pricingPage.css'

type Change = (patch: Partial<Selection>) => void
const measures = {
  employees: 'Employees',
  users: 'Expected software users',
  locations: 'Operational locations',
}
function Personalize({
  p,
  a,
  change,
  r,
}: {
  p: Catalog
  a: Selection
  change: Change
  r?: Estimate
}) {
  const company = a.company
  function update(k: string, v?: number) {
    const next = { ...company }
    if (v === undefined) delete next[k]
    else next[k] = v
    change({ company: next, tier: undefined })
  }
  return (
    <section id="business">
      <span className="eyebrow">01 / Company size</span>
      <h2>Tell us about your business.</h2>
      <div className="priceSwitch">
        <button
          aria-pressed={!company}
          onClick={() => change({ tier: r?.tier ?? 1, company: undefined })}
        >
          Explore by size
        </button>
        <button aria-pressed={!!company} onClick={() => change({ tier: undefined, company: {} })}>
          Use my numbers
        </button>
      </div>
      {company ? (
        <>
          <p>
            Enter any two measures. Your revenue is optional. No name, email or account is required.
          </p>
          <div className="priceFields">
            {Object.entries(measures).map(([k, v]) => (
              <NumberField
                key={k}
                label={v}
                min={1}
                step={1}
                max={1e9}
                value={company[k]}
                onChange={(n) => update(k, n)}
                hint="Enter count"
              />
            ))}
            <label>
              Annual revenue (optional)
              <select
                value={company.revenue ?? ''}
                onChange={(e) =>
                  update('revenue', e.target.value === '' ? undefined : +e.target.value)
                }
              >
                <option value="">Prefer not to say</option>
                {[0, ...p.bounds[0]].map((n, i) => (
                  <option key={n} value={n}>
                    {i === 5
                      ? cost(n) + '+'
                      : (i ? cost(n) + ' to ' : '') + 'under ' + cost(p.bounds[0][i])}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      ) : (
        <div className="tierSelect">
          {p.tiers.map((name, i) => (
            <button key={name} aria-pressed={a.tier === i} onClick={() => change({ tier: i })}>
              {name}
              <small>
                {i ? p.bounds[1][i - 1] : 1}
                {i === 5 ? '+' : '–' + (p.bounds[1][i] - 1)}
              </small>
            </button>
          ))}
        </div>
      )}
      <p className="caption">
        {company
          ? 'We balance the measures you provide, giving proportionally more weight to available data.'
          : 'Employee ranges are a guide. Choose any size to explore sample prices.'}{' '}
        Research and monthly services use the nearest size. Development scales gradually between
        sizes.
      </p>
      {r && (
        <div className="sizeNote">
          <b>{r.classification}</b> · {company ? 'Based on ' + r.used.join(', ') : 'Manual example'}{' '}
          · Research from {cost(r.research)}
        </div>
      )}
      <details>
        <summary>Compare all six company sizes</summary>
        <p>
          Annual totals cover 12 months at the base rate, before any additional usage. Independence
          has no recurring OAH fees.
        </p>
        <table className="priceTable">
          <thead>
            <tr>
              <th>Size</th>
              <th>Research</th>
              <th>We maintain</th>
              <th>We host and maintain</th>
            </tr>
          </thead>
          <tbody>
            {p.rates.map((v, i) => (
              <tr key={v.name} className={r?.tier === i ? 'marked' : ''}>
                <th scope="row">
                  <button className="link" onClick={() => change({ company: undefined, tier: i })}>
                    {v.name}
                  </button>
                </th>
                <td data-label="Research">{cost(v.research)}</td>
                {[1, 2].map((j) => (
                  <td key={j} data-label={p.ownership[j]}>
                    <div>
                      <div>
                        <strong>
                          {cost(v.monthly[j])}
                          {i === 5 ? '+' : ''}
                        </strong>{' '}
                        monthly
                      </div>
                      <div>
                        {cost(v.annual[j])}
                        {i === 5 ? '+' : ''} annually
                      </div>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

function Scope({ r, p, a, change }: { r: Estimate; p: Catalog; a: Selection; change: Change }) {
  return (
    <section id="project">
      <span className="eyebrow">02 / Project scope</span>
      <h2>From consultation to delivery</h2>
      <Phases r={r} p={p} />
      <h3>04 · Development &amp; implementation</h3>
      <label>
        Choose one solution
        <select
          value={a.solution ?? 'custom'}
          onChange={(e) =>
            change({
              solution: e.target.value === 'custom' ? null : +e.target.value,
              answers: initialSelection.answers,
            })
          }
        >
          {p.solutions.map((n, i) => (
            <option value={i} key={n}>
              {n}
            </option>
          ))}
          <option value="custom">Custom or Unclassified Project</option>
        </select>
      </label>
      <div className="estimateRange">
        <span>{r.complexity} complexity</span>
        <b>{range(r)}</b>
      </div>
      <p>
        {a.solution === null
          ? 'We need to assess your features, integrations and delivery requirements before pricing development. Research and recurring estimates remain available.'
          : (r.included || 'Confirm included features during assessment.') +
            ' The estimate covers one category. Only rate requirements beyond its baseline. Unknown answers use basic scope.'}
      </p>
      <details className="priceDisclosure">
        <summary>Adjust complexity and requirements</summary>
        <div className="priceFields">
          {p.questions.map((q, i) => (
            <label key={q}>
              {q}
              <select
                value={a.answers[i]}
                onChange={(e) =>
                  change({ answers: a.answers.map((v, j) => (i === j ? +e.target.value : v)) })
                }
              >
                {(i === 0
                  ? ['Not sure', 'One', 'Two', 'Three', 'Four', 'Five or more']
                  : p.scaleNames
                ).map((n, j) => (
                  <option key={n} value={j}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </details>
      {r.low !== null && (
        <>
          <h3>Choose an amount to model</h3>
          {r.high !== null && r.high > r.low && (
            <input
              type="range"
              min={r.low}
              max={r.high}
              step="0.01"
              aria-label="Development investment"
              value={a.investment ?? r.low}
              onChange={(e) => change({ investment: e.target.valueAsNumber })}
            />
          )}
          <NumberField
            label="Development investment ($)"
            min={r.low}
            max={r.high ?? 1e7}
            value={a.investment}
            hint={cost(r.low) + ' starting estimate'}
            onChange={(v) => change({ investment: v })}
          />
          <p>
            We use the starting amount unless you choose another figure within the range. Scope or
            size changes reset this choice.
          </p>
          <label className="checkLine">
            <input
              type="checkbox"
              checked={a.credit}
              onChange={(e) => change({ credit: e.target.checked })}
            />
            Simulate eligible research credit
          </label>
          {a.credit && (
            <NumberField
              label="Optional credit cap ($)"
              value={a.creditLimit}
              hint={'Up to ' + cost(r.eligible)}
              onChange={(v) => change({ creditLimit: v })}
            />
          )}
          <p>
            Up to {p.creditPercent}% of verified research payments within {p.creditDays} days. A
            credit can be partial, expired or unavailable under your agreement. It applies once,
            starting with the first installment and carrying forward if needed. {term(p, 'credit')}
          </p>
          <dl className="ledger">
            {Object.entries({
              'Research payment': r.research,
              'Eligible credit up to': r.eligible,
              'Gross development': r.gross,
              'Credit applied': -r.applied,
              'Implementation balance': r.balance,
              'Combined one-time OAH': r.initial,
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{cost(v)}</dd>
              </div>
            ))}
          </dl>
          <h3>Payment schedule</h3>
          <p>{term(p, 'milestoneDue')}</p>
          <table className="priceTable">
            <thead>
              <tr>
                <th>Milestone</th>
                <th>Gross</th>
                <th>Credit</th>
                <th>Due</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {r.schedule.map((m) => (
                <tr key={m.name}>
                  <th scope="row">
                    {m.percent}% · {m.name}
                    <small>{m.trigger}</small>
                  </th>
                  <td data-label="Gross">{cost(m.gross)}</td>
                  <td data-label="Credit">{cost(m.credit)}</td>
                  <td data-label="Due">
                    <b>{cost(m.due)}</b>
                  </td>
                  <td data-label="Balance">{cost(m.remaining)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}

function Summary({
  r,
  error,
  pending,
  reset,
}: {
  r?: Estimate
  error: string
  pending: boolean
  reset: () => void
}) {
  const [open, toggle] = useState(false),
    [status, message] = useState('')
  const selected = r?.options[r.selection.plan]
  async function download() {
    if (!r) return
    message('Preparing PDF…')
    try {
      const res = await fetch('/api/public/pricing/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(r.selection),
      })
      if (!res.ok) throw Error()
      const url = URL.createObjectURL(await res.blob())
      const el = document.createElement('a')
      el.href = url
      el.download = r.reference + '.pdf'
      el.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      message('')
    } catch {
      message('Estimate unavailable. Refresh the page and retry.')
    }
  }
  return (
    <aside className={'priceSummary' + (open ? ' expanded' : '')} aria-label="Pricing summary">
      <button className="summaryToggle" aria-expanded={open} onClick={() => toggle(!open)}>
        Estimate ·{' '}
        {error
          ? 'Check inputs'
          : pending
            ? 'Updating…'
            : selected?.oneTime == null
              ? 'Needs assessment'
              : cost(selected.oneTime) + ' one-time'}{' '}
        <ChevronDown size={18} />
      </button>
      <div
        className="summaryBody"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) toggle(false)
        }}
      >
        <div className="flex items-center justify-between">
          <span className="eyebrow">Your estimate</span>
          <button
            className="reset"
            onClick={() => {
              reset()
              toggle(false)
            }}
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
        {error ? (
          <p>{error}</p>
        ) : pending || !r || !selected ? (
          <p aria-live="polite">Updating prices…</p>
        ) : (
          <>
            <h3>
              {r.classification} · {r.complexity}
            </h3>
            <p>{r.solution}</p>
            <dl className="ledger">
              {Object.entries({
                'Research from': cost(r.research),
                Development: range(r),
                'Credit applied': cost(-r.applied),
                ...(r.discount ? { Discount: cost(-r.discount) } : {}),
                ...(r.gross !== null && r.gross !== r.low
                  ? { 'Selected development': cost(r.gross) }
                  : {}),
                'One-time subtotal': cost(selected.oneTime),
                [selected.name]: cost(selected.oah) + '/mo',
                ...(selected.total !== selected.oah
                  ? { 'With external costs': cost(selected.total) + '/mo' }
                  : {}),
                'First year': cost(selected.comparison[0]?.cost),
                'Five years': cost(selected.comparison[4]?.cost),
              }).map(([k, v]) => (
                <div key={k} className={k === 'One-time subtotal' ? 'oneTimeTotal' : undefined}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <small>
              USD · Known subtotals, excluding taxes and unresolved costs.{' '}
              {r.preview ? 'Preview' : 'Policy'} v{r.version}.
            </small>
            <div className="summaryLinks">
              <a href="#business">Edit selections</a>
              <a href="#ownership-options">Compare options</a>
              <a
                href="#breakdown"
                onClick={() => document.getElementById('breakdown')?.setAttribute('open', '')}
              >
                Detailed breakdown
              </a>
            </div>
            {r.proposal ? (
              <>
                <a href="#proposal" className="btn">
                  Review my proposal <ArrowRight size={16} />
                </a>
                <a className="consult" href="#staffing">
                  Staffing and comparisons
                </a>
              </>
            ) : (
              <>
                <button className="btn" onClick={download}>
                  <Download size={16} /> Download estimate
                </button>
                <Link
                  to="/start"
                  state={{ pricing: r.selection, reference: r.reference }}
                  className="consult"
                >
                  Request a free consultation <ArrowRight size={16} />
                </Link>
                {status && <small role="status">{status}</small>}
              </>
            )}
          </>
        )}
      </div>
    </aside>
  )
}

export default function PricingPage() {
  const [p, setPolicy] = useState<Catalog>(),
    [a, set] = useState<Selection>(initialSelection),
    [r, result] = useState<Estimate>(),
    [error, msg] = useState(''),
    [pending, wait] = useState(true),
    [loadError, report] = useState('')
  useEffect(() => {
    api('public/pricing')
      .then((v) => {
        setPolicy(v)
        if (v.release) set({ ...initialSelection, plan: 0, design: blankDesign })
      })
      .catch((e) => report(e.message))
  }, [])
  const [resetKey, restart] = useState(0)
  const change: Change = (patch) => {
    wait(true)
    msg('')
    set((old) => ({
      ...old,
      ...('tier' in patch || 'company' in patch || 'solution' in patch || 'answers' in patch
        ? { investment: undefined }
        : {}),
      ...patch,
    }))
  }
  useEffect(() => {
    if (!p) return
    if (p.release && (!a.design?.products.length || a.design.eligibility !== 'None of the above')) {
      result(undefined)
      wait(false)
      return
    }
    let live = true
    if (a.company && Object.keys(a.company).length < 2) {
      msg('Enter at least two company measures.')
      wait(false)
      return
    }
    const timer = setTimeout(() => {
      api('public/pricing/estimate', { ...a, version: p.version })
        .then((v) => {
          if (live) {
            result(v)
            msg('')
            wait(false)
          }
        })
        .catch((e) => {
          if (live) {
            msg(e.message)
            wait(false)
          }
        })
    }, 200)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [p, a])
  return (
    <div className="pricePage">
      <div className="pricingIntro">
        <div className="wrap">
          <div>
            <span className="eyebrow">Pricing · USD</span>
            <h1>
              Your Free
              <br />
              <em>Technology Proposal.</em>
            </h1>
          </div>
          <div>
            <p>
              Discover what your business needs, what it could cost, how quickly we could deliver
              it, and how our solution compares with hiring internally or outsourcing development.
            </p>
            <strong>Receive your personalized preliminary proposal in minutes.</strong>
          </div>
        </div>
      </div>
      <div className="wrap promises">
        {[
          'Free initial consultation',
          'Transparent development pricing',
          'No mandatory OAH per-user licensing fees',
          'Client ownership of custom deliverables',
        ].map((s) => (
          <span key={s}>
            <Check size={16} />
            {s}
          </span>
        ))}
      </div>
      <div className="wrap priceLayout">
        <div className="priceContent">
          {loadError ? (
            <p role="alert">
              {loadError} <button onClick={() => location.reload()}>Retry</button>
            </p>
          ) : !p ? (
            <p>Loading prices…</p>
          ) : (
            <>
              <div className="previewLabel">
                {p.preview && <strong>Local preview · Proposed prices awaiting approval. </strong>}
                Estimates are preliminary until we agree on scope.
              </div>
              <Personalize p={p} a={a} change={change} r={pending || error ? undefined : r} />
              {p.release && a.design && (
                <>
                  <Context a={a} change={change} />
                  <Questionnaire d={a.design} p={p.release} change={change} />
                </>
              )}
              {error && <p role="alert">{error}</p>}
              {r && !(a.company && Object.keys(a.company).length < 2) && (
                <div className={error || pending ? 'recalculating' : ''}>
                  {r.release ? (
                    <Release p={p} a={a} r={r} change={change} />
                  ) : (
                    <Scope r={r} p={p} a={a} change={change} />
                  )}
                  <Projection key={resetKey} r={r} p={p} a={a} change={change} />
                  {r.proposal && (
                    <>
                      <Staffing r={r} a={a} change={change} busy={!!error || pending} />
                      <Competition r={r} a={a} change={change} busy={!!error || pending} />
                      <Proposal r={r} a={a} change={change} busy={!!error || pending} />
                    </>
                  )}
                  <Faq r={r} p={p} />
                </div>
              )}
            </>
          )}
        </div>
        {p && (r || !p.release) ? (
          <Summary
            r={r}
            error={error}
            pending={pending}
            reset={() => {
              msg('')
              wait(true)
              set(
                p.release
                  ? { ...initialSelection, plan: 0, design: blankDesign }
                  : { ...initialSelection },
              )
              restart((key) => key + 1)
              window.scrollTo(0, 0)
            }}
          />
        ) : p?.release ? (
          <aside className="priceSummary summaryStart">
            <div className="summaryBody">
              <h3>Your estimate</h3>
              <p>
                Choose your business size and a product to see itemized prices. You can edit any
                answer.
              </p>
              <p>Development ceiling · {cost(p.release.ceilings[a.tier ?? -1])}</p>
              <small>No sign-in or email required.</small>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  )
}
