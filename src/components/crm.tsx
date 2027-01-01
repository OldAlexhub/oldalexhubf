import { useState } from 'react'
import { Plus, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { pipeline, formFields } from '../shared/forms'
import { usd } from '../shared/comparison'
import { useResource, Values, data, type Action, type Row } from './workspace'
import { Files } from './portal'
import { useOffice, OrgPicker, DateRange, shortDate, type OfficeProps } from './office'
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
function LeadEditor({ lead, users, act }: { lead: Row; users: Row[]; act: Action }) {
  const path = 'admin/leads/' + lead._id
  const { data: info } = useResource(path)
  const [invitation, saveLink] = useState<{ path: string; url: string }>()
  return (
    <div className="panel space-y-4">
      <h3>{lead.company}</h3>
      <p>
        {lead.name} ·{' '}
        <a className="link inline-flex" href={'mailto:' + lead.email}>
          {lead.email}
        </a>
      </p>
      {info?.lead?.inquiry && (
        <details open={!info.discovery}>
          <summary>Initial inquiry</summary>
          <Values
            data={Object.fromEntries(
              Object.entries(info.lead.inquiry).filter(
                ([key, v]) => v && !['consent', 'fax', 'company', 'name', 'email'].includes(key),
              ),
            )}
          />
        </details>
      )}
      {info &&
        !info.discovery &&
        ['Qualified', 'Discovery Scheduled'].includes(lead.stage) &&
        !lead.archived && (
          <div>
            <button
              className="link"
              onClick={() =>
                act(async () => {
                  const { key } = await api(path + '/discovery', {})
                  saveLink({ path, url: location.origin + '/discovery#invite=' + key })
                }, 'Discovery link created')
              }
            >
              Create discovery link
            </button>
            {invitation?.path === path && (
              <label>
                Private link for {lead.email} · Single use, expires in 7 days. Creating a new link
                replaces this one.
                <input value={invitation.url} readOnly onFocus={(e) => e.target.select()} />
              </label>
            )}
          </div>
        )}
      {info?.discovery && (
        <details open>
          <summary>Discovery answers</summary>
          <Values
            data={Object.fromEntries(
              formFields
                .flatMap((group) => Object.entries(group))
                .filter(([k]) => info.discovery.answers[k])
                .map(([k, title]) => [title, info.discovery.answers[k]]),
            )}
          />
        </details>
      )}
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
      <details>
        <summary>Attachments</summary>
        <Files lead={lead} admin={false} organizations={[]} act={act} />
      </details>
      {info && (
        <>
          <details>
            <summary>Status history</summary>
            {lead.history.map((h: Row, i: number) => (
              <p key={i}>
                {shortDate(h.at)} · {h.stage}
              </p>
            ))}
          </details>
          {[...info.activity, ...info.email].map((item: Row) => (
            <p key={item._id}>
              {shortDate(item.createdAt)} · {item.kind || item.status} · {item.body || item.subject}
            </p>
          ))}
        </>
      )}
    </div>
  )
}

function PersonFields({ person }: { person?: Row }) {
  return (
    <div className="fields">
      <label>
        Contact name
        <input name="name" maxLength={160} required defaultValue={person?.name} />
      </label>
      <label>
        Business email
        <input name="email" type="email" maxLength={254} required defaultValue={person?.email} />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" maxLength={64} defaultValue={person?.phone} />
      </label>
      <label>
        Job title
        <input name="title" maxLength={160} defaultValue={person?.title} />
      </label>
    </div>
  )
}

function NewLead({ o, act }: OfficeProps) {
  const { org, params, go } = useOffice()
  const [company, choose] = useState(org)
  const person = o.contacts.find((r: Row) => r._id === params.get('contact') && r.org === company)
  return (
    <form
      className="panel space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        const fields = data(e.currentTarget)
        void act(async () => {
          const result = await api('admin/leads', {
            ...fields,
            org: company || undefined,
            value: Number(fields.value),
          })
          go('Leads', { lead: result.id }, true)
        }, 'Lead and contact saved')
      }}
    >
      <h3>New lead</h3>
      <p>
        For phone calls, referrals and direct inquiries. This saves the contact privately and
        assigns the lead to you. No email is sent.
      </p>
      {!!o.organizations.length && (
        <label>
          Organization
          <select value={company} onChange={(e) => choose(e.target.value)}>
            <option value="">New organization</option>
            {o.organizations.map((r: Row) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {!company && (
        <label>
          Company name
          <input name="company" maxLength={160} required />
        </label>
      )}
      <PersonFields key={company} person={person} />
      <div className="fields">
        <label>
          Stage
          <select name="stage">
            {pipeline.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Opportunity value ($)
          <input
            name="value"
            type="number"
            min="0"
            step=".01"
            max="1000000000"
            placeholder="0.00"
          />
        </label>
        <label>
          Follow-up date
          <input type="date" name="followUp" />
        </label>
      </div>
      <label>
        Private note
        <textarea
          name="note"
          maxLength={4000}
          placeholder="What do they need? What did you agree to do next?"
        />
      </label>
      <div className="toolbar">
        <button className="btn primary">Save lead</button>
        <button type="button" onClick={() => go('Leads')}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export function Leads(props: OfficeProps) {
  const { o, act, admin } = props
  const { go, params, tab, org } = useOffice()
  const active = params.get('lead') || ''
  const discovery = tab === 'Discovery'
  const [page, paginate] = useState(1),
    [search, query] = useState(''),
    [stage, filter] = useState(params.get('stage') || ''),
    [board, toggle] = useState(false)
  const [[since, until], dates] = useState([params.get('since') || '', params.get('until') || ''])
  const base = new URLSearchParams({
    stage,
    q: search,
    org,
    since,
    until,
    discovery: discovery ? '1' : '0',
  })
  const url = 'admin/overview?' + base
  const list = useResource(active || params.has('add') ? '' : url + '&page=' + page)
  const details = useResource(active ? 'admin/leads/' + active : '')
  const rows: Row[] = list.data?.leads || []
  const total = list.data?.metrics.reduce((n: number, r: Row) => n + r.total, 0) || 0
  if (params.has('add')) return <NewLead {...props} />
  if (active)
    return (
      <>
        <div className="toolbar">
          <button className="link" onClick={() => go(tab, { org })}>
            ← Back to {tab.toLowerCase()}
          </button>
          {details.data && (
            <>
              {admin && (
                <button
                  className="btn outlineBtn"
                  onClick={() => go('Pricing Intelligence', { org: details.data.lead.org })}
                >
                  Prepare estimate
                </button>
              )}
              <button
                className="btn outlineBtn"
                onClick={() => go('Projects', { org: details.data.lead.org, add: '1' })}
              >
                Start project
              </button>
              <button
                className="link"
                onClick={() => go('Organizations', { org: details.data.lead.org })}
              >
                Client details
              </button>
            </>
          )}
        </div>
        {details.data ? (
          <LeadEditor key={active} lead={details.data.lead} users={o.users} act={act} />
        ) : (
          <p>{details.error?.message || 'Loading lead…'}</p>
        )}
      </>
    )
  const open = (lead: string) => go(tab, { lead, org })
  const narrowing = !!(stage || since || until || search || org)
  return (
    <>
      <div className="toolbar">
        {discovery ? (
          <a href="/discovery" target="_blank" rel="noreferrer" className="btn primary">
            Open discovery form
          </a>
        ) : (
          <button className="btn primary" onClick={() => go('Leads', { add: '1', org })}>
            <Plus size={16} />
            Add lead
          </button>
        )}
        {!discovery && (
          <button className="link" onClick={() => go('Discovery')}>
            View submissions
          </button>
        )}
        {org && <button onClick={() => go(tab)}>All organizations</button>}
      </div>
      {(!!o.leads.length || narrowing) && (
        <div className="toolbar">
          <label>
            Search
            <input
              type="search"
              value={search}
              maxLength={160}
              placeholder="Company, name, email or tag"
              onChange={(e) => {
                query(e.target.value)
                paginate(1)
              }}
            />
          </label>
          <label>
            Status
            <select
              value={stage}
              onChange={(e) => {
                filter(e.target.value)
                paginate(1)
              }}
            >
              <option value="">All stages</option>
              <option value="Pipeline">Qualified to negotiation</option>
              {pipeline.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <DateRange
            since={since}
            until={until}
            set={(a, b) => {
              dates([a, b])
              paginate(1)
            }}
          />
        </div>
      )}
      {list.error ? (
        <p>{list.error.message}</p>
      ) : !list.data ? (
        <p>Loading leads…</p>
      ) : !rows.length ? (
        <div className="panel">
          <h3>
            {narrowing
              ? 'No matches'
              : discovery
                ? 'Waiting for your first submission'
                : 'Add a lead to start your pipeline'}
          </h3>
          {narrowing ? (
            <button
              className="link"
              onClick={() => {
                query('')
                filter('')
                dates(['', ''])
                paginate(1)
                go(tab)
              }}
            >
              Clear filters
            </button>
          ) : (
            <p>
              {discovery
                ? 'Share the form with a prospect. Their answers, contact information and company will appear together here.'
                : 'Record a call or referral above, or share the discovery form to collect project details directly from your prospect.'}
            </p>
          )}
          {!narrowing && (
            <button
              className="link"
              onClick={() =>
                act(
                  () => navigator.clipboard.writeText(location.origin + '/start'),
                  'Discovery link copied',
                )
              }
            >
              Copy discovery link
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="toolbar">
            <button className="link" onClick={() => toggle(!board)}>
              {board ? 'Table' : 'Kanban'}
            </button>
            <button
              onClick={() =>
                act(async () => {
                  const all = []
                  for (let i = 1; i <= Math.ceil(total / 100); i++)
                    all.push(...(await api(url + '&page=' + i)).leads)
                  exportCsv(all)
                }, 'CSV ready')
              }
            >
              Export filtered CSV
            </button>
            {total > 100 && (
              <>
                <button disabled={page === 1} onClick={() => paginate(page - 1)}>
                  Previous
                </button>
                Page {page}
                <button disabled={page * 100 >= total} onClick={() => paginate(page + 1)}>
                  Next
                </button>
              </>
            )}
          </div>
          {board ? (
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
                        onClick={() => open(r._id)}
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
            <div className="panel overflow-auto">
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Stage</th>
                    <th>Value</th>
                    <th>Follow-up</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <button className="link" onClick={() => open(r._id)}>
                          {r.company}
                        </button>
                        <small>{r.name}</small>
                      </td>
                      <td>{r.stage}</td>
                      <td>{usd(r.value)}</td>
                      <td>{shortDate(r.followUp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}

export function Directory({ o, act, admin }: OfficeProps) {
  const { go, params, tab, org } = useOffice()
  const [search, set] = useState('')
  const contacts = tab === 'Contacts'
  const selected = o.organizations.find((x: Row) => x._id === org)
  const edit = o.contacts.find((x: Row) => x._id === params.get('contact') && x.org === org)
  const matches = (s: string) => s.toLowerCase().includes(search.toLowerCase().trim())
  if (!contacts && selected)
    return (
      <>
        <button className="link" onClick={() => go(tab)}>
          ← All organizations
        </button>
        <div className="panel">
          <h3>{selected.name}</h3>
          <div className="toolbar">
            {[
              'Leads',
              ...(admin ? ['Pricing Intelligence', 'Proposals'] : []),
              'Projects',
              'Invoices',
              'Support Tickets',
              'Client Portal Management',
            ].map((t) => (
              <button className="btn outlineBtn" key={t} onClick={() => go(t, { org })}>
                {t}
                <ArrowRight size={14} />
              </button>
            ))}
          </div>
          <h3>People</h3>
          {o.contacts
            .filter((r: Row) => r.org === org)
            .map((r: Row) => (
              <button
                className="entry"
                key={r._id}
                onClick={() => go('Contacts', { org, contact: r._id })}
              >
                <b>{r.name}</b>
                {r.email}
                <ArrowRight />
              </button>
            ))}
          <button className="link" onClick={() => go('Contacts', { org, add: '1' })}>
            Add contact
          </button>
        </div>
      </>
    )
  const entries: Row[] = (contacts ? o.contacts : o.organizations).filter(
    (r: Row) =>
      (!contacts || !org || r.org === org) && matches([r.name, r.email, r.phone].join(' ')),
  )
  return (
    <>
      {contacts ? (
        <OrgPicker
          all
          o={o}
          act={act}
          hint="Add the business this person belongs to, then enter their contact information."
        />
      ) : (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const values = data(e.currentTarget)
            void act(async () => {
              const result = await api('admin/organizations', values)
              go(tab, { org: result._id }, true)
            }, 'Organization created')
          }}
        >
          <div className="toolbar">
            <label>
              Organization name
              <input name="name" required maxLength={160} />
            </label>
            <button className="btn primary">Add organization</button>
          </div>
        </form>
      )}
      {contacts && selected && (
        <form
          key={edit?._id || 'new'}
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget,
              fields = data(form)
            void act(async () => {
              await api(
                'admin/contacts' + (edit ? '/' + edit._id : ''),
                { ...fields, org },
                edit ? 'PATCH' : 'POST',
              )
              form.reset()
              go(tab, { org }, true)
            }, 'Contact saved')
          }}
        >
          <h3>
            {edit ? 'Edit contact' : 'New contact'} · {selected.name}
          </h3>
          <PersonFields person={edit} />
          <div className="toolbar">
            <button className="btn primary">Save contact</button>
            {edit && (
              <button type="button" onClick={() => go(tab, { org })}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
      {contacts && !org && !!o.organizations.length && (
        <p>Select an organization above to add a contact.</p>
      )}
      {!!o.organizations.length && (
        <div className="panel">
          <input
            type="search"
            aria-label={'Find ' + tab}
            placeholder={'Find ' + tab.toLowerCase()}
            value={search}
            onChange={(e) => set(e.target.value)}
          />
          {!entries.length && <p>{search ? 'No matches.' : 'No contacts yet.'}</p>}
          {entries.map((r) =>
            contacts ? (
              <div key={r._id} className="entry">
                <div>
                  <b>{r.name}</b>
                  <small>
                    {r.title} · {o.organizations.find((x: Row) => x._id === r.org)?.name}
                  </small>
                  <a href={'mailto:' + r.email}>{r.email}</a> {r.phone}
                </div>
                <button className="link" onClick={() => go(tab, { org: r.org, contact: r._id })}>
                  Edit contact
                </button>
                <button
                  className="link"
                  onClick={() => go('Leads', { org: r.org, contact: r._id, add: '1' })}
                >
                  New lead
                </button>
              </div>
            ) : (
              <button className="entry" key={r._id} onClick={() => go(tab, { org: r._id })}>
                <b>{r.name}</b>
                <small>{o.contacts.filter((x: Row) => x.org === r._id).length} contacts</small>
                <ArrowRight />
              </button>
            ),
          )}
        </div>
      )}
    </>
  )
}
