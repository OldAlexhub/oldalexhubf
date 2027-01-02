import { useState } from 'react'
import { api } from '../lib/api'
import { useOffice } from './office'
import { Values, useResource, type Action, type Row } from './workspace'
import { usd } from '../shared/comparison'
const title = (v: string) =>
  v.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
const labels: Record<string, string> = {
  productive: 'Productive hours per person per month',
  team: 'Available full-time equivalents',
  variance: 'Target deviation (%)',
  targetApproved: 'Approve variance objective',
  reviewed: 'Staffing assumptions reviewed',
  oversight: 'Project management (%)',
  releaseTesting: 'Monthly testing (%)',
  coordination: 'Vendor coordination hours per month',
  managementRate: 'Customer management ($/hour)',
  staleDays: 'Review interval (days)',
  min: 'Minimum ($/h)',
  max: 'Maximum ($/h)',
  typical: 'Planning point ($/h)',
  url: 'Source URL',
  period: 'Reference period',
}
function Checks({
  names,
  selected,
  update,
}: {
  names: string[]
  selected: number[]
  update: (v: number[]) => void
}) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {names.map((name, i) => (
        <label className="block" key={name}>
          <input
            type="checkbox"
            checked={selected.includes(i)}
            onChange={(e) =>
              update(e.target.checked ? [...selected, i] : selected.filter((x) => x !== i))
            }
          />{' '}
          {name}
        </label>
      ))}
    </div>
  )
}
function Editor({ config, act }: { config: Row; act: Action }) {
  const [model, set] = useState<Row>(() => structuredClone(config.model))
  function fields(row: Row, update: (value: Row) => void) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries(row).map(([key, value]) => {
          if (Array.isArray(value) || key === 'currency') return null
          const change = (v: unknown) => update({ ...row, [key]: v })
          const options =
            key === 'confidence'
              ? ['Low', 'Medium', 'High']
              : key === 'kind'
                ? ['Agency', 'Freelance']
                : null
          const text = ['intro', 'next', 'disclaimer', 'assumption', 'method', 'source'].includes(
            key,
          )
          const number = typeof value === 'number'
          return (
            <label key={key} className={text ? 'md:col-span-2' : ''}>
              {typeof value === 'boolean' ? (
                <input type="checkbox" checked={value} onChange={(e) => change(e.target.checked)} />
              ) : null}{' '}
              {key === 'reviewed' && typeof value === 'string'
                ? 'Last reviewed'
                : (labels[key] ?? title(key))}
              {options ? (
                <select value={value} onChange={(e) => change(e.target.value)}>
                  {options.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ) : text ? (
                <textarea
                  rows={key === 'disclaimer' ? 9 : 3}
                  value={value}
                  onChange={(e) => change(e.target.value)}
                />
              ) : typeof value !== 'boolean' ? (
                <input
                  required
                  type={
                    number ? 'number' : key === 'url' ? 'url' : key === 'reviewed' ? 'date' : 'text'
                  }
                  step={number ? '.01' : undefined}
                  value={number && Number.isNaN(value) ? '' : value}
                  onChange={(e) => change(number ? e.target.valueAsNumber : e.target.value)}
                />
              ) : null}
            </label>
          )
        })}
      </div>
    )
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void act(
          () => api('admin/planning', { version: config.version, model, approve: true }),
          'Proposal assumptions saved.',
        )
      }}
    >
      <p>
        Revision {config.revision} · {config.version}. These assumptions apply to new proposals.
        Existing records keep the original model and PDF.
      </p>
      <details>
        <summary>Capacity, comparisons and proposal language</summary>
        {fields(model, set)}
      </details>
      {['features', 'additional', 'markets'].map((key, j) => (
        <details key={key}>
          <summary>
            {
              [
                'Development and monthly effort by feature',
                'Additional US wage benchmarks',
                'Agency and freelance rates',
              ][j]
            }
          </summary>
          <p>
            {
              [
                'Hours per feature unit. Split among the selected capabilities. Deployment is shared within a release.',
                'The five primary occupations and benefits are in commercial settings below.',
                'The first market is domestic. The second is the default international comparison. Rates are in USD per hour.',
              ][j]
            }
          </p>
          {model[key].map((row: Row, i: number) => {
            const update = (v: Row) =>
              set({ ...model, [key]: model[key].map((r: Row, n: number) => (n === i ? v : r)) })
            return (
              <details key={i} className="panel">
                <summary>{row.name ?? config.names[i]}</summary>
                {fields(row, update)}
                {row.roles && (
                  <Checks
                    names={config.roles}
                    selected={row.roles}
                    update={(roles) => update({ ...row, roles })}
                  />
                )}
                {j === 2 && i > 1 && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      set({
                        ...model,
                        markets: model.markets.filter((_: Row, n: number) => n !== i),
                      })
                    }
                  >
                    Remove market
                  </button>
                )}
              </details>
            )
          })}
          {j === 2 && (
            <button
              type="button"
              className="btn"
              onClick={() =>
                set({
                  ...model,
                  markets: [
                    ...model.markets,
                    {
                      name: '',
                      capability: '',
                      kind: 'Agency',
                      currency: 'USD',
                      min: 0,
                      max: 0,
                      typical: 0,
                      period: '',
                      url: '',
                      reviewed: '',
                      method: '',
                      assumption: '',
                    },
                  ],
                })
              }
            >
              Add market
            </button>
          )}
        </details>
      ))}
      <label className="block">
        <input required type="checkbox" /> I approve these settings for future proposals.
      </label>
      <button className="btn primary">Save new version</button>
    </form>
  )
}
export function PlanningAdmin({ act }: { act: Action }) {
  const [open, set] = useState(false),
    [stats, show] = useState(false)
  const config = useResource(open ? 'admin/planning' : '').data,
    metrics = useResource(stats ? 'admin/performance' : '').data
  return (
    <div className="panel planning">
      <details onToggle={(e) => set(e.currentTarget.open)}>
        <summary>Preliminary proposals and staffing</summary>
        {config && <Editor key={config.version} config={config} act={act} />}
      </details>
      <details onToggle={(e) => show(e.currentTarget.open)}>
        <summary>Estimation accuracy and conversion</summary>
        <p>
          Development variance is measured after discounts and before research credits. Customer
          scope changes are tracked separately. Actuals reflect posted project records. Unrecorded
          values are unavailable.
        </p>
        {metrics &&
          Object.entries(metrics).map(([k, v]) =>
            typeof v === 'object' && v !== null ? (
              <details key={k}>
                <summary>{title(k)}</summary>
                <Values data={v} />
              </details>
            ) : (
              <p key={k}>
                {title(k)} · {v == null ? 'Pending' : String(v)}
              </p>
            ),
          )}
      </details>
    </div>
  )
}
export function PreliminaryReview({
  lead,
  act,
  pricing,
}: {
  lead: Row
  act: Action
  pricing?: Row
}) {
  const { org, go } = useOffice()
  const rows = useResource('admin/preliminary/' + org).data
  const config = useResource('admin/planning').data
  const row = rows?.find((x: Row) => x.lead === lead._id)
  const r = lead.inquiry.pricing,
    z = row?.assessment,
    a = r.selection
  const [design, set] = useState<Row>(a.design),
    [plan, select] = useState<number>(a.plan)
  const [result, show] = useState<Row>(),
    [approved, approve] = useState(false),
    [cause, choose] = useState('Unchanged'),
    [explanation, explain] = useState(''),
    [price, amount] = useState(''),
    [research, credit] = useState('')
  const update = (key: string, value: unknown) => set({ ...design, [key]: value })
  const post = (action: string, meeting?: string) =>
    act(
      () => api('admin/preliminary/' + row._id, { action, meeting, confirm: true }),
      'Proposal updated.',
    )
  const url = 'admin/estimate/inquiry/' + lead._id
  const payload = {
    review: row
      ? { cause, explanation, approved, design, plan, price: price ? Number(price) : undefined }
      : undefined,
    research: research || undefined,
  }
  const rec = result?.reconciliation
  if (!rows || !config) return <p>Loading proposal…</p>
  return (
    <div className="panel planning">
      <h4>
        {row?.reference ?? r.reference} · {r.classification}
      </h4>
      <p>
        {r.solution} · {r.options[a.plan].name} ·{' '}
        {r.gross == null
          ? 'Assessment required'
          : usd(r.gross) + ' before discount of ' + usd(r.discount)}
      </p>
      {row && (
        <>
          <p>
            {row.status} · {row.generated} · Pricing v{row.version} · Assumptions {z.modelVersion}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              className="btn"
              target="_blank"
              rel="noreferrer"
              href={'/api/admin/preliminary/' + row._id + '/preview'}
            >
              Preview proposal
            </a>
            <a className="btn" href={'/api/admin/preliminary/' + row._id + '/pdf'}>
              Download original PDF
            </a>
            <button
              disabled={r.preview}
              className="btn"
              onClick={() => {
                if (window.confirm('Send the previewed proposal to ' + lead.email + '?'))
                  void post('Send')
              }}
            >
              Send proposal
            </button>
          </div>
          {z.warnings.map((w: string) => (
            <p key={w}>{w}</p>
          ))}
          {Object.entries({
            'Original questionnaire': r.selection,
            'Technical assessment': {
              architecture: z.architecture,
              recommendations: z.recommendations,
              questions: z.questions,
              scope: r.release,
              trace: z.trace,
            },
            'Staffing assessment': z.staff,
            'Financial comparison': z.comparison,
            'Internal costs and revenue': row.financials,
            'Proposal history': row.history,
            'Communication history': row.communication,
          }).map(([key, v]) => (
            <details key={key}>
              <summary>{key}</summary>
              <Values data={v} />
            </details>
          ))}
          {!['Accepted', 'Declined', 'Expired', 'Superseded', 'Final Proposal Sent'].includes(
            row.status,
          ) && (
            <details>
              <summary>Schedule discovery or update status</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void post(
                    'Discovery Scheduled',
                    new Date(String(new FormData(e.currentTarget).get('meeting'))).toISOString(),
                  )
                }}
              >
                <label>
                  Meeting time (local)
                  <input name="meeting" required type="datetime-local" />
                </label>
                <button className="btn">Record discovery meeting</button>
              </form>
              {['Under Assessment', 'Expired', 'Superseded'].map((status) => (
                <button
                  key={status}
                  className="btn"
                  onClick={() => {
                    if (window.confirm('Mark as ' + status + '?')) void post(status)
                  }}
                >
                  {status}
                </button>
              ))}
            </details>
          )}
        </>
      )}
      <details>
        <summary>Review and prepare formal proposal</summary>
        <p>
          {r.preview ? 'Original pricing was a preview. Only an approved policy can be used. ' : ''}
          Confirm discovery findings before conversion. The original PDF stays on file.
        </p>
        <form
          onChange={() => {
            show(undefined)
            approve(false)
          }}
          onSubmit={(e) => {
            e.preventDefault()
            void act(
              async () => show(await api(url, { ...payload, simulate: true })),
              'Comparison ready.',
            )
          }}
        >
          {row && (
            <>
              {['products', 'functions', 'mobile', 'desktop', 'ai'].map((key, i) => (
                <details key={key}>
                  <summary>
                    {['Products', 'Functionality', 'Mobile', 'Desktop', 'AI and data'][i]}
                  </summary>
                  <Checks
                    names={config[key] ?? config.specials[i - 2]}
                    selected={design[key]}
                    update={(v) => update(key, v)}
                  />
                </details>
              ))}
              <details>
                <summary>Operational assumptions</summary>
                <div className="grid gap-3 md:grid-cols-2">
                  {['departments', 'workflows', 'systems', 'languages', 'volume'].map((k) => (
                    <label key={k}>
                      {title(k)}
                      <input
                        type="number"
                        min={0}
                        value={design[k] ?? ''}
                        onChange={(e) =>
                          update(k, e.target.value === '' ? undefined : e.target.valueAsNumber)
                        }
                      />
                    </label>
                  ))}
                  <label>
                    Frequency
                    <select
                      value={design.frequency ?? ''}
                      onChange={(e) => update('frequency', e.target.value || undefined)}
                    >
                      {['', 'Not sure', 'On demand', 'Daily', 'Hourly', 'Continuous'].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  {config.management.map((q: string, i: number) => (
                    <label key={q}>
                      {q}
                      <select
                        value={design.management[i]}
                        onChange={(e) =>
                          update(
                            'management',
                            design.management.map((n: number, j: number) =>
                              j === i ? Number(e.target.value) : n,
                            ),
                          )
                        }
                      >
                        {config.choices[i].map((v: string, j: number) => (
                          <option key={v} value={j}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </details>
              <label>
                Service agreement
                <select value={plan} onChange={(e) => select(Number(e.target.value))}>
                  {r.options.map((v: Row, i: number) => (
                    <option key={i} value={i}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <input
                  type="checkbox"
                  checked={design.contract}
                  onChange={(e) => update('contract', e.target.checked)}
                />{' '}
                Annual agreement
              </label>
              <label>
                Validated development price before discount ($)
                <input
                  type="number"
                  min=".01"
                  step=".01"
                  placeholder="Calculate from scope"
                  value={price}
                  onChange={(e) => amount(e.target.value)}
                />
              </label>
              <label>
                Cause of change
                <select value={cause} onChange={(e) => choose(e.target.value)}>
                  {[
                    'Unchanged',
                    'Customer scope change',
                    'Estimation error',
                    'Service change',
                    'Pricing policy change',
                    'Discovery clarification',
                  ].map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                Customer-facing explanation for each adjustment
                <textarea
                  value={explanation}
                  maxLength={1800}
                  onChange={(e) => explain(e.target.value)}
                />
              </label>
            </>
          )}
          <label>
            Verified research payment
            <select value={research} onChange={(e) => credit(e.target.value)}>
              <option value="">No credit</option>
              {pricing?.research
                .filter((v: Row) => v.org === org)
                .map((v: Row) => (
                  <option key={v._id} value={v._id}>
                    {v.name} · {usd(v.paid)}
                  </option>
                ))}
            </select>
          </label>
          <button className="btn">Compare with original</button>
        </form>
        {result && (
          <>
            {rec?.outside && (
              <p role="alert">
                <strong>Outside the {rec.limit}% target or missing a comparable price.</strong>
              </p>
            )}
            <Values
              data={Object.fromEntries(Object.entries(result).filter(([k]) => k !== 'reviewKey'))}
            />
            {rec?.required && (cause === 'Unchanged' || !explanation.trim()) ? (
              <p>Select a cause and explain all adjustments, then compare again.</p>
            ) : (
              <>
                <label className="block">
                  <input
                    type="checkbox"
                    checked={approved}
                    onChange={(e) => approve(e.target.checked)}
                  />{' '}
                  I verified eligibility, capacity, scope and agreement terms and approve the price
                  and all changes.
                </label>
                <button
                  className="btn primary"
                  disabled={!approved}
                  onClick={() =>
                    void act(async () => {
                      const saved = await api(url, {
                        ...payload,
                        reviewKey: result.reviewKey,
                        confirm: true,
                      })
                      go('Proposals', { org, related: saved.id })
                    }, 'Estimate prepared for formal review.')
                  }
                >
                  Prepare formal proposal
                </button>
              </>
            )}
          </>
        )}
      </details>
    </div>
  )
}
