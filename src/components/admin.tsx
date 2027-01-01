import { Commercial, commercialTabs } from './Commercial'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Wallet,
  Settings,
  ChevronDown,
  Menu,
  X,
  Search,
  Plus,
  ArrowUpRight,
  UserRound,
} from 'lucide-react'
import { Brand } from './frame'
import { Editorial, editorialTabs } from './editorial'
import { Pricing, pricingTabs } from './pricing'
import { Files } from './portal'
import { Operations } from './operations'
import { modules } from '../shared/operations'
import { roles } from '../shared/forms'
import { api } from '../lib/api'
import { Values, useResource, type Row, type Action, data } from './workspace'
import { useOffice, OrgPicker } from './office'
import { Dashboard } from './dashboard'
import { Leads, Directory } from './crm'
import './admin.css'

function groups(admin: boolean) {
  return [
    {
      label: 'Customers',
      icon: Users,
      items: [
        'Customer profile',
        'Leads',
        'Discovery',
        'Organizations',
        'Contacts',
        'Opportunities',
        'Client Portal Management',
        ...(admin
          ? [
              'Create client',
              'Preview client portal',
              'Research',
              'Pricing Intelligence',
              'Proposals',
            ]
          : []),
      ],
    },
    {
      label: 'Projects',
      icon: BriefcaseBusiness,
      items: [
        'Projects',
        'Milestones',
        'Deliverables',
        'Time Entries',
        'Maintenance Agreements',
        'Hosting Accounts',
      ],
    },
    {
      label: 'Finance',
      icon: Wallet,
      items: [
        ...(admin ? ['Billing desk'] : []),
        'Invoices',
        'Payments',
        'Expenses',
        'Contracts',
        'Analytics',
      ],
    },
    { label: 'Messages', icon: UserRound, items: ['Inbox', 'Support Tickets'] },
    {
      label: 'Settings',
      icon: Settings,
      items: admin
        ? [
            'Commercial settings',
            'Pricing policies',
            'Website Content',
            'Case Studies',
            'Insights',
            'Settings',
            'Users',
            'Roles & Permissions',
            'Audit Logs',
          ]
        : ['Account'],
    },
  ]
}
export function Admin({ user, act, controls }: { user: Row; act: Action; controls: ReactNode }) {
  const { tab, go, org } = useOffice()
  const { key } = useLocation()
  const admin = user.role === 'admin'
  const sections = groups(admin)
  const parent = sections.find((g) => g.items.includes(tab))
  const [drawer, open] = useState(false)
  const [query, set] = useState('')
  const [role, setRole] = useState('client')
  const { data: o, error, refetch } = useResource('admin/overview')
  const permissions = useResource(admin && tab === 'Roles & Permissions' ? 'admin/roles' : '')
  const logs = useResource(admin && tab === 'Audit Logs' ? 'admin/audit' : '')
  useEffect(() => {
    open(false)
    set('')
    setRole('client')
  }, [key])
  const pages = ['Dashboard', ...sections.flatMap((g) => g.items)]
  const matches = (v: string) => v.toLowerCase().includes(query.toLowerCase().trim())
  const found = pages.filter(matches)
  const clients = o?.organizations.filter((r: Row) => matches(r.name)).slice(0, 5) || []
  const props = { o, admin, act }
  const selected = o?.organizations.find((r: Row) => r._id === org)
  const fileTab = tab === 'Client Portal Management'
  const needsOrg = (pricingTabs.includes(tab) && tab !== 'Pricing policies') || fileTab
  const jump = (t: string) => (
    <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
      {t}
    </button>
  )
  return (
    <div
      className="adminShell"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          open(false)
          set('')
        }
      }}
    >
      {drawer && (
        <button className="scrim" aria-label="Close sidebar" onClick={() => open(false)} />
      )}
      <aside className={drawer ? 'rail expanded' : 'rail'}>
        <div className="railLogo">
          <Brand />
          <button className="narrow" aria-label="Close menu" onClick={() => open(false)}>
            <X />
          </button>
        </div>
        <div className="railLinks">
          <button aria-pressed={tab === 'Dashboard'} onClick={() => go('Dashboard')}>
            <LayoutDashboard />
            Dashboard
          </button>

          <div className="railDivider" />
          {sections.map(({ label, icon: Icon, items }) => (
            <details key={label} open={items.includes(tab) || (label === 'Customers' && !parent)}>
              <summary>
                <Icon />
                {label}
                <ChevronDown />
              </summary>
              {items.map(jump)}
            </details>
          ))}
        </div>
        <a className="siteJump" href="/" target="_blank" rel="noreferrer">
          View website <ArrowUpRight />
        </a>
      </aside>
      <div className="min-w-0">
        <div className="deskBar">
          <button className="narrow" aria-label="Open menu" onClick={() => open(true)}>
            <Menu />
          </button>
          <div
            className="deskSearch"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) set('')
            }}
          >
            <Search size={17} />
            <input
              aria-label="Find a page or organization"
              type="search"
              placeholder="Search workspace"
              value={query}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (found.length) go(found[0])
                  else if (clients.length) go('Organizations', { org: clients[0]._id })
                }
              }}
            />
            {query.trim() && (
              <div className="results panel">
                {found.map(jump)}
                {clients.map((x: Row) => (
                  <button key={x._id} onClick={() => go('Organizations', { org: x._id })}>
                    {x.name} · Organization
                  </button>
                ))}
                {!found.length && !clients.length && <p>No results</p>}
              </div>
            )}
          </div>
          <span className="userName">{user.name || user.role}</span>
          {controls}
        </div>
        <main className="desk">
          <div className="headingLine">
            <div>
              <div className="kicker">{parent?.label || 'Overview'}</div>
              <h2>
                {tab === 'Settings'
                  ? 'Website settings'
                  : parent || pages.includes(tab)
                    ? tab
                    : 'Page unavailable'}
              </h2>
            </div>
            {tab === 'Dashboard' && (
              <button className="btn primary" onClick={() => go('Leads', { add: '1' })}>
                <Plus size={17} />
                Add lead
              </button>
            )}
          </div>
          {!o ? (
            <p>
              {error ? (
                <button onClick={() => refetch()}>Couldn’t load records. Try again</button>
              ) : (
                'Loading workspace…'
              )}
            </p>
          ) : (
            <div key={tab + '-' + org}>
              {!pages.includes(tab) ? (
                <button onClick={() => go('Dashboard')}>Return to dashboard</button>
              ) : (
                <>
                  {commercialTabs.includes(tab) && <Commercial {...props} />}
                  {tab === 'Account' && (
                    <Values data={{ name: user.name, email: user.email, role: user.role }} />
                  )}
                  {tab === 'Dashboard' && admin && (
                    <div className="toolbar">
                      <button className="link" onClick={() => go('Create client')}>
                        Create client
                      </button>
                      <button className="link" onClick={() => go('Billing desk')}>
                        Prepare itemized invoice
                      </button>
                      <button className="link" onClick={() => go('Inbox')}>
                        Review messages
                      </button>
                    </div>
                  )}
                  {['Dashboard', 'Analytics'].includes(tab) && <Dashboard {...props} />}
                  {['Leads', 'Discovery'].includes(tab) && <Leads {...props} />}
                  {['Organizations', 'Contacts'].includes(tab) && <Directory {...props} />}
                  {Object.hasOwn(modules, tab) && <Operations {...props} type={tab} />}
                  {Object.hasOwn(editorialTabs, tab) && (
                    <Editorial type={editorialTabs[tab]} act={act} />
                  )}
                  {needsOrg && (
                    <>
                      <p className="introText">
                        {
                          {
                            'Pricing Intelligence':
                              'Estimate a project, compare scenarios and use a saved estimate to draft a proposal.',
                            Research:
                              'Track paid research and decide when to share progress with your client.',
                            Proposals:
                              'Build a proposal from a saved estimate. Review and approve it before sending.',
                            'Client Portal Management':
                              'Manage account access and choose which PDF documents the client can see.',
                          }[tab]
                        }
                      </p>
                      <OrgPicker
                        o={o}
                        act={act}
                        hint="Create the client here to continue in this workspace."
                      />
                      {!selected && o.organizations.length > 0 && (
                        <div className="panel">
                          <h3>Choose a client</h3>
                          {o.organizations.slice(0, 8).map((r: Row) => (
                            <button
                              className="entry"
                              key={r._id}
                              onClick={() => go(tab, { org: r._id })}
                            >
                              {r.name}
                              <ArrowUpRight size={16} />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {fileTab && selected && (
                    <div className="panel">
                      {admin && (
                        <>
                          <h3>Portal access</h3>
                          {o.users
                            .filter((u: Row) => u.org === org && u.role === 'client')
                            .map((u: Row) => (
                              <p key={u._id}>
                                {u.name} · {u.email} · {u.disabled ? 'Disabled' : 'Enabled'}
                              </p>
                            ))}
                          <button className="link" onClick={() => go('Users', { org })}>
                            Manage client accounts
                          </button>
                          <hr />
                        </>
                      )}
                      <Files
                        act={act}
                        admin={admin}
                        organizations={o.organizations}
                        selectedOrg={org}
                      />
                    </div>
                  )}
                  {pricingTabs.includes(tab) && (!needsOrg || selected) && (
                    <Pricing tab={tab} org={org} act={act} />
                  )}
                  {tab === 'Users' && (
                    <p className="introText">
                      Clients see only their organization’s shared records. After you create an
                      account, ask the user to choose “First sign-in” on the portal to set a
                      password.
                    </p>
                  )}
                  {['Users', 'Settings', 'Proposals'].includes(tab) && o.mailMode === 'local' && (
                    <div className="panel">
                      <b>Local email mode</b>
                      <p>
                        Account links and proposal emails are saved in the server’s .local/mail
                        folder. Recipients won’t receive them until you enable Resend.
                      </p>
                    </div>
                  )}
                  {tab === 'Users' && (
                    <>
                      <form
                        className="panel fields"
                        onSubmit={(e) => {
                          e.preventDefault()
                          const form = e.currentTarget
                          const values = data(form)
                          if (values.role !== 'client') delete values.org
                          void act(async () => {
                            await api('admin/users', values)
                            form.reset()
                            setRole('client')
                          }, 'Account ready. Use the first sign-in link on the login page.')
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
                          <select
                            name="role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                          >
                            {roles.map((r) => (
                              <option key={r}>{r}</option>
                            ))}
                          </select>
                        </label>
                        {role === 'client' && (
                          <label>
                            Organization for client
                            <select name="org" required defaultValue={org}>
                              <option value="">Select</option>
                              {o.organizations.map((r: Row) => (
                                <option key={r._id} value={r._id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        {role === 'client' && !o.organizations.length ? (
                          <button
                            type="button"
                            className="link"
                            onClick={() => go('Organizations', { add: '1' })}
                          >
                            Add an organization first
                          </button>
                        ) : (
                          <button className="btn primary self-end">Create account</button>
                        )}
                      </form>
                      {o.users.map((r: Row) => (
                        <div key={r._id} className="row flex-wrap">
                          <b>{r.name}</b> {r.email} <span className="tag">{r.role}</span>{' '}
                          {o.organizations.find((x: Row) => x._id === r.org)?.name}{' '}
                          {r.disabled ? 'Disabled' : ''}
                          {r._id !== user.id && (
                            <button
                              className="link"
                              onClick={() =>
                                act(() =>
                                  api('admin/users/' + r._id + '/revoke', {
                                    disabled: !r.disabled,
                                  }),
                                )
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
                    <div className="panel">
                      <h3>Access by role</h3>
                      <p>
                        Choose a role when creating a user. The server enforces these permissions.
                      </p>
                      {permissions.error?.message}
                      {permissions.data?.map((r: Row) => (
                        <div className="entry" key={r.name}>
                          <b>{r.name}</b>
                          {r.permissions.join(' · ')}
                        </div>
                      ))}
                      <button className="link" onClick={() => go('Users')}>
                        Manage users
                      </button>
                    </div>
                  )}
                  {tab === 'Audit Logs' && (
                    <div className="panel">
                      {logs.error?.message}
                      {!logs.data?.length && <p>No activity recorded yet.</p>}
                      {logs.data?.map((r: Row) => (
                        <details key={r._id}>
                          <summary>
                            {new Date(r.createdAt).toLocaleString()} · {r.action} ·{' '}
                            {o.users.find((x: Row) => x._id === r.createdBy)?.name || r.createdBy}
                          </summary>
                          {r.detail} · Record {r.target}
                        </details>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
