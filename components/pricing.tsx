'use client'
import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { data, useResource, type Row, type Action, Values } from './workspace'
import { usd } from '../../packages/shared/comparison'
import { sections, plans } from '../../packages/shared/proposal'
export const pricingTabs = ['Pricing Intelligence', 'Research', 'Proposals', 'Pricing policies']
function Editor({ o, org, act }: { o: Row; org: string; act: Action }) {
  const [input, set] = useState<Row>(o.blank),
    [result, show] = useState<Row>(),
    [error, msg] = useState(''),
    [source, load] = useState('')
  const discovery = useResource(org ? 'admin/discovery/' + org : '')
  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      api('admin/estimate', { input })
        .then((r) => {
          if (active) {
            show(r)
            msg('')
          }
        })
        .catch((e) => {
          if (active) {
            show(undefined)
            msg(e.message)
          }
        })
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [input])
  const change = (key: string, v: unknown) => set({ ...input, [key]: v })
  const numbers = (name: string, labels: string[], part?: number) => (
    <div className="fields">
      {labels.map((label, i) => {
        const arr = part == null ? input[name] : input[name][part]
        return (
          <label key={label}>
            {label}
            <input
              type="number"
              min={name === 'ratings' ? 1 : 0}
              max={name === 'ratings' ? 5 : undefined}
              step={name === 'ratings' ? 1 : '.01'}
              value={arr[i]}
              onChange={(e) => {
                const a = [...arr]
                a[i] = +e.target.value
                change(
                  name,
                  part == null
                    ? a
                    : input[name].map((v: unknown, j: number) => (part === j ? a : v)),
                )
              }}
            />
          </label>
        )
      })}
    </div>
  )
  return (
    <>
      <div className="split">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const values = data(e.currentTarget)
            void act(() =>
              api('admin/estimate', {
                ...values,
                version: o.active.version,
                org,
                input,
                save: true,
                approve: values.approve === 'on',
              }),
            )
          }}
        >
          <label>
            Scenario name
            <input name="name" required />
          </label>
          <label>
            Project scope
            <textarea
              name="scope"
              required
              key={source}
              defaultValue={
                o.scenarios.find((x: Row) => x._id === source)?.scope ||
                discovery.data?.answers?.outcome
              }
            />
          </label>
          {discovery.data && (
            <button
              type="button"
              className="link"
              onClick={() => change('company', discovery.data.classification.inputs)}
            >
              Import discovery answers
            </button>
          )}
          <div className="fields">
            {['employees', 'users', 'locations', 'revenue'].map((k) => (
              <label className="capitalize" key={k}>
                {k}
                <input
                  type="number"
                  min={k === 'revenue' ? 0 : 1}
                  value={input.company[k] ?? ''}
                  onChange={(e) =>
                    change('company', {
                      ...input.company,
                      [k]: e.target.value ? +e.target.value : undefined,
                    })
                  }
                />
              </label>
            ))}
          </div>
          <details open>
            <summary>Discipline hours</summary>
            {numbers('hours', o.disciplines)}
          </details>
          <details>
            <summary>Complexity · 1 basic to 5 critical</summary>
            <label>
              <input
                type="checkbox"
                checked={input.inHours}
                onChange={(e) => change('inHours', e.target.checked)}
              />
              Included in estimated hours
            </label>
            {numbers('ratings', o.complexity)}
          </details>
          <details>
            <summary>Expenses ($)</summary>
            {numbers('expenses', o.expenses)}
          </details>
          {plans.map((v, i) => (
            <details key={v}>
              <summary>{v} monthly costs ($)</summary>
              {numbers('recurring', o.monthly, i)}
            </details>
          ))}
          {['researchCost', 'researchAdjustment', 'credit', 'discount', 'overridePrice'].map(
            (k, i) => (
              <label key={k}>
                {
                  [
                    'Research delivery cost',
                    'Research scope adjustment',
                    'Research credit',
                    'Discount',
                    'Price override',
                  ][i]
                }{' '}
                ($)
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={input[k] ?? ''}
                  onChange={(e) =>
                    change(
                      k,
                      k === 'overridePrice' && !e.target.value ? undefined : +e.target.value,
                    )
                  }
                />
              </label>
            ),
          )}
          {input.credit > 0 && (
            <label>
              Paid research
              <select name="research" required>
                <option value="">Choose engagement</option>
                {o.research
                  .filter((x: Row) => x.org === org && x.paid)
                  .map((x: Row) => (
                    <option key={x._id} value={x._id}>
                      {x.name} · {usd(x.paid)}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <label>
            Classification override
            <select
              value={input.overrideTier ?? ''}
              onChange={(e) =>
                change('overrideTier', e.target.value === '' ? undefined : +e.target.value)
              }
            >
              <option value="">Automatic</option>
              {o.tiers.map((s: string, i: number) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Reason for exception
            <input value={input.reason || ''} onChange={(e) => change('reason', e.target.value)} />
          </label>
          {result?.requiresApproval && (
            <label className="text-red-600">
              <input key={JSON.stringify(input)} required type="checkbox" name="approve" />I approve
              this pricing exception
            </label>
          )}
          <button className="btn primary" disabled={!result || !org}>
            Save scenario
          </button>
        </form>
        <div>
          <div className="panel sticky top-5">
            <span className="eyebrow">Live estimate · v{o.active.version}</span>
            {result ? (
              <>
                <h3>
                  {o.tiers[result.tier]} · {usd(result.payable)}
                </h3>
                <p style={{ color: result.requiresApproval ? '#cf3b39' : '#0b9176' }}>
                  {result.margin == null
                    ? 'No revenue'
                    : (result.margin * 100).toFixed(2) + '% margin'}{' '}
                  · {result.requiresApproval ? 'Exception' : 'Within policy'}
                </p>
                <Values
                  data={{
                    Cost: usd(result.cost),
                    Minimum: usd(result.minimum),
                    Commercial: usd(result.commercial),
                    Recommended: usd(result.recommended),
                    Profit: usd(result.profit),
                    Research: usd(result.research),
                    'Client hosted': usd(result.recurring[0].monthly),
                    'Fully managed': usd(result.recurring[1].monthly),
                    Milestones: result.milestones.map(usd).join(' / '),
                  }}
                />
                <details>
                  <summary>Calculation details</summary>
                  <Values data={result} />
                </details>
              </>
            ) : (
              <p>{error || 'Enter at least two company measures.'}</p>
            )}
          </div>
        </div>
      </div>
      <h3>Compare saved scenarios</h3>
      {o.scenarios
        .filter((s: Row) => s.org === org)
        .map((s: Row) => (
          <div key={s._id} className="panel">
            <b>
              {s.name} · v{s.version}
            </b>
            <p>
              {usd(s.snapshot.payable)} payable · {usd(s.snapshot.profit)} gross profit
            </p>
            <button
              className="link"
              onClick={() => {
                load(s._id)
                set(s.snapshot.input)
                window.scrollTo(0, 0)
              }}
            >
              Simulate with current policy
            </button>
            <details>
              <summary>Historical calculation</summary>
              <Values data={s.snapshot} />
            </details>
          </div>
        ))}
    </>
  )
}
function Proposals({ o, org, act }: { o: Row; org: string; act: Action }) {
  const [editing, edit] = useState<Row>(),
    [history, view] = useState('')
  const versions = useResource(history ? 'admin/proposals/' + history + '/history' : '')
  return (
    <>
      <details className="panel" key={editing?._id || 'new'} open={!!editing}>
        <summary>{editing ? 'Revise ' + editing.number : 'Create proposal'}</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget,
              values = data(f)
            void act(async () => {
              await api('admin/proposals', {
                scenario: values.scenario,
                fields: sections.map((_, i) => values[i]),
                previous: editing?._id,
                revision: editing?.revision,
              })
              edit(undefined)
              f.reset()
            })
          }}
        >
          <label>
            Scenario
            <select required name="scenario" defaultValue={editing?.scenario}>
              <option value="">Choose a saved estimate</option>
              {o.scenarios
                .filter((s: Row) => s.org === org)
                .map((s: Row) => (
                  <option key={s._id} value={s._id}>
                    {s.name} · {usd(s.snapshot.payable)}
                  </option>
                ))}
            </select>
          </label>
          {sections.map((k, i) => (
            <label key={k}>
              {k}
              <textarea
                name={String(i)}
                maxLength={4000}
                required
                defaultValue={
                  editing?.content[k] ||
                  (k === 'Acceptance'
                    ? 'A response records your decision. Separate execution of the agreement may be required.'
                    : '')
                }
              />
            </label>
          ))}
          <button className="btn primary">Save draft</button>
        </form>
      </details>
      {o.proposals
        .filter((p: Row) => p.org === org)
        .map((p: Row) => {
          const path = 'admin/proposals/' + p._id
          const next = (
            { Draft: 'Internal review', 'Internal review': 'Approved', Approved: 'Sent' } as Row
          )[p.status]
          return (
            <div key={p._id} className="panel">
              <h3>
                {p.number} · v{p.revision}
              </h3>
              <p>
                {p.status} · {p.content.Payable} · expires {p.content.Expires}
              </p>
              <div className="flex gap-4 flex-wrap">
                <a className="link" href={'/api/' + path + '/pdf'} target="_blank" rel="noreferrer">
                  Review PDF
                </a>
                {!['Accepted', 'Superseded'].includes(p.status) && (
                  <button
                    onClick={() => {
                      edit(p)
                      window.scrollTo(0, 0)
                    }}
                  >
                    New revision
                  </button>
                )}
                <button onClick={() => view(history === p._id ? '' : p._id)}>
                  Version history
                </button>
                {['Sent', 'Viewed'].includes(p.status) && (
                  <button
                    onClick={() =>
                      act(() =>
                        api(path + '/status', { status: 'Superseded', revision: p.revision }),
                      )
                    }
                  >
                    Supersede
                  </button>
                )}
              </div>
              {next && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const values = data(e.currentTarget)
                    void act(async () => {
                      const r = await api(path + '/status', {
                        status: next,
                        revision: p.revision,
                        ...values,
                      })
                      if (r.delivery === 'Failed')
                        throw Error('Email failed. Supersede and revise before retrying.')
                    })
                  }}
                >
                  {next === 'Sent' && (
                    <label>
                      Recipient email
                      <input type="email" name="recipient" required />
                    </label>
                  )}
                  <button className="btn primary">
                    {next === 'Sent'
                      ? 'Send secure proposal link'
                      : next === 'Approved'
                        ? 'Approve proposal'
                        : 'Submit for review'}
                  </button>
                </form>
              )}
              {history === p._id &&
                versions.data?.map((v: Row) => (
                  <details key={v._id}>
                    <summary>
                      v{v.revision} · {v.snapshot.status}
                    </summary>
                    <Values data={v.snapshot.content} />
                  </details>
                ))}
            </div>
          )
        })}
    </>
  )
}
export function Pricing({
  tab,
  organizations,
  act,
}: {
  tab: string
  organizations: Row[]
  act: Action
}) {
  const [org, select] = useState(''),
    [draft, set] = useState('')
  const { data: o, error } = useResource('admin/pricing')
  if (!o) return <p>{error?.message || 'Loading estimates…'}</p>
  if (tab === 'Pricing policies')
    return (
      <>
        <p>
          Internal assumptions in USD. Arrays use the order shown below. Restore any version as a
          new draft and approve it with a new effective date.
        </p>
        <details>
          <summary>Policy key</summary>
          <Values
            data={{
              size: o.tiers,
              weights: ['revenue', 'employees', 'users', 'locations'],
              cost: o.disciplines,
              difficulty: o.complexity,
              plans,
            }}
          />
        </details>
        <textarea
          aria-label="Policy JSON"
          rows={20}
          className="font-mono"
          value={draft || JSON.stringify(o.active.policy, null, 2)}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="btn primary"
          onClick={() =>
            act(() =>
              api('admin/policy', { policy: JSON.parse(draft || JSON.stringify(o.active.policy)) }),
            )
          }
        >
          Save as draft
        </button>
        {o.versions.map((v: Row) => (
          <div className="panel" key={v._id}>
            v{v.version} · {v.state} {v.effective}
            <button
              className="link"
              onClick={() => {
                set(JSON.stringify(v.policy, null, 2))
                window.scrollTo(0, 0)
              }}
            >
              Load into editor
            </button>
            {v.state === 'Draft' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const { date } = data(e.currentTarget)
                  void act(() =>
                    api('admin/policy/' + v._id + '/publish', {
                      effective: date ? new Date(date).toISOString() : undefined,
                    }),
                  )
                }}
              >
                <label>
                  Effective date · blank for now
                  <input name="date" type="datetime-local" />
                </label>
                <button className="btn primary">Approve and publish</button>
              </form>
            )}
          </div>
        ))}
      </>
    )
  return (
    <>
      <label>
        Organization
        <select value={org} onChange={(e) => select(e.target.value)}>
          <option value="">Select organization</option>
          {organizations.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name} · {r._id.slice(-6)}
            </option>
          ))}
        </select>
      </label>
      {org && (
        <div key={org}>
          {tab === 'Pricing Intelligence' ? (
            <Editor o={o} org={org} act={act} />
          ) : tab === 'Proposals' ? (
            <Proposals o={o} org={org} act={act} />
          ) : (
            <>
              {[{}, ...o.research.filter((r: Row) => r.org === org)].map((r: Row) => (
                <form
                  className="panel"
                  key={r._id || 'new'}
                  onSubmit={(e) => {
                    e.preventDefault()
                    const f = e.currentTarget,
                      v = data(f)
                    void act(async () => {
                      await api(
                        'admin/research' + (r._id ? '/' + r._id : ''),
                        { ...v, org, paid: +v.paid, shared: !!v.shared },
                        r._id ? 'PATCH' : 'POST',
                      )
                      if (!r._id) f.reset()
                    })
                  }}
                >
                  {r._id ? (
                    <h3>
                      {r.name} · {usd(r.paid)}
                    </h3>
                  ) : (
                    <>
                      <label>
                        Engagement name
                        <input name="name" required />
                      </label>
                      <label>
                        Received ($)
                        <input name="paid" type="number" step=".01" min="0" required />
                      </label>
                      <label>
                        Payment or opening date
                        <input type="date" name="paidOn" required />
                      </label>
                    </>
                  )}
                  <label>
                    Progress
                    <textarea name="progress" required defaultValue={r.progress} />
                  </label>
                  <label>
                    <input type="checkbox" name="shared" defaultChecked={r.shared} />
                    Share progress in client portal
                  </label>
                  <button className="btn primary">{r._id ? 'Update' : 'Add research'}</button>
                </form>
              ))}
            </>
          )}
        </div>
      )}
    </>
  )
}
