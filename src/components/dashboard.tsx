import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Calculator,
  FolderPlus,
  ReceiptText,
  Inbox,
  UsersRound,
  Building2,
  FileText,
  BriefcaseBusiness,
  Wallet,
  HandCoins,
} from 'lucide-react'
import { type Row, useResource, Values } from './workspace'
import { DateRange, shortDate, today, useOffice, type OfficeProps } from './office'
import { usd } from '../shared/comparison'
import { pipeline } from '../shared/forms'

const destinations: Record<string, string> = {
  'Active opportunities': 'Opportunities',
  'Proposals outstanding': 'Proposals',
  'Proposal acceptance %': 'Proposals',
  'Active projects': 'Projects',
  'Contracted revenue ($)': 'Contracts',
  'Collected revenue ($)': 'Payments',
  'Monthly recurring revenue ($)': 'Maintenance Agreements',
  'Annual recurring revenue ($)': 'Maintenance Agreements',
  'Estimated gross profit ($)': 'Projects',
  'Actual gross profit ($)': 'Expenses',
  'Average project value ($)': 'Projects',
  'Average sales cycle (days)': 'Leads',
  'Maintenance utilization %': 'Maintenance Agreements',
  'Monthly infrastructure ($)': 'Hosting Accounts',
  'Outstanding invoices ($)': 'Invoices',
}
export function Dashboard({ o, admin }: OfficeProps) {
  const { go, tab } = useOffice()
  const report = tab === 'Analytics'
  const [[since, until], dates] = useState(['', ''])
  const range = '?since=' + since + '&until=' + until
  const metrics = useResource('admin/metrics' + range)
  const filtered = useResource(since || until ? 'admin/overview' + range : '')
  const sales = since || until ? filtered.data : o
  if (metrics.error || filtered.error)
    return (
      <button
        className="link"
        onClick={() => {
          void metrics.refetch()
          if (since || until) void filtered.refetch()
        }}
      >
        Couldn’t load the report. Try again
      </button>
    )
  const total = (stages: string[], field = 'total') =>
    (sales?.metrics || []).reduce(
      (a: number, r: Row) => a + (stages.includes(r._id) ? r[field] : 0),
      0,
    )
  const count = total(pipeline),
    open = pipeline.slice(4, 11)
  const stats = metrics.data?.stats || {}
  const amounts: Record<string, number | null> = {
    'New leads': total(['New']),
    'Total leads': count,
    'Qualified leads': total(['Qualified']),
    'Conversion rate %': count ? (100 * total(['Won'])) / count : null,
    'Open leads': total(open),
    'Pipeline value ($)': total(open, 'value'),
    ...stats,
  }
  const show = (k: string, v: number | null) =>
    v == null ? '—' : k.includes('($)') ? usd(v) : k.includes('%') ? Number(v.toFixed(2)) + '%' : v
  const tasks: Row[] = [
    ...o.followUps.map((r: Row) => ({
      tab: 'Leads',
      id: r._id,
      name: r.company,
      date: r.followUp,
    })),
    ...(metrics.data?.tasks || []),
  ].sort((a, b) => (a.date || today()).localeCompare(b.date || today()))
  const first = !o.organizations.length && !count
  const quick = [
    { title: 'Prepare an estimate', view: 'Pricing Intelligence', icon: Calculator },
    { title: 'Start a project', view: 'Projects', icon: FolderPlus },
    { title: 'Create an invoice', view: 'Invoices', icon: ReceiptText },
    { title: 'Manage portal access', view: 'Client Portal Management', icon: UsersRound },
  ].filter((x) => admin || x.view !== 'Pricing Intelligence')
  if (report)
    return (
      <>
        <p className="introText">
          Filter by record creation date. Profit uses costs and time logged in the same period. A
          dash means there isn’t enough data yet.
        </p>
        <DateRange since={since} until={until} set={(a, b) => dates([a, b])} />
        {!sales || !metrics.data ? (
          <p>Loading figures…</p>
        ) : (
          <>
            <div className="figures">
              {Object.entries(amounts).map(([k, v]) => {
                const view = destinations[k] || 'Leads'
                if (!admin && view === 'Proposals') return null
                const stage =
                  (
                    {
                      'Qualified leads': 'Qualified',
                      'Conversion rate %': 'Won',
                      'New leads': 'New',
                      'Open leads': 'Pipeline',
                      'Pipeline value ($)': 'Pipeline',
                      'Average sales cycle (days)': 'Won',
                    } as Row
                  )[k] || ''
                return (
                  <button
                    className="panel figure"
                    key={k}
                    onClick={() => go(view, view === 'Leads' ? { stage, since, until } : {})}
                  >
                    {k.replace(' ($)', '').replace(' %', '')}
                    <strong>{show(k, v)}</strong>
                  </button>
                )
              })}
            </div>
            <div className="panel">
              <h3>Project performance</h3>
              {!metrics.data.projects.length && (
                <button className="link" onClick={() => go('Projects', { add: '1' })}>
                  Add a project to start tracking costs
                </button>
              )}
              {metrics.data.projects.map(({ project, ...fields }: Row, i: number) => (
                <details key={i}>
                  <summary>
                    {project} · {usd(fields.selling)}
                  </summary>
                  <Values data={fields} />
                </details>
              ))}
            </div>
          </>
        )}
      </>
    )
  return (
    <>
      {first ? (
        <div className="welcome">
          <div className="kicker">Getting started</div>
          <h3>Who are you working with?</h3>
          <p>
            Add a lead for a new inquiry, or start with an organization if you already have a
            client. Both options keep the record private.
          </p>
          <div className="toolbar">
            <button className="btn primary" onClick={() => go('Organizations', { add: '1' })}>
              <Building2 size={17} />
              Add organization
            </button>
            <a className="textAction" href="/start" target="_blank" rel="noreferrer">
              View inquiry form <ArrowUpRight size={16} />
            </a>
          </div>
          <svg className="waves" viewBox="0 0 400 240" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <path
                key={i}
                d={
                  'M0 ' +
                  (248 + i * 7) +
                  ' Q112 ' +
                  (110 + i * 6) +
                  ' 200 ' +
                  (145 + i * 6) +
                  ' T415 ' +
                  (12 + i * 10)
                }
              />
            ))}
          </svg>
        </div>
      ) : (
        <div className="figures priorities">
          {[
            { key: 'New leads', view: 'Leads', icon: UsersRound },
            ...(admin ? [{ key: 'Proposals outstanding', view: 'Proposals', icon: FileText }] : []),
            { key: 'Collected revenue ($)', view: 'Payments', icon: HandCoins },
            { key: 'Active projects', view: 'Projects', icon: BriefcaseBusiness },
            ...[
              'New inquiries',
              'Awaiting response',
              'Critical incidents',
              'Upcoming meetings',
              'Monthly recurring revenue ($)',
              'Estimated gross profit ($)',
              'Unallocated engineering hours',
            ].map((key, i) => ({
              key,
              view: [
                'Leads',
                'Inbox',
                'Inbox',
                'Projects',
                'Maintenance Agreements',
                'Analytics',
                'Time Entries',
              ][i],
              icon: BriefcaseBusiness,
            })),
            { key: 'Outstanding invoices ($)', view: 'Invoices', icon: Wallet },
          ].map(({ key, view, icon: Icon }) => (
            <button
              key={key}
              className="panel figure"
              onClick={() => go(view, key === 'New leads' ? { stage: 'New' } : {})}
            >
              <Icon />
              {key.replace(' ($)', '')}
              <strong>{show(key, amounts[key])}</strong>
            </button>
          ))}
        </div>
      )}
      <div className="homeCols">
        <div className="panel">
          <div className="headingLine">
            <h3>Follow-ups and deadlines</h3>
            <span className="tag">{shortDate(today())}</span>
          </div>
          {!metrics.data ? (
            <p>Checking tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="calm">
              <Inbox />
              <b>You’re caught up</b>
              <p>
                Follow-ups, unpaid invoices, open tickets and upcoming milestones will appear here.
              </p>
            </div>
          ) : (
            tasks.slice(0, 8).map((t, i) => (
              <button
                className="entry"
                key={i}
                onClick={() =>
                  go(t.tab, t.tab === 'Leads' ? { lead: t.id } : { org: t.org, item: t.id })
                }
              >
                <div>
                  <b>{t.name}</b>
                  <small>
                    {t.tab === 'Leads'
                      ? 'Lead follow-up'
                      : t.tab +
                        ' · ' +
                        (o.organizations.find((x: Row) => x._id === t.org)?.name || '')}
                    {t.balance != null ? ' · ' + usd(t.balance) : ''}
                  </small>
                </div>
                <span className={t.date && t.date < today() ? 'tag overdue' : 'tag'}>
                  {t.date ? shortDate(t.date) : t.status || 'Unscheduled'}
                </span>
              </button>
            ))
          )}
        </div>
        <div className="panel">
          <h3>Quick actions</h3>
          {quick.map(({ title, view, icon: Icon }) => (
            <button key={title} className="entry" onClick={() => go(view, { add: '1' })}>
              <Icon />
              {title}
              <ArrowRight />
            </button>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="headingLine">
          <h3>Recent leads</h3>
          <button className="link" onClick={() => go('Leads')}>
            View leads <ArrowRight />
          </button>
        </div>
        {!o.leads.length ? (
          <div className="entry">
            <ClipboardList />
            <p>New inquiries arrive here when someone submits the discovery form.</p>
            <button className="link" onClick={() => go('Leads', { add: '1' })}>
              Enter manually
            </button>
          </div>
        ) : (
          o.leads.slice(0, 5).map((r: Row) => (
            <button key={r._id} className="entry" onClick={() => go('Leads', { lead: r._id })}>
              <div>
                <b>{r.company}</b>
                <small>{r.name}</small>
              </div>
              <span className="tag">{r.stage}</span>
              {usd(r.value)}
              <ArrowRight />
            </button>
          ))
        )}
      </div>
      <div className="toolbar">
        <button className="link" onClick={() => go('Analytics')}>
          <HandCoins size={16} />
          View financial and sales reports
        </button>
      </div>
    </>
  )
}
