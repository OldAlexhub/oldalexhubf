'use client'
import { useState } from 'react'
import { modules, visible } from '../../packages/shared/operations'
import { useResource, type Row, type Action, Values, data } from './workspace'
import { api } from '../lib/api'
export function Operations({
  type,
  organizations,
  act,
  admin,
}: {
  type: string
  organizations: Row[]
  act: Action
  admin: boolean
}) {
  const [org, set] = useState(''),
    [editing, edit] = useState<Row>(),
    [page, change] = useState(1)
  const path = 'admin/records/' + encodeURIComponent(type)
  const { data: rows, error } = useResource(path + '?page=' + page + (org ? '&org=' + org : ''))
  const projects = useResource(org ? 'admin/records/Projects?org=' + org : '')
  const invoices = useResource(org ? 'admin/records/Invoices?org=' + org : '')
  const pricing = useResource(admin && type === 'Projects' ? 'admin/pricing' : '')
  return (
    <>
      <label>
        Organization
        <select
          value={org}
          onChange={(e) => {
            set(e.target.value)
            edit(undefined)
            change(1)
          }}
        >
          <option value="">All organizations</option>
          {organizations.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name} · {r._id.slice(-6)}
            </option>
          ))}
        </select>
      </label>
      {org && (
        <details key={editing?._id || org} className="panel" open={!!editing}>
          <summary>{editing ? 'Edit record' : 'Add record'}</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget,
                v = data(f)
              for (const [k, t] of Object.entries(modules[type]))
                if (['USD', 'Hours', 'Percent', 'Rating'].includes(t)) v[k] = Number(v[k])
              void act(async () => {
                await api(path, {
                  ...v,
                  shared: !!v.shared,
                  org,
                  id: editing?._id,
                  revision: editing?.revision,
                })
                edit(undefined)
                f.reset()
              })
            }}
          >
            <label>
              Title
              <input name="name" required defaultValue={editing?.name} />
            </label>
            <label>
              Client-facing description
              <textarea name="description" defaultValue={editing?.description} />
            </label>
            <div className="fields">
              {Object.entries(modules[type]).map(([k, t]) => {
                const opts =
                  t === 'Projects'
                    ? projects.data
                    : t === 'Invoices'
                      ? invoices.data
                      : t === 'Scenario'
                        ? pricing.data?.scenarios.filter((r: Row) => r.org === org)
                        : null
                const numeric = ['USD', 'Hours', 'Percent', 'Rating'].includes(t)
                const props = {
                  name: k,
                  defaultValue: editing?.fields[k] ?? (numeric ? 0 : undefined),
                }
                return (
                  <label key={k} className="capitalize">
                    {k} {numeric ? '(' + t + ')' : ''}
                    {t.includes('|') ? (
                      <select {...props}>
                        {t.split('|').map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    ) : ['Projects', 'Invoices', 'Scenario'].includes(t) ? (
                      <select {...props} required={t !== 'Scenario'}>
                        <option value="">Select</option>
                        {opts?.map((r: Row) => (
                          <option key={r._id} value={r._id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...props}
                        type={t === 'Date' ? 'date' : numeric ? 'number' : 'text'}
                        min={numeric ? 0 : undefined}
                        step=".01"
                        required={numeric}
                      />
                    )}
                  </label>
                )
              })}
            </div>
            {type === 'Projects' && !admin && editing?.fields.scenario && (
              <input name="scenario" type="hidden" value={editing.fields.scenario} />
            )}
            <label>
              Internal notes
              <textarea name="internal" defaultValue={editing?.internal} />
            </label>
            {visible[type] && (
              <label>
                <input type="checkbox" name="shared" defaultChecked={editing?.shared} />
                Share with this organization
              </label>
            )}
            <button className="btn primary">Save record</button>
          </form>
        </details>
      )}
      {error && <p>{error.message}</p>}
      {!rows?.length && <p>No records here yet. Select an organization to add one.</p>}
      {rows?.map((r: Row) => (
        <details className="panel" key={r._id}>
          <summary>
            {r.name} · {organizations.find((x) => x._id === r.org)?.name} ·{' '}
            {r.shared ? 'Shared' : 'Private'}
          </summary>
          <p>{r.description}</p>
          <Values
            data={{
              ...r.fields,
              ...(type === 'Invoices' ? { paid: r.paid, balance: r.balance } : {}),
              internal: r.internal,
            }}
          />
          <button
            className="link"
            onClick={() => {
              set(r.org)
              edit(r)
              window.scrollTo(0, 0)
            }}
          >
            Edit
          </button>
          {admin && (
            <button
              onClick={() => {
                if (confirm('Archive this record?'))
                  void act(() => api(path + '/' + r._id + '/archive', {}))
              }}
            >
              Archive
            </button>
          )}
        </details>
      ))}
      <div className="flex gap-4">
        <button disabled={page === 1} onClick={() => change(page - 1)}>
          Previous
        </button>
        Page {page}
        <button disabled={rows?.length !== 100} onClick={() => change(page + 1)}>
          Next
        </button>
      </div>
    </>
  )
}
