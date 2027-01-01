import { useState } from 'react'
import { Link, useSearchParams, useLocation } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { inquiry, ethics } from '../shared/forms'
import { industries } from '../lib/content'
import { api } from '../lib/api'

export default function Inquiry() {
  const estimate = useLocation().state
  const [params] = useSearchParams()
  const topic = params.get('problem')?.trim().slice(0, 120)
  const [busy, set] = useState(false)
  const [sent, finish] = useState('')
  const [error, show] = useState('')
  if (sent)
    return (
      <section className="wrap centered">
        <CheckCircle2 className="mx-auto" size={42} />
        <h1>Thanks for reaching out.</h1>
        <p>Reference {sent}</p>
        <p>
          We’ve received your message. We’ll follow up by email to arrange your free consultation.
        </p>
        <Link className="btn primary" to="/work">
          Explore our work <ArrowRight />
        </Link>
      </section>
    )
  return (
    <div className="tint">
      <section className="wrap inquiry">
        <div>
          <span className="eyebrow">Free initial consultation</span>
          <h1>Tell us your problem.</h1>
          <p>
            Start with the last time something went wrong. What happened, who was involved, and what
            would you like to change?
          </p>
          <p>
            You don’t need a budget or a technical plan. We’ll review your message and email you to
            arrange a call.
          </p>
        </div>
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault()
            if (busy) return
            const raw = Object.fromEntries(new FormData(e.currentTarget))
            if (raw.eligibility !== 'None of the above') {
              show('Thank you for considering us. We cannot accept projects in these categories.')
              return
            }
            const parsed = inquiry.safeParse({ ...raw, consent: raw.consent === 'on' })
            if (!parsed.success) {
              show('Please check your ' + parsed.error.issues[0].path.join(' ') + '.')
              return
            }
            set(true)
            show('')
            try {
              const response = await api('intake/inquiry', {
                ...parsed.data,
                ...(estimate?.pricing && raw.sharePricing === 'on'
                  ? { pricing: estimate.pricing, sharePricing: true }
                  : {}),
              })
              finish(response.reference)
              window.scrollTo(0, 0)
            } catch (err) {
              show((err as Error).message)
            } finally {
              set(false)
            }
          }}
        >
          <label>
            Does this project support any of these activities?
            <select
              required
              name="eligibility"
              defaultValue={estimate?.pricing?.design?.eligibility || ''}
            >
              <option value="">Select one</option>
              {ethics.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <Link to="/ethics" className="link">
            Business ethics
          </Link>
          <label>
            What’s slowing you down?
            <textarea
              name="problem"
              defaultValue={topic ? topic + ' · ' : ''}
              placeholder="Every Friday we spend hours matching invoices by hand…"
              maxLength={2500}
              required
            />
          </label>
          <div className="fields">
            <label>
              Full name
              <input name="name" autoComplete="name" maxLength={100} required />
            </label>
            <label>
              Company name
              <input name="company" autoComplete="organization" maxLength={160} required />
            </label>
            <label>
              Business email
              <input name="email" type="email" autoComplete="email" maxLength={254} required />
            </label>
            <label>
              Phone (optional)
              <input type="tel" autoComplete="tel" name="phone" maxLength={45} />
            </label>
            <label>
              Industry
              <input name="industry" list="industries" required maxLength={120} />
              <datalist id="industries">
                {industries.map(([n]) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </label>
            <label>
              Company size (employees)
              <input name="employees" type="number" min="1" max="999999999" required />
            </label>
          </div>
          <input name="fax" hidden tabIndex={-1} autoComplete="off" />
          {estimate?.pricing && (
            <label className="my-4">
              <input type="checkbox" name="sharePricing" />
              Include estimate {estimate.reference}, company measures, project selections and
              expenses in my inquiry.
            </label>
          )}
          <small>Leave out passwords and confidential records.</small>
          <label className="my-4 font-normal">
            <input type="checkbox" name="consent" required />I agree to be contacted about my
            request under the{' '}
            <Link className="underline" to="/privacy" target="_blank">
              privacy notice
            </Link>
            .
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="btn primary">
            {busy ? 'Sending…' : 'Request a free consultation'} <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </div>
  )
}
