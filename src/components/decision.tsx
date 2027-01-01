import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { plans } from '../shared/proposal'
export function Decision({
  proposal,
  send,
}: {
  proposal: any
  send: (v: unknown) => Promise<any>
}) {
  const [status, set] = useState(''),
    [error, msg] = useState('')
  return (
    <article className="proposalReview">
      <span className="eyebrow">
        {proposal.number} · v{proposal.revision}
      </span>
      <h2>{status || proposal.status}</h2>
      {Object.entries(proposal.content).map(([key, value]) => (
        <div className={key === 'Payable' ? 'payable' : ''} key={key}>
          <b>{key}</b>
          <p className="whitespace-pre-line">{String(value)}</p>
        </div>
      ))}
      {!status && ['Sent', 'Viewed'].includes(proposal.status) && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              const r = await send(Object.fromEntries(new FormData(e.currentTarget)))
              set(r.status)
              msg('Decision recorded.')
            } catch (e) {
              msg((e as Error).message)
            }
          }}
        >
          <p>
            Your decision is recorded for follow-up. It does not replace a required signed contract.
          </p>
          <label>
            Name
            <input required name="name" />
          </label>
          <label>
            Hosting preference
            <select name="hosting">
              {(proposal.content['Ownership model']
                ? [String(proposal.content['Ownership model'])]
                : Object.hasOwn(proposal.content, 'Complete Independence')
                  ? ['Complete Independence', ...plans]
                  : plans
              ).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Decision
            <select name="status" required>
              <option value="">Choose</option>
              <option>Accepted</option>
              <option>Declined</option>
            </select>
          </label>
          <label>
            Reason or comments
            <textarea name="reason" />
          </label>
          <button className="btn primary">Record decision</button>
        </form>
      )}
      <p role="status">{error}</p>
    </article>
  )
}
export function Review() {
  const [link, assign] = useState(''),
    [proposal, set] = useState<any>(),
    [error, msg] = useState('')
  useEffect(() => {
    const key = location.hash.slice(1)
    assign(key)
    api('proposal', { link: key })
      .then(set)
      .catch(() => msg('This link is invalid, closed or expired.'))
  }, [])
  return (
    <section className="wrap max-w-3xl">
      {proposal ? (
        <Decision proposal={proposal} send={(decision) => api('proposal', { link, decision })} />
      ) : (
        error || 'Checking access…'
      )}
    </section>
  )
}
