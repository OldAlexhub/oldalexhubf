import { useState } from 'react'
import { data, useResource, Values, type Action, type Row } from './workspace'
import { api } from '../lib/api'
import { useOffice, OrgPicker, type OfficeProps } from './office'
import { Portal } from './portal'
import { Thread } from './Thread'
import { usd } from '../shared/comparison'
const field = (k: string, label: string, v: any = '', type = 'text', required = false) => (
  <label key={k}>
    {label}
    <input
      type={type}
      name={k}
      defaultValue={v}
      required={required}
      step={type === 'number' ? '0.01' : undefined}
      min={type === 'number' ? 0 : undefined}
    />
  </label>
)
const amount = (name: string, label: string, value = 0) => field(name, label, value, 'number', true)
const select = (name: string, label: string, options: string[], numeric = false) => (
  <label>
    {label}
    <select name={name}>
      {options.map((x, i) => (
        <option key={x} value={numeric ? i : x}>
          {x}
        </option>
      ))}
    </select>
  </label>
)
const convert = (v: Row, keys: string[]) =>
  Object.fromEntries(
    Object.entries(v).map(([k, val]) => [k, keys.includes(k) ? Number(val) : val || undefined]),
  )
const btn = (label: string, fn: () => void) => (
  <button type="button" className="link" key={label} onClick={fn}>
    {label}
  </button>
)
export const commercialTabs = [
  'Customer profile',
  'Create client',
  'Preview client portal',
  'Inbox',
  'Commercial settings',
  'Billing desk',
]
export function Commercial({ o, admin, act }: OfficeProps) {
  const { tab, org, go } = useOffice()
  const c = useResource(admin ? 'admin/commercial' : '').data
  const customer = o.organizations.find((r: Row) => r._id === org)
  const lead = o.leads.find((r: Row) => r.org === org)
  const pricing = useResource(
    admin && (tab === 'Create client' || tab === 'Customer profile') ? 'admin/pricing' : '',
  ).data
  const inbox = useResource(tab === 'Inbox' ? 'admin/inbox' : '').data
  const files = useResource(tab === 'Inbox' && org ? 'admin/files?org=' + org : '').data
  const projects = useResource(org ? 'admin/records/Projects?org=' + org : '').data
  const [preview, choose] = useState(0)
  if (tab === 'Commercial settings' && admin && c)
    return (
      <>
        <div className="panel">
          <h3>Integrations</h3>
          <p>
            {c.stripe.enabled
              ? 'Stripe configured in ' + c.stripe.mode + ' mode'
              : 'Stripe payments disabled or missing credentials.'}{' '}
            Billing jobs {c.jobs ? 'on' : 'off'}. Email mode · {o.mailMode}. Pricing version{' '}
            {c.version} · {c.release ? 'Feature catalog' : 'Legacy, review required'}.
          </p>
          {btn('Review pricing and features', () => go('Pricing policies'))}
          <details>
            <summary>Service hours, monitoring targets, reminders and benchmarks</summary>
            <Settings s={c.settings} act={act} />
          </details>
          <details>
            <summary>Preview emails</summary>
            <p>Sample messages with illustrative details. Links are disabled.</p>
            <select aria-label="Template" onChange={(e) => choose(+e.target.value)}>
              {c.templates.map((x: Row, i: number) => (
                <option key={i} value={i}>
                  {x.name}
                </option>
              ))}
            </select>
            <iframe
              className="w-full"
              height={420}
              title="Email preview"
              sandbox=""
              srcDoc={c.templates[preview].html}
            />
          </details>
        </div>
      </>
    )
  return (
    <>
      <OrgPicker all o={o} act={act} hint="Choose a customer." />
      {tab === 'Customer profile' &&
        (!customer ? (
          o.organizations.map((x: Row) => (
            <button className="entry" key={x._id} onClick={() => go(tab, { org: x._id })}>
              {x.name} →
            </button>
          ))
        ) : (
          <article className="panel">
            <h3>{customer.name}</h3>
            {o.contacts
              .filter((x: Row) => x.org === org)
              .map((x: Row) => (
                <p key={x._id}>
                  {x.name} · {x.email} · {x.phone}
                </p>
              ))}
            {lead && (
              <>
                <p>
                  {lead.stage} · {lead.inquiry?.review}
                </p>
                <p>{lead.inquiry?.problem}</p>
              </>
            )}
            {admin && lead?.inquiry?.pricing?.release && (
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault()
                  const v = data(e.currentTarget)
                  void act(async () => {
                    const result = await api('admin/estimate/inquiry/' + lead._id, {
                      research: v.research || undefined,
                      confirm: true,
                    })
                    go('Proposals', { org, related: result.id })
                  }, 'Estimate prepared for proposal review.')
                }}
              >
                <h4>
                  {lead.inquiry.pricing.reference} · {lead.inquiry.pricing.classification}
                </h4>
                <p>
                  {lead.inquiry.pricing.solution} ·{' '}
                  {lead.inquiry.pricing.options[lead.inquiry.pricing.selection.plan].name}
                </p>
                <p>
                  {lead.inquiry.pricing.gross == null
                    ? 'Assessment required'
                    : usd(lead.inquiry.pricing.gross) +
                      ' before discount of ' +
                      usd(lead.inquiry.pricing.discount)}
                </p>
                <p>
                  Included ·{' '}
                  {lead.inquiry.pricing.release.items
                    .map((v: Row) => v.name + ' × ' + v.count)
                    .join(', ')}
                </p>
                <p>
                  Outside this estimate ·{' '}
                  {[
                    ...lead.inquiry.pricing.release.deferred,
                    ...lead.inquiry.pricing.release.review,
                  ].join(', ') || 'None listed'}
                </p>
                <label>
                  Verified research payment
                  <select name="research">
                    <option value="">No credit</option>
                    {pricing?.research
                      .filter((x: Row) => x.org === org)
                      .map((x: Row) => (
                        <option key={x._id} value={x._id}>
                          {x.name} · {usd(x.paid)}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="block">
                  <input type="checkbox" required /> I verified eligibility, scope, pricing,
                  capacity and agreement terms.
                </label>
                {lead.inquiry.pricing.preview ? (
                  <p>Preview only. Publish reviewed pricing before creating an estimate.</p>
                ) : (
                  <button className="btn primary">Prepare estimate</button>
                )}
              </form>
            )}
            {projects?.map((x: Row) => (
              <p key={x._id}>
                {x.name} · {x.fields.progress}%
              </p>
            ))}
            <div className="flex flex-wrap gap-4">
              {[
                'Leads',
                'Contacts',
                'Discovery',
                'Inbox',
                'Projects',
                ...(admin
                  ? [
                      'Create client',
                      'Research',
                      'Pricing Intelligence',
                      'Proposals',
                      'Billing desk',
                      'Preview client portal',
                      'Client Portal Management',
                    ]
                  : []),
              ].map((t) => btn(t, () => go(t, { org })))}
            </div>
            {admin &&
              o.users
                .filter((v: Row) => v.org === org)
                .map((x: Row) => (
                  <p key={x._id}>
                    {x.email}{' '}
                    {x.disabled
                      ? 'Access revoked'
                      : x.activated
                        ? 'Active'
                        : btn('Send invitation', () => act(() => api('admin/invite/' + x._id, {})))}
                  </p>
                ))}
          </article>
        ))}
      {tab === 'Preview client portal' && org && admin && <Portal previewOrg={org} act={act} />}
      {tab === 'Create client' && admin && c && (
        <form
          key={org}
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const v = data(e.currentTarget)
            void act(async () => {
              const result = await api('admin/onboard', {
                ...convert(v, [
                  'price',
                  'discount',
                  'monthly',
                  'included',
                  'tier',
                  'plan',
                  'terms',
                ]),
                org: org || undefined,
                approved: v.approved === 'on',
                contract: v.contract === 'on',
              })
              go('Customer profile', { org: result.org })
            }, 'Client created. Check invitation status in Messages.')
          }}
        >
          <h3>{lead ? 'Convert inquiry' : 'Create client'}</h3>
          <p>
            Select an existing organization above or enter a new company. Confirm contracted terms
            before sending the invitation.
          </p>
          <div className="fields">
            {field('company', 'Organization name', customer?.name, 'text', true)}
            {field('name', 'Contact name', lead?.name, 'text', true)}
            {field('email', 'Email', lead?.email, 'email', true)}
            {field('phone', 'Phone', lead?.inquiry?.phone)}
            {field('project', 'Project name', '', 'text', true)}
            {select('tier', 'Company tier', pricing?.tiers || [], true)}
            {select('plan', 'Ownership', c.ownership, true)}
            {amount('price', 'Agreed development ($)')}
            {amount('discount', 'Development discount ($)')}
            <label>
              Accepted proposal and verified research
              <select name="proposal">
                <option value="">No research credit</option>
                {pricing?.proposals
                  .filter((x: Row) => x.org === org && x.status === 'Accepted')
                  .map((x: Row) => (
                    <option key={x._id} value={x._id}>
                      {x.number} · {x.content['Research credit']}
                    </option>
                  ))}
              </select>
            </label>
            {amount('monthly', 'Monthly service ($)')}
            {amount('included', 'Included hours')}
            {field('start', 'Agreed start', '', 'date', true)}
            {field('billing', 'First billing date (defaults to day 61)', '', 'date')}
            {amount('terms', 'Days to pay')}
          </div>
          <label className="block">
            <input type="checkbox" name="contract" /> Qualifying 12-month agreement
          </label>
          <label className="block">
            <input name="approved" type="checkbox" required /> I verified eligibility, signed scope,
            architecture, initial payment, access, profitability and capacity.
          </label>
          <button className="btn primary">Create client and send invitation</button>
        </form>
      )}
      {tab === 'Inbox' && (
        <>
          {admin && c?.failed.length > 0 && (
            <details className="panel">
              <summary>Failed mail · {c.failed.length}</summary>
              {c.failed.map((n: Row) => (
                <div key={n._id}>
                  {n.subject} · {n.to} · {n.attempts} attempts{' '}
                  {btn('Retry', () => act(() => api('admin/retry/' + n._id, {})))}
                </div>
              ))}
            </details>
          )}
          {inbox
            ?.filter((x: Row) => !org || x.org === org)
            .map((x: Row) => (
              <div key={x._id}>
                {btn(o.organizations.find((y: Row) => y._id === x.org)?.name || 'Customer', () =>
                  go('Inbox', { org: x.org }),
                )}
                <Thread
                  r={{ ...x, ...x.fields, id: x._id }}
                  admin
                  act={act}
                  names={c?.names}
                  files={files?.filter((y: Row) => y.shared)}
                />
              </div>
            ))}
          {!inbox?.length && <p>No shared conversations.</p>}
        </>
      )}
      {tab === 'Billing desk' && org && admin && (
        <Issue projects={projects || []} org={org} act={act} />
      )}
    </>
  )
}
function Issue({ org, projects, act }: { org: string; projects: Row[]; act: Action }) {
  const [n, count] = useState(1),
    [key, reset] = useState(() => crypto.randomUUID())
  const { go } = useOffice()
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault()
        const v = data(e.currentTarget)
        void act(async () => {
          const result = await api('admin/issue', {
            ...convert(v, ['tax', 'discount', 'credit']),
            org,
            key,
            draft: v.draft === 'on',
            items: Array.from({ length: n }, (_, i) => ({
              name: v['line' + i],
              qty: +v['qty' + i],
              rate: +v['rate' + i],
            })),
          })
          reset(crypto.randomUUID())
          go('Invoices', { org, item: result.id })
        })
      }}
    >
      <h3>Prepare invoice</h3>
      <label>
        Project
        <select required name="project">
          {projects.map((x) => (
            <option value={x._id} key={x._id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {select('type', 'Invoice type', [
        'Research',
        'Additional development',
        'Authorized expenses',
        'Custom',
      ])}
      {Array.from({ length: n }, (_, i) => (
        <div className="fields" key={i}>
          {field('line' + i, 'Line item', '', 'text', true)}
          {amount('qty' + i, 'Quantity', 1)}
          {amount('rate' + i, 'Unit price ($)')}
        </div>
      ))}
      {btn('Add line', () => count(n + 1))}
      {n > 1 && btn('Remove last line', () => count(n - 1))}
      <div className="fields">
        {amount('discount', 'Discount ($)')}
        {amount('tax', 'Tax (%)')}
        {field('due', 'Due date', '', 'date', true)}
      </div>
      <label>
        <input type="checkbox" name="draft" defaultChecked /> Save draft. Uncheck to issue and
        email.
      </label>
      <button className="btn primary">Save billing document</button>
    </form>
  )
}
export function RecordTools({ r, type, act }: { r: Row; type: string; act: Action }) {
  const v = r.fields
  const run = (path: string, values: Row = {}) =>
    act(() => api('admin/' + path + '/' + r._id, values))
  if (type === 'Milestones' && v.status !== 'Complete')
    return btn('Confirm milestone and issue invoice', () => {
      if (confirm('Confirm this milestone and issue any amount due?')) void run('milestone')
    })
  if (type === 'Maintenance Agreements')
    return (
      <div className="flex gap-3">
        {['Active', 'Paused', 'Closed'].map((status) =>
          btn(status, () => run('agreement', { status })),
        )}
      </div>
    )
  if (type === 'Payments')
    return (
      <>
        <Values data={v} />
        {v.provider === 'Stripe' &&
          v.amount > 0 &&
          btn('Request Stripe refund', () => {
            const amount = Number(prompt('Refund amount in USD'))
            if (amount > 0 && confirm('Refund ' + usd(amount) + ' through Stripe?'))
              void run('refund', { amount })
          })}
      </>
    )
  if (type === 'Invoices')
    return (
      <>
        <p>
          {r.number} · {r.status}
        </p>
        <a className="link" href={'/api/billing/' + r._id + '/pdf'}>
          Download PDF
        </a>
        {r.billing?.intent && btn('Reconcile checkout', () => run('reconcile'))}
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault()
            const values = convert(data(e.currentTarget), ['amount'])
            if (confirm('Apply ' + values.action + ' to ' + r.name + '?'))
              void run('invoice', values)
          }}
        >
          {select(
            'action',
            'Billing action',
            r.status === 'Draft'
              ? ['Issue', 'Cancel']
              : ['Payment', 'Credit note', 'Cancel', 'Manual refund'],
          )}
          {amount('amount', 'Amount ($)')}
          {field('reason', 'Reason')}
          {field('payment', 'Manual refund payment ID')}
          <button className="btn primary">Apply billing action</button>
        </form>
      </>
    )
  if (type === 'Projects')
    return (
      <details>
        <summary>Progress, delivery and reporting</summary>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault()
            const x = convert(data(e.currentTarget), ['progress', 'availability'])
            void run('project', {
              ...x,
              availability: x.availability || undefined,
              meeting: x.meeting ? new Date(x.meeting).toISOString() : undefined,
              update: x.update || '',
              delay: x.delay || '',
            })
          }}
        >
          {amount('progress', 'Actual progress (%)', v.progress)}
          {field('update', 'Weekly customer update')}
          {field('delay', 'Customer delays and external dependencies', v.delay)}
          {field('meeting', 'Upcoming meeting', '', 'datetime-local')}
          {field('acceptance', 'Actual production acceptance', v.acceptance, 'date')}
          {field('repository', 'Approved repository', v.repository, 'url')}
          {field('period', 'Report period', '', 'month')}
          {field('availability', 'Verified availability (%)', '', 'number')}
          {field('improvements', 'Verified improvements')}
          {field('recommendations', 'Recommendations')}
          <button className="btn primary">Publish update</button>
        </form>
      </details>
    )
  return null
}
function Settings({ s, act }: { s: Row; act: Action }) {
  const list = (text: string) =>
    text
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
  const source = (prefix: string, v: Row) => (
    <div className="fields">
      {field(prefix + 'period', 'Reporting period', v.period, 'text', true)}
      {field(prefix + 'url', 'Source', v.url, 'url', true)}
      {field(prefix + 'reviewed', 'Reviewed on', v.reviewed, 'date', true)}
    </div>
  )
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        const f = data(e.currentTarget)
        const read = (p: string) => ({
          period: f[p + 'period'],
          url: f[p + 'url'],
          reviewed: f[p + 'reviewed'],
        })
        const targets = (p: string) => [0, 1, 2, 3].map((i) => +f[p + i])
        void act(() =>
          api('admin/commercial', {
            ...convert(f, [
              'open',
              'close',
              'capacity',
              'monitorMinutes',
              'backupDays',
              'availability',
              'escalate',
            ]),
            verified: !!f.verified,
            operationalReview: !!f.operationalReview,
            holidays: list(f.holidays),
            reminders: list(f.reminders).map(Number),
            response: targets('response'),
            resolution: targets('resolution'),
            benchmarks: {
              jobs: s.benchmarks.jobs.map((job: Row, i: number) => ({
                ...read('job' + i),
                name: job.name,
                hourly: +f['hourly' + i],
                annual: +f['annual' + i],
              })),
              benefits: { ...read('benefits'), share: +f.share },
            },
          }),
        )
      }}
    >
      <h4>Business hours and capacity</h4>
      <div className="fields">
        {field('zone', 'Time zone', s.zone, 'text', true)}
        {amount('open', 'Opening hour (0–23)', s.open)}
        {amount('close', 'Closing hour (1–24)', s.close)}
        {amount('capacity', 'Monthly engineering hours', s.capacity)}
      </div>
      {field('holidays', 'Holidays (YYYY-MM-DD, separated by commas)', s.holidays.join(', '))}
      <p>P1 and P2 use elapsed minutes. P3 and P4 use business minutes.</p>
      {s.response.map((r: number, i: number) => (
        <div key={i} className="fields">
          {amount('response' + i, 'P' + (i + 1) + ' response (min)', r)}
          {amount('resolution' + i, 'P' + (i + 1) + ' resolution (min)', s.resolution[i])}
        </div>
      ))}
      {amount('escalate', 'Alert before response deadline (min)', s.escalate)}
      <label>
        <input type="checkbox" name="verified" defaultChecked={s.verified} /> Coverage verified.
        Publish response targets.
      </label>
      <h4>Operations</h4>
      <div className="fields">
        {amount('availability', 'Availability target (%)', s.availability)}
        {amount('monitorMinutes', 'Monitoring interval (min)', s.monitorMinutes)}
        {amount('backupDays', 'Backup retention (days)', s.backupDays)}
      </div>
      <label>
        <input type="checkbox" name="operationalReview" defaultChecked={s.operationalReview} />{' '}
        Infrastructure verified. Publish targets.
      </label>
      {field(
        'reminders',
        'Invoice reminders in days from due date (negative means before)',
        s.reminders.join(', '),
      )}
      <details>
        <summary>Financial benchmarks</summary>
        {s.benchmarks.jobs.map((job: Row, i: number) => (
          <fieldset key={i}>
            <legend>{job.name}</legend>
            <div className="fields">
              {amount('hourly' + i, 'Hourly ($)', job.hourly)}
              {amount('annual' + i, 'Annual ($)', job.annual)}
            </div>
            {source('job' + i, job)}
          </fieldset>
        ))}
        {amount('share', 'Benefits share of total compensation (%)', s.benchmarks.benefits.share)}
        {source('benefits', s.benchmarks.benefits)}
      </details>
      <button className="btn primary">Save reviewed settings</button>
    </form>
  )
}
