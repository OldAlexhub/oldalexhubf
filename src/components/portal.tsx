import { Checkout } from './Checkout'
import { Thread } from './Thread'
import { usd } from '../shared/comparison'
import { useState } from 'react'
import { api } from '../lib/api'
import { useResource, Values, data, type Row, type Action } from './workspace'
import { Decision } from './decision'
export function Files({
  organizations,
  admin,
  act,
  lead,
  selectedOrg,
}: {
  organizations: Row[]
  admin: boolean
  act: Action
  lead?: Row
  selectedOrg?: string
}) {
  const [org, set] = useState(lead?.org || selectedOrg || '')
  const docs = useResource(org ? 'admin/files?org=' + org : '')
  return (
    <>
      <h3>{lead ? 'Lead attachments' : 'Client documents'}</h3>
      {!lead && !selectedOrg && (
        <label>
          Organization
          <select value={org} onChange={(e) => set(e.target.value)}>
            <option value="">Choose</option>
            {organizations.map((r) => (
              <option value={r._id} key={r._id}>
                {r.name} · {r._id.slice(-6)}
              </option>
            ))}
          </select>
        </label>
      )}
      {org && (
        <>
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget
              const { file, name, kind } = data(f)
              const q = new URLSearchParams({
                name,
                kind,
                org,
                ...(lead ? { lead: lead._id } : {}),
              })
              void act(async () => {
                await api('admin/files?' + q, file)
                f.reset()
              })
            }}
          >
            <label>
              Title
              <input required name="name" pattern="[a-zA-Z0-9 _\-]+" maxLength={100} />
            </label>
            <label>
              Category
              <select name="kind">
                {(lead ? ['CRM'] : ['Report', 'Ownership', 'Documentation', 'Deliverable']).map(
                  (k) => (
                    <option key={k}>{k}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              PDF · 5 MB maximum
              <input required type="file" name="file" accept="application/pdf" />
            </label>
            <button className="btn primary">Upload privately</button>
          </form>
          {docs.error && <p>{docs.error.message}</p>}
          {docs.data
            ?.filter((d: Row) => !lead || lead._id === d.lead)
            .map((d: Row) => (
              <div className="row flex-wrap" key={d._id}>
                <a className="link" href={'/api/files/' + d._id}>
                  {d.name}
                </a>
                {d.kind} · {d.shared ? 'Shared' : 'Private'}
                {admin && d.kind !== 'CRM' && (
                  <button
                    onClick={() => act(() => api('admin/files/' + d._id, { shared: !d.shared }))}
                  >
                    {d.shared ? 'Withdraw' : 'Approve for client'}
                  </button>
                )}
              </div>
            ))}
        </>
      )}
    </>
  )
}

export function Portal({ act, previewOrg }: { act: Action; previewOrg?: string }) {
  const {
    data: o,
    error,
    refetch,
  } = useResource(previewOrg ? 'admin/preview/' + previewOrg : 'portal')
  const invoice = new URLSearchParams(location.search).get('invoice')
  const [tab, set] = useState(invoice ? 'Invoices' : 'My Project')
  if (!o) return <p>{error?.message || 'Loading portal…'}</p>
  const g = o.groups,
    preview = !!previewOrg || o.preview
  const unread = g['Support Tickets'].filter((v: Row) => v.unreadClient).length
  return (
    <div className="office">
      <aside>
        {['My Project', 'Messages', 'Invoices', 'Documents'].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => set(t)}>
            {t}
            {t === 'Messages' && unread ? ' (' + unread + ')' : ''}
          </button>
        ))}
      </aside>
      <main className="min-w-0">
        <span className="eyebrow">
          {o.organization}
          {preview ? ' · Read-only preview' : ''}
        </span>
        <h2>{tab}</h2>
        {tab === 'My Project' && (
          <>
            {!g.Projects.length && <p>No shared project yet.</p>}
            {g.Projects.map((v: Row) => (
              <article key={v.id} className="panel">
                <h3>
                  {v.name} · {v.status}
                </h3>
                <progress max={100} value={v.progress || 0} /> {v.progress || 0}%
                <Values
                  data={{
                    ownership: v.ownership,
                    agreedStart: v.start,
                    expectedDelivery: v.finish,
                    refinementEnds: v.refinement,
                    warrantyThrough: v.warranty || 'Starts at acceptance',
                    nextMeeting: v.meeting ? new Date(v.meeting).toLocaleString() : 'To arrange',
                    ...(v.delay ? { dependencies: v.delay } : {}),
                  }}
                />
                {v.description && <p>{v.description}</p>}
                {g.Milestones.filter((m: Row) => m.project === v.id && m.status !== 'Complete')
                  .sort((a: Row, b: Row) => a.due.localeCompare(b.due))
                  .slice(0, 1)
                  .map((m: Row) => (
                    <p key={m.id}>
                      <b>Current milestone</b> · {m.name} · {m.due} · {usd(m.amount)}
                    </p>
                  ))}
                {v.steps?.length > 0 && (
                  <details>
                    <summary>Delivery schedule</summary>
                    {v.steps.map((x: Row) => (
                      <p key={x.name}>
                        {x.due} · {x.name}
                      </p>
                    ))}
                  </details>
                )}
                {v.updates?.length > 0 && (
                  <>
                    <h4>Recent updates</h4>
                    {[...v.updates].reverse().map((x: Row, i: number) => (
                      <p key={i}>
                        {x.date} · {x.text}
                      </p>
                    ))}
                  </>
                )}
              </article>
            ))}
            {o.proposals
              .filter((v: Row) => ['Sent', 'Viewed'].includes(v.status))
              .map((v: Row) => (
                <button className="row" key={v.id} onClick={() => set('Documents')}>
                  Review proposal {v.number}
                </button>
              ))}
            {g['Support Tickets']
              .filter((v: Row) => v.change?.state === 'Offered')
              .map((v: Row) => (
                <button className="row" key={v.id} onClick={() => set('Messages')}>
                  Review change · {v.name}
                </button>
              ))}
            {['Milestones', 'Maintenance Agreements', 'Hosting Accounts'].map((k) =>
              g[k].length ? (
                <section key={k}>
                  <h3>{k}</h3>
                  {g[k].map(({ id, revision, ...v }: Row) => (
                    <article key={id + '-' + revision}>
                      <Values
                        data={Object.fromEntries(
                          Object.entries(v)
                            .filter(([k, x]) => k !== 'project' && x != null && x !== '')
                            .map(([k, x]) => [
                              k,
                              ['amount', 'monthly'].includes(k)
                                ? usd(Number(x))
                                : typeof x === 'boolean'
                                  ? x
                                    ? 'On'
                                    : 'Off'
                                  : x,
                            ]),
                        )}
                      />
                    </article>
                  ))}
                </section>
              ) : null,
            )}
            {g.Invoices.filter((v: Row) => v.balance).map((v: Row) => (
              <button key={v.id} className="row" onClick={() => set('Invoices')}>
                {v.name} · {usd(v.balance)} due {v.due}
              </button>
            ))}
            {!preview && (
              <button className="btn primary" onClick={() => set('Messages')}>
                Request assistance
              </button>
            )}
          </>
        )}
        {tab === 'Messages' && (
          <>
            {!preview && (
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = e.currentTarget,
                    v = data(f)
                  void act(async () => {
                    await api('portal/tickets', {
                      ...v,
                      project: v.project || undefined,
                      priority: Number(v.priority),
                    })
                    f.reset()
                  }, 'Request received')
                }}
              >
                <div className="fields">
                  <label>
                    Project
                    <select name="project">
                      <option value="">General</option>
                      {g.Projects.map((v: Row) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Type
                    <select name="type">
                      <option>Message</option>
                      <option>Support</option>
                      <option>Bug</option>
                      <option value="Enhancement">New functionality</option>
                      <option>Data export</option>
                    </select>
                  </label>
                  <label>
                    Priority
                    <select name="priority" defaultValue="3">
                      {[
                        'Critical · Operations blocked',
                        'High · Major function unavailable',
                        'Medium · Workaround available',
                        'Low · Minor issue',
                      ].map((x, i) => (
                        <option key={x} value={i + 1}>
                          {x}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Subject
                  <input name="name" required />
                </label>
                <label>
                  Details
                  <textarea name="description" required />
                </label>
                <p>Submitting a request is free. New work requires your approval.</p>
                <button className="btn primary">Submit request</button>
              </form>
            )}
            {g['Support Tickets'].map((r: Row) => (
              <Thread key={r.id} act={act} files={o.files} preview={preview} r={r} />
            ))}
          </>
        )}
        {tab === 'Invoices' && (
          <>
            <button className="link" onClick={() => refetch()}>
              Refresh payment status
            </button>
            {!g.Invoices.length && <p>No invoices issued.</p>}
            {g.Invoices.map((v: Row) => (
              <details open={v.id === invoice} className="panel" key={v.id}>
                <summary>
                  {v.name} · {v.status} · {usd(v.balance)} outstanding
                </summary>
                <p>
                  {v.description} · Due {v.due || 'by agreement'}
                </p>
                <Values
                  data={{
                    amount: usd(v.amount),
                    paid: usd(v.paid),
                    refunded: usd(v.refunded),
                    balance: usd(v.balance),
                  }}
                />
                <a className="link" href={'/api/billing/' + v.id + '/pdf'}>
                  Invoice PDF
                </a>
                {!preview &&
                  v.balance > 0 &&
                  ['Issued', 'Overdue', 'Partially Paid'].includes(v.status) && (
                    <Checkout config={o.stripe} row={v} reload={() => refetch()} />
                  )}
                {g.Payments.filter((x: Row) => x.invoice === v.id).map((x: Row) => (
                  <a
                    className="row"
                    key={x.id}
                    href={'/api/billing/' + v.id + '/pdf?payment=' + x.id}
                  >
                    {x.received} · {usd(x.amount)} · Receipt PDF
                  </a>
                ))}
              </details>
            ))}
            {g['Maintenance Agreements'].map((v: Row) => (
              <article key={v.id}>
                <h3>
                  {v.name} · {v.status}
                </h3>
                <p>
                  {usd(v.monthly)} monthly · Next billing {v.period} · Automatic payment{' '}
                  {v.automatic ? 'on' : 'off'}
                </p>
                {!preview && v.status === 'Active' && (
                  <Checkout setup config={o.stripe} row={v} reload={() => refetch()} />
                )}
              </article>
            ))}
          </>
        )}
        {tab === 'Documents' && (
          <>
            <h3>Discovery and research</h3>
            {o.discovery.map((d: Row) => (
              <details key={d._id}>
                <summary>Discovery</summary>
                <Values data={d.answers} />
              </details>
            ))}
            {o.research.map((v: Row) => (
              <p key={v._id}>
                {v.name} · {v.progress}
              </p>
            ))}
            {o.proposals.map((p: Row) => (
              <details key={p.id}>
                <summary>
                  {p.number} · {p.status}
                </summary>
                {preview ? (
                  <Values data={p.content} />
                ) : (
                  <>
                    <a href={'/api/portal/proposals/' + p.id + '/pdf'}>Proposal PDF</a>
                    <Decision
                      proposal={p}
                      send={async (v) => {
                        const r = await api('portal/proposals/' + p.id, {
                          ...(v as Row),
                          revision: p.revision,
                        })
                        await refetch()
                        return r
                      }}
                    />
                  </>
                )}
              </details>
            ))}
            {['Contracts', 'Deliverables'].map((k) =>
              g[k].map((v: Row) => (
                <article key={v.id}>
                  <h3>{v.name}</h3>
                  <p>
                    {v.description} · {v.status}
                  </p>
                </article>
              )),
            )}
            {g.Projects.map(
              (x: Row) =>
                x.repository && (
                  <a key={x.id} className="link" href={x.repository}>
                    Source repository · {x.name}
                  </a>
                ),
            )}
            {o.files.map((v: Row) => (
              <a className="row" key={v._id} href={'/api/files/' + v._id}>
                {v.kind} · {v.name} · PDF
              </a>
            ))}
          </>
        )}
      </main>
    </div>
  )
}
