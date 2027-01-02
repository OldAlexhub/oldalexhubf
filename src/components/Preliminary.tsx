import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, FileText, ArrowRight, Download, Mail } from 'lucide-react'
import { api } from '../lib/api'
import { cost, type Estimate, type Selection, type Brief } from '../lib/estimate'
import './preliminary.css'

type Panel = { a: Selection; r: Estimate; change: (x: Partial<Selection>) => void; busy: boolean }
export function Context({ a, change }: { a: Selection; change: Panel['change'] }) {
  const b = a.brief ?? {}
  return (
    <details className="proposalBox">
      <summary>Your workflow and goals (optional)</summary>
      <p>Use your own words. Leave out sensitive or confidential information.</p>
      {Object.entries({
        problem: 'What’s slowing you down?',
        objective: 'What would a better outcome look like?',
        existing: 'Which software or systems do you use today?',
        industry: 'Industry',
      }).map(([k, v]) => (
        <label key={k}>
          {v}
          <textarea
            rows={k === 'industry' ? 1 : 2}
            maxLength={
              (
                { problem: 1200, objective: 600, existing: 500, industry: 120 } as Record<
                  string,
                  number
                >
              )[k]
            }
            value={b[k] ?? ''}
            onChange={(e) => change({ brief: { ...b, [k]: e.target.value } })}
          />
        </label>
      ))}
    </details>
  )
}
function number(
  label: string,
  value: number | undefined,
  update: (n?: number) => void,
  hint = 'Unknown',
) {
  return (
    <label key={label}>
      {label}
      <input
        type="number"
        min="0"
        step=".01"
        placeholder={hint}
        value={value ?? ''}
        onChange={(e) => update(e.target.value ? Number(e.target.value) : undefined)}
      />
    </label>
  )
}
function confirmField(text: string, value: boolean, update: (v: boolean) => void) {
  return (
    <label className="agreement">
      <input type="checkbox" checked={!!value} onChange={(e) => update(e.target.checked)} />
      {text}
    </label>
  )
}
function roster(v: Brief) {
  return v.staff.breakdown as Brief[]
}
export function Staffing({ r, a, change }: Panel) {
  const z = r.proposal!,
    s = z.staff,
    c = z.comparison,
    b = a.brief ?? {}
  const edit = (patch: Brief) => change({ brief: { ...b, ...patch } })
  const list = roster(z)
  const high = Math.max(...list.map((v) => v.initial), 1)
  return (
    <section id="staffing" className="assessment">
      <span className="eyebrow">
        <Users size={17} /> Workload planning
      </span>
      <h2>What Would It Take to Build and Manage Your Solution?</h2>
      {!s.active ? (
        <p>We need to confirm the initial scope before estimating staffing.</p>
      ) : (
        <>
          <p>
            Based on the functionality you selected, your solution requires a combination of the
            following professional capabilities. One person can cover several roles.
          </p>
          <div className="measureStrip">
            {[
              [list.length, 'Capabilities'],
              [s.hours + ' h', 'Build'],
              [s.monthly + ' h', 'Monthly'],
              [s.fte, 'Monthly FTE'],
            ].map(([value, label]) => (
              <div key={label}>
                <b>{value}</b>
                {label}
              </div>
            ))}
          </div>
          <p>
            Estimated US employment cost <strong>{cost(s.initialCost)} to build</strong> and{' '}
            <strong>{cost(s.monthlyCost)} monthly</strong> before other expenses.
          </p>
          {list.map((v) => (
            <details key={v.id} className="capability">
              <summary>
                <span>
                  {v.name}
                  <span className="effortBar">
                    <i style={{ width: (100 * v.initial) / high + '%' }} />
                  </span>
                </span>
                <span>
                  <span className="whitespace-nowrap">{v.initial} h build</span>{' '}
                  <span className="whitespace-nowrap">{v.monthly} h/mo</span>
                </span>
              </summary>
              <p>
                {v.reason}. {v.tasks.join(', ')}.
              </p>
              <p>
                US compensation · {cost(v.initialCost)} initially and {cost(v.monthlyCost)} monthly.
                OAH coverage · {v.coverage}.
              </p>
              <small>
                {v.custom ? 'Your wage' : v.wage.proxy ? 'Occupational proxy' : 'Benchmark'} ·{' '}
                {v.wage.name} ({v.wage.soc}) · {cost(v.rate)}/hour.{' '}
                <a className="link" href={v.wage.url} target="_blank" rel="noreferrer">
                  {v.wage.period}
                </a>
              </small>
            </details>
          ))}
          <details>
            <summary>How We Calculated This</summary>
            <p>{s.method}</p>
            <p>
              {s.low} to {s.high} build hours, with {s.hours} expected ({s.personMonths}{' '}
              person-months). Available planning capacity · {s.capacity} hours. {s.team}
            </p>
            <p>
              Direct wages · {cost(s.wages)} to build and {cost(s.operating)} monthly.{' '}
              <a className="link" target="_blank" rel="noreferrer" href={s.benefitSource.url}>
                Employer cost reference · {s.benefitSource.period}
              </a>
              .
            </p>
            {s.featureEfforts.map((x: Brief) => (
              <p key={x.name}>
                <b>{x.name}</b> · {x.expected} build hours plus {x.testing} testing hours.{' '}
                {x.maintenance} maintenance and {x.support} support hours monthly.{' '}
                {x.infrastructure}. {x.confidence} confidence. {x.source}.
              </p>
            ))}
          </details>
          <details>
            <summary>Adjust internal hiring assumptions</summary>
            <p>
              Enter hourly wages before benefits. Add only costs outside the role estimates. Blank
              optional expenses are excluded.
            </p>
            <div className="priceFields">
              {number(
                'Benefits share of compensation (%)',
                b.benefits,
                (n) => edit({ benefits: n }),
                String(s.benefits),
              )}
              {list.map((v) =>
                number(
                  v.name + ' ($/h)',
                  b.wages?.[v.id],
                  (n) => edit({ wages: { ...b.wages, [v.id]: n } }),
                  String(v.wage.hourly),
                ),
              )}
              {Object.entries({
                recruiting: 'Recruiting',
                onboarding: 'Training and onboarding',
                equipment: 'Equipment',
                tools: 'Tools / month',
                hosting: 'Hosting / month',
                infrastructure: 'Infrastructure / month',
                management: 'Other management / month',
                other: 'Other / month',
              }).map(([k, label]) =>
                number(
                  label + ' ($)',
                  b.human?.[k],
                  (n) => edit({ human: { ...b.human, [k]: n } }),
                  'Excluded',
                ),
              )}
            </div>
            {c.dedicated ? (
              <>
                {confirmField(
                  'Compare a dedicated employee plus uncovered fractional work',
                  b.dedicated,
                  (v) => edit({ dedicated: v }),
                )}
                <p>
                  {c.dedicated.method} {cost(c.dedicated.monthly)} monthly versus{' '}
                  {cost(c.fractional.monthly)} for shared staff.
                </p>
              </>
            ) : (
              <p>
                Workload is below a full productive month. No dedicated ongoing hire is assumed.
              </p>
            )}
          </details>
          {confirmField(
            'Internal hiring covers this scope. I’ve included applicable additional expenses.',
            b.employeeConfirmed,
            (v) => edit({ employeeConfirmed: v }),
          )}
        </>
      )}
    </section>
  )
}
function Vendor({
  a,
  r,
  change,
  offshore,
}: {
  a: Selection
  r: Estimate
  change: Panel['change']
  offshore: boolean
}) {
  const b = a.brief ?? {},
    key = offshore ? 'vendor' : 'domestic',
    v = b[key] ?? {},
    z = r.proposal!,
    c = z.comparison
  const row = c.rows[offshore ? 3 : 2],
    m = row.source,
    mode = v.mode ?? 'Agency'
  const set = (patch: Brief) => change({ brief: { ...b, [key]: { ...v, ...patch } } })
  return (
    <div className="vendor">
      <div className="priceFields">
        {offshore && (
          <label>
            Provider location
            <select
              value={v.market ?? c.markets[1].name}
              onChange={(e) =>
                set({
                  market: e.target.value,
                  initial: undefined,
                  monthly: undefined,
                  extras: undefined,
                  coordination: undefined,
                  mode: e.target.value === 'Custom vendor quote' ? 'Quote' : mode,
                  complete: false,
                  rate: undefined,
                  rates: undefined,
                })
              }
            >
              {[
                ...new Set<string>([
                  ...c.markets.slice(1).map((x: Brief) => x.name),
                  'Nigeria',
                  'Other international markets',
                  'Custom vendor quote',
                ]),
              ].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Engagement
          <select
            value={mode}
            onChange={(e) =>
              set({
                mode: e.target.value,
                complete: false,
                rate: undefined,
                rates: undefined,
                extras: undefined,
              })
            }
          >
            <option value="Agency">All-inclusive agency</option>
            <option value="Freelance">Individual freelancers</option>
            <option>Internal management</option>
            <option value="Quote">Existing vendor quotation</option>
          </select>
        </label>
        {mode === 'Quote' ? (
          <>
            {number('Quoted implementation ($)', v.initial, (n) => set({ initial: n }))}
            {number('Quoted monthly total ($)', v.monthly, (n) => set({ monthly: n }))}
          </>
        ) : (
          number(
            'Blended hourly rate ($)',
            v.rate,
            (n) => set({ rate: n }),
            m ? String(m.typical) : 'Enter a vendor rate',
          )
        )}
      </div>
      {m ? (
        <p>
          <b>
            {cost(m.min)} to {cost(m.max)} per hour
          </b>{' '}
          · {m.name}. {m.method} {m.assumption}{' '}
          <a href={m.url} className="link" target="_blank" rel="noreferrer">
            Source · {m.period}
          </a>
        </p>
      ) : (
        <p>
          {mode === 'Quote'
            ? 'Your quote replaces hourly pricing.'
            : v.rate != null
              ? 'Using your hourly rate.'
              : 'No verified benchmark for this choice. Enter rates or a quote.'}
        </p>
      )}
      <details>
        <summary>Adjust responsibilities and uncovered expenses</summary>
        <p>
          Only enter charges outside the selected rate or quotation. Project management, testing and
          integration labor are already in the workload. Other extras are excluded until entered.
        </p>
        <div className="priceFields">
          {mode !== 'Quote' &&
            roster(z)
              .filter((x) => mode !== 'Internal management' || x.id !== 1)
              .map((x) =>
                number(
                  x.name + ' ($/h)',
                  v.rates?.[x.id],
                  (n) => set({ rates: { ...v.rates, [x.id]: n } }),
                  'Use blended rate',
                ),
              )}
          {number(
            'Customer coordination (h/month)',
            v.coordination,
            (n) => set({ coordination: n }),
            String(row.coordination),
          )}
          {Object.entries({
            architecture: 'Architecture',
            leadership: 'Technical leadership',
            integration: 'Integration work',
            revisions: 'Revisions',
            documentation: 'Documentation',
            handover: 'Handover',
            initialOther: 'Other one-time',
            hosting: 'Hosting / month',
            infrastructure: 'Infrastructure and database / month',
            engineering: 'Extra engineering / month',
            support: 'Extra support / month',
            ongoingOther: 'Other services / month',
          }).map(([k, label]) =>
            number(
              label + ' ($)',
              v.extras?.[k],
              (n) => set({ extras: { ...v.extras, [k]: n } }),
              'Excluded',
            ),
          )}
        </div>
      </details>
      <p>
        <strong>{cost(row.initial)} initially</strong> · {cost(row.monthly)} monthly ·{' '}
        {cost(row.annual)} annually.
      </p>
      {confirmField(
        'This provider covers equivalent development, infrastructure, handover and support. I included any extra costs.',
        v.complete,
        (complete) => set({ complete }),
      )}
    </div>
  )
}
export function Competition(props: Panel) {
  const { a, r, change } = props,
    z = r.proposal!,
    c = z.comparison,
    b = a.brief ?? {}
  const edit = (patch: Brief) => change({ brief: { ...b, ...patch } })
  return (
    <section className="assessment" id="alternatives">
      <span className="eyebrow">Delivery options</span>
      <h2>What About Offshore Development?</h2>
      <p>
        Offshore engineering can provide competitive development rates. The total investment also
        depends on project management, technical coverage, quality assurance, infrastructure and
        long-term support.
      </p>
      <Vendor {...props} offshore />
      <h3>US agencies and contractors</h3>
      <Vendor {...props} offshore={false} />
      {number(
        'Your coordination rate for either provider ($/h)',
        b.management,
        (n) => edit({ management: n }),
        String(c.management),
      )}
      <h3>Compare your five options</h3>
      <p>
        Employee costs reflect wages and benefits. Agency rates are commercial charges. Totals with
        missing details are partial. Expand a row for assumptions and the full timeline.
      </p>
      {confirmField(
        'My current software covers the same work and includes all subscription costs.',
        b.subscriptionConfirmed,
        (v) => edit({ subscriptionConfirmed: v }),
      )}
      {confirmField(
        'I reviewed the OAH scope, included hours and outside expenses. All applicable costs are entered above.',
        b.scopeConfirmed,
        (v) => edit({ scopeConfirmed: v }),
      )}
      <div className="priceSwitch">
        {c.horizons.map((n: number) => (
          <button key={n} aria-pressed={n === a.years} onClick={() => change({ years: n })}>
            {n} {n === 1 ? 'year' : 'years'}
          </button>
        ))}
      </div>
      {c.rows.map((v: Brief) => (
        <details key={v.label} className={c.lowest.includes(v.label) ? 'winner' : ''}>
          <summary>
            <span>
              {v.label}
              <small>
                {c.lowest.includes(v.label)
                  ? 'Lowest comparable total'
                  : v.valid
                    ? 'Comparable'
                    : 'Incomplete'}
              </small>
            </span>
            <b>{cost(v.totals[c.years - 1])}</b>
          </summary>
          <p>
            {v.method} {v.staffing}.{' '}
            {v.coordination != null
              ? 'Customer coordination · ' + v.coordination + ' h/month.'
              : ''}
          </p>
          <p>
            {cost(v.initial)} initially · {cost(v.monthly)} monthly · {cost(v.annual)} annually
          </p>
          <dl className="ledger">
            {c.horizons.map((n: number) => (
              <div key={n}>
                <dt>Year {n}</dt>
                <dd>{cost(v.totals[n - 1])}</dd>
              </div>
            ))}
          </dl>
          {!!v.issues.length && <p>Outstanding · {v.issues.join(', ')}</p>}
          {v.saving != null && (
            <p>
              OAH savings {cost(v.saving)} {v.percent != null ? '(' + v.percent + '%)' : ''} · ROI{' '}
              {v.roi == null ? 'Unavailable' : v.roi + '%'} · Break-even{' '}
              {v.breakEven ? 'month ' + v.breakEven : 'not reached'}
            </p>
          )}
        </details>
      ))}
      <p>
        {!c.lowest.length ? 'Complete two equivalent options to identify the lowest cost. ' : ''}
        Negative savings mean the alternative costs less. Savings require complete costs on both
        sides.
      </p>
      <h2>Why Partner With Old Alex Hub?</h2>
      <p>{z.rationale}</p>
      <p>
        Bring business process analysis, software engineering, data science, optimization and
        business intelligence together. Agree on one operational outcome to measure at release.
      </p>
      <details>
        <summary>Compare responsibilities and commitments</summary>
        <div className="matrixScroll" tabIndex={0}>
          <table className="commitmentMatrix">
            <thead>
              <tr>
                {['Responsibility', 'Internal hiring', 'Offshore', 'US agency', 'Old Alex Hub'].map(
                  (v) => (
                    <th key={v}>{v}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {z.matrix.map(([k, ...values]: string[]) => (
                <tr key={k}>
                  <th>{k}</th>
                  {values.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
export function Proposal({ r, a, change, busy }: Panel) {
  const z = r.proposal!,
    b = a.brief ?? {},
    o = r.options[a.plan]
  const [url, preview] = useState(''),
    [status, msg] = useState(''),
    [working, set] = useState(false),
    [consent, agree] = useState(false)
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  const state = { pricing: r.selection, proposalReference: z.reference, reference: z.reference }
  async function pdf(open: boolean) {
    set(true)
    msg('')
    try {
      const res = await fetch('/api/public/pricing/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Proposal-Reference': z.reference },
        body: JSON.stringify(r.selection),
      })
      if (!res.ok) throw Error('Please refresh your pricing and try again.')
      const link = URL.createObjectURL(await res.blob())
      if (open) preview(link)
      else {
        const el = document.createElement('a')
        el.href = link
        el.download = z.reference + '.pdf'
        el.click()
        setTimeout(() => URL.revokeObjectURL(link), 60000)
      }
    } catch (e) {
      msg((e as Error).message)
    } finally {
      set(false)
    }
  }
  if (r.preview)
    return (
      <section className="assessment" id="proposal">
        <h2>Proposal preview</h2>
        <p>
          Pricing is awaiting approval. Customer PDFs, sharing and email delivery will be available
          after publication.
        </p>
        <Link className="btn primary" to="/start">
          Schedule a Free Consultation
        </Link>
      </section>
    )
  const presentation = z.presentation
  return (
    <section className="assessment" id="proposal">
      <span className="eyebrow">Preliminary · {z.reference}</span>
      <h2>Your Preliminary Technology Proposal Is Ready.</h2>
      <article className="proposalSheet">
        <FileText />
        <small>OLD ALEX HUB · YOUR PROPOSED SOLUTION</small>
        <h3>{b.project || presentation.project}</h3>
        <p>
          {b.company && <strong>{b.company} · </strong>}
          {presentation.summary}
        </p>
        <dl className="ledger">
          {Object.entries({
            'Development after discount': cost(z.price),
            'OAH monthly': cost(o.oah),
            'OAH annually': cost(o.oahAnnual),
            Recommended: r.release!.undecided
              ? 'Confirm operating responsibilities'
              : r.options[r.release!.recommendation].name,
            'Initial release': z.staff.feasible
              ? '30 days, subject to approval'
              : 'Needs assessment',
            'First-year OAH investment': cost(o.comparison[0]?.oah),
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>{presentation.pricing}</p>
      </article>
      <details>
        <summary>Review your proposed solution</summary>
        {presentation.deliverables.map(([, title, description]: string[]) => (
          <p key={title}>
            <strong>{title}</strong> · {description}
          </p>
        ))}
        {presentation.confirm && <p>{presentation.confirm}</p>}
      </details>
      <details>
        <summary>Personalize or email my proposal</summary>
        <p>
          Optional. Download without identifying yourself. Personalization is used to prepare the
          document. Email delivery records a send attempt, without adding a sales lead.
        </p>
        <div className="priceFields">
          {Object.entries({
            name: 'Full name',
            company: 'Company name',
            project: 'Project name',
            email: 'Business email',
            phone: 'Phone number',
          }).map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                type={k === 'email' ? 'email' : 'text'}
                maxLength={k === 'phone' ? 45 : k === 'name' ? 100 : k === 'email' ? 254 : 160}
                value={b[k] ?? ''}
                onChange={(e) => {
                  msg('')
                  if (k === 'email') agree(false)
                  change({ brief: { ...b, [k]: e.target.value } })
                }}
              />
            </label>
          ))}
        </div>
        {confirmField('Send a PDF to my business email.', consent, agree)}
        <button
          type="button"
          disabled={!consent || !b.email || busy || working}
          className="btn"
          onClick={async () => {
            set(true)
            try {
              const response = await api('public/pricing/email', {
                ...state,
                deliveryConsent: true,
              })
              msg(
                response.status === 'Local'
                  ? 'Saved in local mail preview. No email sent.'
                  : 'Email accepted for delivery.',
              )
            } catch (e) {
              msg((e as Error).message)
            } finally {
              set(false)
            }
          }}
        >
          <Mail size={16} /> Email my proposal
        </button>
      </details>
      <div className="proposalActions">
        <button className="link" disabled={busy || working} onClick={() => pdf(true)}>
          Preview full proposal
        </button>
        <button className="link" disabled={busy || working} onClick={() => pdf(false)}>
          <Download size={16} /> Download PDF
        </button>
        {!busy && (
          <Link className="link" to="/start" state={{ ...state, shareOnly: true }}>
            Share with Old Alex Hub
          </Link>
        )}
      </div>
      {url && (
        <dialog
          className="proposalPreview"
          ref={(node) => {
            if (node && !node.open) node.showModal()
          }}
          onClose={() => preview('')}
        >
          <button className="link" onClick={() => preview('')}>
            Close preview
          </button>
          <a className="link" href={url} target="_blank" rel="noreferrer">
            Open PDF in a new tab
          </a>
          <iframe title="Full preliminary proposal" src={url} />
        </dialog>
      )}
      <p role="status">{status}</p>

      {!busy && (
        <Link className="btn primary" to="/start" state={state}>
          Discuss My Proposal <ArrowRight size={17} />
        </Link>
      )}
      <p className="termsCopy">{presentation.closing}</p>
    </section>
  )
}
