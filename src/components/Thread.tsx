import { api } from '../lib/api'
import { data, Values, type Action, type Row } from './workspace'
export function Thread({
  r,
  admin = false,
  preview = false,
  act,
  files = [],
  names = [],
}: {
  r: Row
  admin?: boolean
  preview?: boolean
  act: Action
  files?: Row[]
  names?: string[]
}) {
  const path = (admin ? 'admin' : 'portal') + '/thread/' + r.id
  const send = (action: string) => act(() => api(path, { action, revision: r.revision }))
  return (
    <details className="panel">
      <summary>
        {r[admin ? 'unreadAdmin' : 'unreadClient'] ? '● New · ' : ''}
        {r.alert && admin ? 'SLA alert · ' : ''}
        {r.name} · {r.status} · P{r.priority || 3}
      </summary>
      <p>{r.description}</p>
      {r.reply && <p>{r.reply}</p>}
      <Values
        data={{
          type: r.type,
          owner: r.owner || 'Awaiting assignment',
          acknowledged: r.acknowledged,
          responded: r.responded,
          workaround: r.workaround,
          restored: r.restored,
          resolved: r.resolved,
          ...(admin
            ? { responseDue: r.responseDue, resolveDue: r.resolveDue, escalation: r.escalateAt }
            : {}),
          ...(r.change ? { change: r.change } : {}),
        }}
      />
      {(r.messages || []).map((v: Row, i: number) => (
        <article key={i}>
          <b>
            {v.from} · {v.action}
          </b>
          <small> {new Date(v.at).toLocaleString()}</small>
          <p>{v.body}</p>
          {v.file && <a href={'/api/files/' + v.file}>Approved attachment</a>}
        </article>
      ))}
      {!preview && (
        <>
          <button className="link" onClick={() => send('Read')}>
            Mark read
          </button>
          {!admin && r.change?.state === 'Offered' && (
            <div className="flex gap-4">
              <button
                className="btn primary"
                onClick={() => {
                  if (confirm('Authorize this change and its stated charges?')) void send('Approve')
                }}
              >
                Approve change
              </button>
              <button onClick={() => send('Decline')}>Decline</button>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget,
                v = data(f)
              void act(async () => {
                await api(path, {
                  ...v,
                  file: v.file || undefined,
                  due: v.due || undefined,
                  features: new FormData(f).getAll('features').map(Number),
                })
                f.reset()
              })
            }}
          >
            <label>
              Reply
              <textarea name="body" />
            </label>
            {files.length > 0 && (
              <label>
                Approved PDF
                <select name="file">
                  <option value="">No attachment</option>
                  {files.map((x) => (
                    <option key={x._id} value={x._id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {admin && (
              <>
                <label>
                  Action
                  <select name="action">
                    {['Reply', 'Workaround', 'Restored', 'Resolved', 'Assess'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <details>
                  <summary>Assess change</summary>
                  <label>
                    Classification
                    <select name="classification">
                      {[
                        'Warranty defect',
                        'Maintenance',
                        'Minor adjustment',
                        'New functionality',
                        'Major enhancement',
                        'Additional product',
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Delivery date
                    <input type="date" name="due" />
                  </label>
                  {names.map((x, i) => (
                    <label className="block" key={x}>
                      <input name="features" type="checkbox" value={i} /> {x}
                    </label>
                  ))}
                  <p>
                    Choose Assess above to send the estimate. Only separately priced work generates
                    an invoice after customer approval.
                  </p>
                </details>
              </>
            )}
            <button className="btn primary">Send</button>
          </form>
        </>
      )}
    </details>
  )
}
