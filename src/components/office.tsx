import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { api } from '../lib/api'
import type { Action, Row } from './workspace'

export function useOffice() {
  const [params, navigate] = useSearchParams()
  const tab = params.get('view') || 'Dashboard'
  const org = params.get('org') || ''
  function go(view: string, extra: Record<string, string> = {}, replace = false) {
    const next = new URLSearchParams(view === 'Dashboard' ? {} : { view })
    for (const [k, v] of Object.entries(extra)) if (v) next.set(k, v)
    navigate(next, { replace })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return { tab, params, org, go }
}
export const shortDate = (s?: string) =>
  s
    ? new Date(s.length === 10 ? s + 'T12:00:00' : s).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—'
export const today = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export type OfficeProps = { o: Row; act: Action; admin: boolean }

export function OrgPicker({
  o,
  act,
  all = false,
  hint = '',
}: {
  o: Row
  act: Action
  all?: boolean
  hint?: string
}) {
  const { params, go, tab, org } = useOffice()
  const [adding, set] = useState(false)
  const empty = !o.organizations.length
  function choose(id: string) {
    go(tab, { org: id, add: params.get('add') || '' })
  }
  return (
    <div className="orgPicker">
      {!empty && (
        <div className="toolbar">
          <label>
            Organization
            <select value={org} onChange={(e) => choose(e.target.value)}>
              <option value="">{all ? 'All organizations' : 'Select organization'}</option>
              {o.organizations.map((x: Row) => (
                <option key={x._id} value={x._id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <button className="link" onClick={() => set(!adding)}>
            <Plus size={16} /> New organization
          </button>
        </div>
      )}
      {(empty || adding) && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const name = new FormData(e.currentTarget).get('organization')
            void act(async () => {
              const x = await api('admin/organizations', { name })
              set(false)
              choose(x._id)
            }, 'Organization created')
          }}
        >
          <h3>{empty ? 'Add your first organization' : 'New organization'}</h3>
          <p>
            {hint ||
              'Use the client’s business name. You can add contacts and portal access separately.'}
          </p>
          <div className="toolbar">
            <label>
              Organization name
              <input name="organization" required maxLength={160} />
            </label>
            <button className="btn primary">Add organization</button>
            {!empty && (
              <button type="button" onClick={() => set(false)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
export function DateRange({
  since,
  until,
  set,
}: {
  since: string
  until: string
  set: (a: string, b: string) => void
}) {
  return (
    <div className="toolbar dates">
      <label>
        From
        <input
          type="date"
          value={since}
          max={until || undefined}
          onChange={(e) => set(e.target.value, until)}
        />
      </label>
      <label>
        Through
        <input
          type="date"
          value={until}
          min={since || undefined}
          onChange={(e) => set(since, e.target.value)}
        />
      </label>
      {(since || until) && (
        <button className="link" onClick={() => set('', '')}>
          All dates
        </button>
      )}
    </div>
  )
}
