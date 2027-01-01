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
export function Portal({ act }: { act: Action }) {
  const { data: o, error } = useResource('portal')
  const [tab, set] = useState('Overview')
  if (!o) return <p>{error?.message || 'Loading portal…'}</p>
  const tabs = [
    'Overview',
    'Discovery',
    'Research',
    'Proposals',
    'Documents',
    ...Object.keys(o.groups),
  ]
  return (
    <div className="office">
      <aside>
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </aside>
      <main className="min-w-0">
        <span className="eyebrow">{o.organization}</span>
        <h2>{tab}</h2>
        {tab === 'Overview' && (
          <>
            <p>Review your organization’s shared records or submit a request.</p>
            <div className="tiles">
              {Object.entries({ Proposals: o.proposals, Documents: o.files, ...o.groups }).map(
                ([k, v]) => (
                  <button key={k} className="panel" onClick={() => set(k)}>
                    {k}
                    <h3>{(v as Row[]).length}</h3>
                  </button>
                ),
              )}
            </div>
            <button className="btn primary" onClick={() => set('Support Tickets')}>
              Request support or data export
            </button>
          </>
        )}
        {tab === 'Support Tickets' && (
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget
              void act(async () => {
                await api('portal/tickets', data(f))
                f.reset()
              }, 'Request received')
            }}
          >
            <label>
              Type
              <select name="type">
                <option>Support</option>
                <option>Enhancement</option>
                <option>Data export</option>
              </select>
            </label>
            <label>
              Subject
              <input required name="name" />
            </label>
            <label>
              Details
              <textarea required name="description" />
            </label>
            <button className="btn primary">Submit request</button>
          </form>
        )}
        {tab !== 'Overview' &&
          !(
            o.groups[tab] ||
            (
              {
                Discovery: o.discovery,
                Research: o.research,
                Documents: o.files,
                Proposals: o.proposals,
              } as Row
            )[tab]
          )?.length && <p>No shared records yet.</p>}
        {tab === 'Documents' &&
          o.files.map((f: Row) => (
            <a key={f._id} className="row" href={'/api/files/' + f._id}>
              {f.kind} · {f.name} · PDF
            </a>
          ))}
        {tab === 'Proposals' &&
          o.proposals.map((p: Row) => (
            <details key={p.id} className="panel">
              <summary>
                {p.number} · {p.status}
              </summary>
              <a href={'/api/portal/proposals/' + p.id + '/pdf'} className="link my-4">
                Proposal PDF
              </a>
              <Decision
                proposal={p}
                send={async (v) => {
                  const r = await api('portal/proposals/' + p.id, {
                    ...(v as Row),
                    revision: p.revision,
                  })
                  await act(async () => {}, 'Response recorded')
                  return r
                }}
              />
            </details>
          ))}
        {tab === 'Discovery' &&
          o.discovery.map((d: Row) => (
            <article key={d._id}>
              <Values data={d.answers} />
            </article>
          ))}
        {tab === 'Research' &&
          o.research.map((r: Row) => (
            <article key={r._id}>
              <h3>{r.name}</h3>
              <p>{r.progress}</p>
            </article>
          ))}
        {o.groups[tab]?.map(({ name, description, ...fields }: Row, i: number) => (
          <article key={i}>
            <h3>{name}</h3>
            <p>{description}</p>
            <Values data={fields} />
          </article>
        ))}
      </main>
    </div>
  )
}
