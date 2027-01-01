import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { SunMoon, LogOut } from 'lucide-react'
import { Editorial, editorialTabs } from './editorial'
import { Files, Portal } from './portal'
import { Operations } from './operations'
import { modules } from '../shared/operations'
import { Pricing, pricingTabs } from './pricing'
import { Brand } from './frame'
import { api, setToken } from '../lib/api'
import { pipeline, roles } from '../shared/forms'
import { usd } from '../shared/comparison'
import './workspace.css'
export type Row = Record<string, any>
export function Values({ data }: { data: Row }) {
  return (
    <dl className="values">
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')}</dd>
        </div>
      ))}
    </dl>
  )
}
export function data(form: HTMLFormElement): Row {
  return Object.fromEntries(new FormData(form))
}
export function useResource(path: string) {
  return useQuery({ queryKey: [path], queryFn: () => api(path), enabled: !!path })
}
function Login({ portal, refresh }: { portal: boolean; refresh: () => void }) {
  const [mode, set] = useState('login'),
    [message, msg] = useState(''),
    [key, assign] = useState('')
  const signingIn = mode === 'login'
  useEffect(() => {
    if (location.hash.startsWith('#reset=')) {
      assign(location.hash.slice(7))
      set('reset')
      history.replaceState(null, '', location.pathname)
    }
  }, [])
  return (
    <div className="tint min-h-screen grid place-items-center p-4">
      <form
        className="panel w-full max-w-md space-y-5"
        onSubmit={async (e) => {
          e.preventDefault()
          const f = e.currentTarget
          try {
            await api('auth/' + mode, { ...data(f), key })
            if (mode === 'login') refresh()
            else {
              msg(
                mode === 'forgot'
                  ? 'If an account exists, a link will arrive by email.'
                  : 'Password changed. Sign in to continue.',
              )
              set('login')
              f.reset()
            }
          } catch (e) {
            msg((e as Error).message)
          }
        }}
      >
        <Brand full />
        <h2 className="text-center">
          {mode === 'login'
            ? portal
              ? 'Client portal'
              : 'Administration'
            : mode === 'forgot'
              ? 'Account access'
              : 'Set password'}
        </h2>
        {mode !== 'reset' && (
          <label>
            {signingIn ? 'Username or email' : 'Email'}
            <input name={signingIn ? 'username' : 'email'} type={signingIn ? 'text' : 'email'} required autoComplete="username" />
          </label>
        )}
        {mode !== 'forgot' && (
          <label>
            {mode === 'reset' ? 'New password · 14 characters minimum' : 'Password'}
            <input
              required
              name="secret"
              type="password"
              minLength={mode === 'reset' ? 14 : 1}
              autoComplete={mode === 'reset' ? 'new-password' : 'current-password'}
            />
          </label>
        )}
        {mode === 'login' && (
          <label>
            Authenticator code if enabled
            <input autoComplete="one-time-code" inputMode="numeric" name="code" />
          </label>
        )}
        <button className="btn primary">
          {mode === 'login' ? 'Sign in' : mode === 'reset' ? 'Set password' : 'Request link'}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            msg('')
            set(mode === 'login' ? 'forgot' : 'login')
          }}
        >
          {mode === 'login' ? 'First sign-in or forgot password?' : 'Back to sign-in'}
        </button>
        <p role="status">{message}</p>
      </form>
    </div>
  )
}
function exportCsv(leads: Row[]) {
  const csv = [
    ['company', 'name', 'email', 'stage', 'value', 'followUp', 'tags'],
    ...leads.map((r) => [r.company, r.name, r.email, r.stage, r.value, r.followUp, r.tags]),
  ]
    .map((row) =>
      row
        .map(
          (cell) =>
            '"' +
            String(cell ?? '')
              .replace(/^([\s=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = 'leads.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
export type Action = (fn: () => Promise<unknown>, message?: string) => Promise<void>
function LeadEditor({ lead, users, act }: { lead: Row; users: Row[]; act: Action }) {
  const path = 'admin/leads/' + lead._id
  const { data: info } = useResource(path)
  return (
    <div className="panel space-y-4">
      <h3>{lead.company}</h3>
      {lead.name} · {lead.email}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const f = e.currentTarget
          const values = data(f)
          void act(async () => {
            await api(path, { ...values, value: +values.value }, 'PATCH')
            ;(f.elements.namedItem('note') as HTMLTextAreaElement).value = ''
          })
        }}
      >
        <div className="fields">
          <label>
            Status
            <select name="stage" defaultValue={lead.stage}>
              {pipeline.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Opportunity value ($)
            <input
              name="value"
              type="number"
              step=".01"
              min="0"
              required
              defaultValue={lead.value}
            />
          </label>
          <label>
            Assigned to
            <select name="assigned" defaultValue={lead.assigned}>
              <option value="">Unassigned</option>
              {users
                .filter((u) => u.role !== 'client')
                .map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Follow-up
            <input name="followUp" type="date" defaultValue={lead.followUp} />
          </label>
          <label>
            Tags
            <input name="tags" defaultValue={lead.tags} />
          </label>
          <label>
            Activity
            <select name="kind">
              {['Note', 'Call', 'Meeting', 'Email'].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Private note or contact record
          <textarea name="note" />
        </label>
        <button className="btn primary">Save changes</button>
      </form>
      <Files lead={lead} admin={false} organizations={[]} act={act} />
      {info && (
        <>
          <details open>
            <summary>Discovery answers</summary>
            <Values data={info.discovery?.answers || {}} />
          </details>
          <details>
            <summary>Status history</summary>
            {lead.history.map((h: Row, i: number) => (
              <p key={i}>
                {h.at} · {h.stage}
              </p>
            ))}
          </details>
          {[...info.activity, ...info.email].map((item: Row) => (
            <p key={item._id}>
              {item.createdAt} · {item.kind || item.status} · {item.body || item.subject}
            </p>
          ))}
        </>
      )}
    </div>
  )
}
function Admin({ user, act }: { user: Row; act: Action }) {
  const [tab, select] = useState('Dashboard'),
    [since, start] = useState(''),
    [until, end] = useState(''),
    [page, paginate] = useState(1),
    [search, query] = useState(''),
    [stage, filter] = useState(''),
    [active, edit] = useState(''),
    [board, toggle] = useState(false)
  const { data: o, error } = useResource(
    'admin/overview?since=' + since + '&until=' + until + '&page=' + page,
  )
  const metrics = useResource('admin/metrics?since=' + since + '&until=' + until)
  const permissions = useResource(tab === 'Roles & Permissions' ? 'admin/roles' : '')
  const logs = useResource(tab === 'Audit Logs' ? 'admin/audit' : '')
  if (!o) return <p>{error?.message || 'Loading workspace…'}</p>
  const rows: Row[] = o.leads.filter(
    (r: Row) =>
      (!stage || r.stage === stage) &&
      [r.company, r.email, r.name, r.tags].join(' ').toLowerCase().includes(search.toLowerCase()),
  )
  const lead = o.leads.find((r: Row) => r._id === active)
  const totals = (stages: string[], key = 'total') =>
    o.metrics.reduce((sum: number, m: Row) => sum + (stages.includes(m._id) ? m[key] : 0), 0)
  const count = totals(pipeline),
    won = totals(['Won']),
    open = pipeline.slice(4, 11)
  const privileged = user.role === 'admin'
  const tabs = [
    'Dashboard',
    'Leads',
    'Organizations',
    'Contacts',
    'Discovery',
    'Client Portal Management',
    ...Object.keys(modules),
    'Analytics',
    ...(privileged
      ? [
          ...pricingTabs,
          ...Object.keys(editorialTabs),
          'Users',
          'Roles & Permissions',
          'Audit Logs',
        ]
      : []),
  ]
  return (
    <div className="office">
      <aside>
        {tabs.map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              select(t)
              edit('')
              filter('')
            }}
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="min-w-0">
        <h2>{tab}</h2>
        {['Dashboard', 'Leads', 'Discovery', 'Analytics'].includes(tab) && (
          <div className="flex gap-4 flex-wrap mb-5">
            <label>
              From
              <input
                type="date"
                value={since}
                onChange={(e) => {
                  start(e.target.value)
                  paginate(1)
                }}
              />
            </label>
            <label>
              Through
              <input
                type="date"
                value={until}
                onChange={(e) => {
                  end(e.target.value)
                  paginate(1)
                }}
              />
            </label>
          </div>
        )}
        {tab === 'Analytics' && (
          <>
            <p>
              Projects created in the selected period. Actuals use recorded costs and time entries
              in the same period. No forecasts are generated.
            </p>
            {!metrics.data?.projects.length && <p>No project history yet.</p>}
            {metrics.data?.projects.map((p: Row, i: number) => (
              <article key={i}>
                <Values data={p} />
              </article>
            ))}
          </>
        )}
        {Object.hasOwn(modules, tab) && (
          <Operations
            key={tab}
            type={tab}
            act={act}
            organizations={o.organizations}
            admin={privileged}
          />
        )}
        {tab === 'Dashboard' && (
          <>
            {!count && <p>No leads in this period. New discovery submissions will appear here.</p>}
            <div className="tiles">
              {[
                ['Total leads', count, ''],
                ['Qualified leads', totals(['Qualified']), 'Qualified'],
                ['Conversion rate', count ? ((won / count) * 100).toFixed(1) + '%' : 'N/A', 'Won'],
                ['Open opportunities', totals(open), ''],
                ['Pipeline value', usd(totals(open, 'value')), ''],
              ].map(([title, v, s]) => (
                <button
                  className="panel"
                  key={title}
                  onClick={() => {
                    select('Leads')
                    filter(String(s))
                  }}
                >
                  {title}
                  <h3>{v}</h3>
                </button>
              ))}
              {Object.entries(metrics.data?.stats || {}).map(([k, v]) => (
                <button
                  className="panel"
                  key={k}
                  onClick={() =>
                    select(
                      k.includes('profit')
                        ? 'Analytics'
                        : k.includes('invoice')
                          ? 'Invoices'
                          : k.includes('Collected')
                            ? 'Payments'
                            : k.includes('Contracted')
                              ? 'Contracts'
                              : k.includes('recurring') || k.includes('Maintenance')
                                ? 'Maintenance Agreements'
                                : k.includes('Proposals') || k.includes('Proposal')
                                  ? privileged
                                    ? 'Proposals'
                                    : 'Dashboard'
                                  : k.includes('opportunities')
                                    ? 'Opportunities'
                                    : k.includes('cycle')
                                      ? 'Leads'
                                      : k.includes('infrastructure')
                                        ? 'Hosting Accounts'
                                        : 'Projects',
                    )
                  }
                >
                  {k}
                  <h3>{String(v ?? 'N/A')}</h3>
                </button>
              ))}
            </div>
          </>
        )}
        {['Leads', 'Discovery'].includes(tab) && (
          <>
            <div className="fields">
              <label>
                Search current page
                <input value={search} onChange={(e) => query(e.target.value)} />
              </label>
              <label>
                Status
                <select value={stage} onChange={(e) => filter(e.target.value)}>
                  <option value="">All stages</option>
                  {pipeline.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-4 my-5">
              <button className="link" onClick={() => toggle(!board)}>
                {board ? 'Table' : 'Kanban'}
              </button>
              <button onClick={() => exportCsv(rows)}>Export filtered CSV</button>
              <button disabled={page === 1} onClick={() => paginate(page - 1)}>
                Previous
              </button>
              Page {page}
              <button disabled={o.leads.length < 100} onClick={() => paginate(page + 1)}>
                Next
              </button>
            </div>
            {!rows.length ? (
              <p>No matching leads.</p>
            ) : board ? (
              <div className="flex gap-3 overflow-auto pb-5">
                {pipeline.map((s) => (
                  <div key={s} className="min-w-52">
                    <b>{s}</b>
                    {rows
                      .filter((r) => r.stage === s)
                      .map((r) => (
                        <button
                          className="panel block w-full"
                          key={r._id}
                          onClick={() => edit(r._id)}
                        >
                          {r.company}
                          <br />
                          {usd(r.value)}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Status</th>
                      <th>Value</th>
                      <th>Follow-up</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <button className="link" onClick={() => edit(r._id)}>
                            {r.company}
                          </button>
                        </td>
                        <td>{r.stage}</td>
                        <td>{usd(r.value)}</td>
                        <td>{r.followUp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {lead && <LeadEditor key={lead._id} lead={lead} users={o.users} act={act} />}
          </>
        )}
        {tab === 'Client Portal Management' && (
          <Files act={act} admin={privileged} organizations={o.organizations} />
        )}
        {Object.hasOwn(editorialTabs, tab) && (
          <Editorial key={tab} type={editorialTabs[tab]} act={act} />
        )}
        {pricingTabs.includes(tab) && (
          <Pricing tab={tab} organizations={o.organizations} act={act} />
        )}
        {tab === 'Organizations' && (
          <>
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault()
                const values = data(e.currentTarget)
                void act(() => api('admin/organizations', values))
              }}
            >
              <label>
                Organization name
                <input name="name" required />
              </label>
              <button className="btn primary self-end">Add organization</button>
            </form>
            {o.organizations.map((r: Row) => (
              <p key={r._id}>
                {r.name} · {r._id}
              </p>
            ))}
          </>
        )}
        {tab === 'Contacts' &&
          o.contacts.map((r: Row) => (
            <article key={r._id}>
              {r.name} · {r.email} · {r.phone} · {r.title}
            </article>
          ))}
        {tab === 'Users' && (
          <>
            <form
              className="panel space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                const values = data(e.currentTarget)
                if (values.role !== 'client') delete values.org
                void act(
                  () => api('admin/users', values),
                  'Account ready. Use the first sign-in link on the login page.',
                )
              }}
            >
              <label>
                Full name
                <input name="name" required />
              </label>
              <label>
                Email
                <input type="email" name="email" required />
              </label>
              <label>
                Role
                <select name="role" defaultValue="client">
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label>
                Organization for client
                <select name="org">
                  <option value="">Select</option>
                  {o.organizations.map((r: Row) => (
                    <option key={r._id} value={r._id}>
                      {r.name} · {r._id.slice(-6)}
                    </option>
                  ))}
                </select>
              </label>
              <button className="btn primary">Create account</button>
            </form>
            {o.users.map((r: Row) => (
              <div key={r._id} className="row flex-wrap">
                {r.name} · {r.email} · {r.role}
                {r._id !== user.id && (
                  <button
                    className="link"
                    onClick={() =>
                      act(() => api('admin/users/' + r._id + '/revoke', { disabled: !r.disabled }))
                    }
                  >
                    {r.disabled ? 'Enable' : 'Disable and revoke sessions'}
                  </button>
                )}
              </div>
            ))}
          </>
        )}
        {tab === 'Roles & Permissions' && (
          <Values
            data={Object.fromEntries(
              (permissions.data || []).map((r: Row) => [r.name, r.permissions.join(', ')]),
            )}
          />
        )}
        {tab === 'Audit Logs' &&
          logs.data?.map((r: Row) => (
            <p key={r._id}>
              {r.createdAt} · {r.createdBy} · {r.action} · {r.target} {r.detail}
            </p>
          ))}
      </main>
    </div>
  )
}
export default function Workspace({ portal = false }: { portal?: boolean }) {
  const cache = useQueryClient(),
    [dark, theme] = useState(false),
    [message, msg] = useState('')
  const me = useResource('me')
  const act: Action = async (fn, label = 'Saved') => {
    msg('Working…')
    try {
      await fn()
      await cache.invalidateQueries()
      msg(label)
    } catch (e) {
      msg((e as Error).message)
    }
  }
  if (me.isPending) return <div className="wrap py-16">Checking session…</div>
  if (!me.data)
    return (
      <Login
        portal={portal}
        refresh={() => {
          cache.clear()
          void me.refetch()
        }}
      />
    )
  const client = me.data.role === 'client'
  if (portal !== client) return <Navigate replace to={client ? '/portal' : '/admin'} />
  setToken(me.data.csrf)
  return (
    <div className={dark ? 'workspace night' : 'workspace'}>
      <div className="top">
        <Brand />
        <button aria-label="Switch theme" onClick={() => theme(!dark)}>
          <SunMoon />
        </button>
        <button
          className="flex gap-2"
          onClick={() =>
            act(async () => {
              await api('auth/logout', {})
              cache.clear()
              location.reload()
            })
          }
        >
          Sign out <LogOut size={18} />
        </button>
      </div>
      {message && (
        <button role="status" className="notice" onClick={() => msg('')}>
          {message} ×
        </button>
      )}
      {me.data.role === 'client' ? <Portal act={act} /> : <Admin user={me.data} act={act} />}
    </div>
  )
}
