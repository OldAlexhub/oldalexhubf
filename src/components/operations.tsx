import { RecordTools } from './Commercial'
import { useState } from 'react'
import { modules, visible } from '../shared/operations'
import { useResource, type Row, Values, data } from './workspace'
import { api } from '../lib/api'
import { useOffice, OrgPicker, type OfficeProps, shortDate } from './office'
import { usd } from '../shared/comparison'
const names: Record<string, string> = {
  Opportunities: 'opportunity',
  Projects: 'project',
  Milestones: 'milestone',
  Deliverables: 'deliverable',
  Contracts: 'contract',
  'Maintenance Agreements': 'maintenance agreement',
  'Hosting Accounts': 'hosting account',
  Invoices: 'invoice',
  Payments: 'payment',
  'Time Entries': 'time entry',
  Expenses: 'expense',
  'Support Tickets': 'support ticket',
}
export function Operations({ type, o, act, admin }: OfficeProps & { type: string }) {
  const { org, params, go } = useOffice()
  const organizations: Row[] = o.organizations
  const related = params.get('related') || ''
  const returnTo = params.get('return') || ''
  const [editing, edit] = useState<Row>(),
    [page, change] = useState(1)
  const name = names[type]
  const path = 'admin/records/' + encodeURIComponent(type)
  const { data: rows, error } = useResource(path + '?page=' + page + (org ? '&org=' + org : ''))
  const dep = Object.values(modules[type]).find((t) => ['Projects', 'Invoices'].includes(t))
  const links = useResource(org && dep ? 'admin/records/' + dep + '?org=' + org : '')
  const pricing = useResource(admin && type === 'Projects' && org ? 'admin/pricing' : '')
  const selected = organizations.find((r) => r._id === org)
  const add = params.has('add')
  const missing = dep && links.data?.length === 0
  const item = params.get('item')
  const showForm = !!selected && !missing && (editing || add || (rows?.length === 0 && page === 1))
  const waitingForEstimate = admin && type === 'Projects' && pricing.isLoading
  return (
    <>
      <OrgPicker o={o} act={act} all hint={'Create the client here to start a new ' + name + '.'} />
      {!!organizations.length && !org && (add || !rows?.length) && (
        <div className="panel">
          <h3>Add {name}</h3>
          <p>Choose the organization this {name} belongs to.</p>
          {organizations.slice(0, 5).map((x) => (
            <button
              className="entry"
              key={x._id}
              onClick={() => go(type, { org: x._id, add: '1' })}
            >
              {x.name} <span>Continue →</span>
            </button>
          ))}
        </div>
      )}
      {selected && dep && missing && (
        <div className="panel">
          <h3>{dep === 'Projects' ? 'Add a project first' : 'Create an invoice first'}</h3>
          <p>
            Each {name} belongs to {dep === 'Projects' ? 'a project' : 'an invoice'} for{' '}
            {selected.name}. You’ll return here after saving.
          </p>
          <button
            className="btn primary"
            onClick={() => go(dep, { org, add: '1', return: type, after: returnTo })}
          >
            Create {names[dep]}
          </button>
        </div>
      )}
      {selected && links.error && <p>{links.error.message}</p>}
      {selected && !showForm && !missing && (
        <button className="btn primary" onClick={() => go(type, { org, add: '1' })}>
          Add {name}
        </button>
      )}
      {showForm && waitingForEstimate && <p>Loading estimates…</p>}
      {showForm && (!dep || links.data) && !waitingForEstimate && (
        <div key={editing?._id || org} className="panel">
          <h3>
            {editing ? 'Edit' : 'New'} {name} · {selected.name}
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget,
                v = data(f)
              for (const [k, t] of Object.entries(modules[type]))
                if (['USD', 'Hours', 'Percent', 'Rating'].includes(t)) v[k] = Number(v[k])
              void act(async () => {
                const saved = await api(path, {
                  ...v,
                  shared: !!v.shared,
                  org,
                  id: editing?._id,
                  revision: editing?.revision,
                })
                edit(undefined)
                f.reset()
                change(1)
                if (!editing && Object.hasOwn(modules, returnTo))
                  go(
                    returnTo,
                    { org, add: '1', related: saved._id, return: params.get('after') || '' },
                    true,
                  )
                else go(type, { org, item: saved._id }, true)
              })
            }}
          >
            <label>
              {name[0].toUpperCase() + name.slice(1)} name
              <input name="name" required defaultValue={editing?.name} />
            </label>
            <label>
              Client-facing description
              <textarea name="description" defaultValue={editing?.description} />
            </label>
            <div className="fields">
              {Object.entries(modules[type]).map(([k, t]) => {
                if (t === 'Scenario' && !admin) return null
                const opts =
                  t === 'Projects' || t === 'Invoices'
                    ? links.data
                    : t === 'Scenario'
                      ? pricing.data?.scenarios.filter((r: Row) => r.org === org)
                      : null
                const numeric = ['USD', 'Hours', 'Percent', 'Rating'].includes(t)
                const props = {
                  name: k,
                  defaultValue:
                    editing?.fields[k] ??
                    (numeric
                      ? k === 'price'
                        ? (pricing.data?.scenarios.find((r: Row) => r._id === related)?.snapshot
                            .payable ?? 0)
                        : 0
                      : ['Projects', 'Invoices', 'Scenario'].includes(t)
                        ? related || (opts?.length === 1 && t !== 'Scenario' ? opts[0]._id : '')
                        : undefined),
                }
                return (
                  <label key={k} className="capitalize">
                    {k === 'scenario' ? 'Saved estimate (optional)' : k}{' '}
                    {numeric ? '(' + t + ')' : ''}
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
                        max={t === 'Rating' ? 5 : t === 'Percent' ? 100 : undefined}
                        step={t === 'Rating' ? '1' : numeric ? '.01' : undefined}
                        required={numeric}
                      />
                    )}
                  </label>
                )
              })}
            </div>
            {type === 'Projects' && !admin && (
              <input name="scenario" type="hidden" value={editing?.fields.scenario || ''} />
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
            <div className="toolbar">
              <button className="btn primary">Save {name}</button>
              {(editing || add) && (
                <button
                  type="button"
                  onClick={() => {
                    edit(undefined)
                    go(type, { org })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}
      {error && <p>{error.message}</p>}
      {page > 1 && !rows?.length && <p>No more records.</p>}
      {rows?.map((r: Row) => (
        <details className="panel" key={r._id + item} open={item === r._id}>
          <summary>
            {r.name} · {organizations.find((x) => x._id === r.org)?.name} ·{' '}
            {r.shared ? 'Shared' : 'Private'}{' '}
            {type === 'Invoices'
              ? ' · ' + usd(r.balance) + ' due'
              : r.fields.status
                ? ' · ' + r.fields.status
                : ''}
          </summary>
          <p>{r.description}</p>
          {admin && <RecordTools r={r} type={type} act={act} />}
          <Values
            data={{
              ...Object.fromEntries(
                Object.entries(modules[type])
                  .filter(([k]) => r.fields[k] !== '' && r.fields[k] != null)
                  .map(([k, t]) => {
                    const v = r.fields[k]
                    return [
                      k,
                      t === 'USD'
                        ? usd(v)
                        : t === 'Date'
                          ? shortDate(v)
                          : t === 'Projects' || t === 'Invoices'
                            ? links.data?.find((x: Row) => x._id === v)?.name ||
                              'Linked ' + names[t]
                            : t === 'Scenario'
                              ? pricing.data?.scenarios.find((x: Row) => x._id === v)?.name ||
                                'Linked estimate'
                              : v,
                    ]
                  }),
              ),
              ...(type === 'Invoices' ? { paid: usd(r.paid), balance: usd(r.balance) } : {}),
              internal: r.internal,
            }}
          />
          {!r.key && !['Invoices', 'Payments'].includes(type) && (
            <button
              className="link"
              onClick={() => {
                if (org !== r.org) {
                  go(type, { org: r.org, item: r._id })
                  return
                }
                edit(r)
                window.scrollTo(0, 0)
              }}
            >
              {org ? 'Edit ' + name : 'Open ' + name}
            </button>
          )}
          {type === 'Projects' && (
            <button
              className="link"
              onClick={() => go('Invoices', { org: r.org, related: r._id, add: '1' })}
            >
              Create invoice
            </button>
          )}
          {type === 'Invoices' && !r.key && r.balance > 0 && (
            <button
              className="link"
              onClick={() => go('Payments', { org: r.org, related: r._id, add: '1' })}
            >
              Record payment
            </button>
          )}
          {admin && !r.key && !['Invoices', 'Payments'].includes(type) && (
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
      {(page > 1 || rows?.length === 100) && (
        <div className="flex gap-4">
          <button disabled={page === 1} onClick={() => change(page - 1)}>
            Previous
          </button>
          Page {page}
          <button disabled={rows?.length !== 100} onClick={() => change(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  )
}
