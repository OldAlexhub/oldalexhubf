import { useForm } from 'react-hook-form'
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { intake, steps, formFields, numeric, ranges, required } from '../shared/forms'
import { industries, problems } from '../lib/content'
import { api } from '../lib/api'
const options: Record<string, string[]> = {
  industry: industries.map((r) => r[0]),
  category: problems.map((r) => r[0]),
  hosting: ['Unsure', 'Complete Independence', 'Client hosted', 'Fully managed'],
  method: ['Email', 'Phone'],
  revenue: ranges,
}

export default function Intake({ problem }: { problem: string }) {
  const [invitation] = useState(() => new URLSearchParams(location.hash.slice(1)).get('invite'))
  const key = 'oah-intake-v1' + (invitation ? '-' + invitation.slice(-12) : '')
  const { register, getValues, watch, reset } = useForm<Record<string, any>>({
    defaultValues: { country: 'United States', category: problem, method: 'Email' },
  })
  const [step, set] = useState(0),
    [draft, saved] = useState(false),
    [status, msg] = useState(''),
    [busy, wait] = useState(false)
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    try {
      saved(!!localStorage.getItem(key))
    } catch {}
  }, [key])
  function go(n: number) {
    set(n)
    msg('')
    top.current?.focus()
    window.scrollTo({ top: 0 })
  }
  function save(action: string) {
    try {
      if (action === 'Save') {
        localStorage.setItem(key, JSON.stringify({ data: getValues(), step }))
        saved(true)
        msg('Draft saved in this browser.')
      }
      if (action === 'Resume') {
        const v = JSON.parse(localStorage.getItem(key)!)
        reset(v.data)
        go(v.step)
      }
      if (action === 'Clear') {
        localStorage.removeItem(key)
        saved(false)
        msg('Saved draft removed.')
      }
    } catch {
      msg('Browser storage unavailable.')
    }
  }
  async function submit() {
    if (step < 4) return go(step + 1)
    wait(true)
    try {
      const values = intake.safeParse(getValues())
      if (!values.success) {
        msg('Check your answers and confirm consent. ' + values.error.issues[0].message)
        return
      }
      await api('intake', { ...values.data, invitation: invitation ?? undefined })
      save('Clear')
      go(5)
    } catch (e) {
      msg((e as Error).message)
    } finally {
      wait(false)
    }
  }
  const phone = watch('method') === 'Phone'
  return (
    <div className="tint min-h-screen">
      <section className="wrap max-w-4xl">
        <span className="eyebrow">
          {step === 5 ? 'Discovery received' : 'Discovery · Step ' + (step + 1) + ' of 5'}
        </span>
        <h1 ref={top} tabIndex={-1} style={{ fontSize: 'clamp(32px,4vw,56px)' }}>
          {steps[step] || 'Thank you for sharing your problem.'}
        </h1>
        {step === 5 ? (
          <>
            <p>We’ll review your submission and follow up using your preferred contact method.</p>
            <Link className="btn primary" to="/">
              Return home
            </Link>
          </>
        ) : (
          <>
            <progress
              className="w-full mb-5 accent-blue-600"
              max="5"
              value={step + 1}
              aria-label="Discovery progress"
            />
            {draft && (
              <div className="flex gap-4 mb-4">
                <button className="link" onClick={() => save('Resume')}>
                  Resume saved draft
                </button>
                <button onClick={() => save('Clear')}>Remove saved draft</button>
              </div>
            )}
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault()
                void submit()
              }}
            >
              <p className="mt-0 text-sm">
                Fields marked * are required. Leave out confidential records and credentials.
              </p>
              <div className="fields" key={step}>
                {Object.entries(formFields[step]).map(([k, label]) => {
                  const props = {
                    ...register(k),
                    required: required.includes(k) || (k === 'phone' && phone),
                  }
                  return (
                    <label key={k}>
                      {label}
                      {props.required ? ' *' : ''}
                      {options[k] ? (
                        <select {...props}>
                          <option value="">Select</option>
                          {options[k].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      ) : ['problem', 'workflow', 'outcome', 'additional'].includes(k) ? (
                        <textarea {...props} maxLength={2500} />
                      ) : (
                        <input
                          {...props}
                          maxLength={2500}
                          type={
                            numeric.includes(k)
                              ? 'number'
                              : k === 'email'
                                ? 'email'
                                : k === 'website'
                                  ? 'url'
                                  : 'text'
                          }
                          min={['spend', 'manual'].includes(k) ? 0 : 1}
                          max={999999999}
                        />
                      )}
                    </label>
                  )
                })}
              </div>
              <input
                style={{ display: 'none' }}
                hidden
                tabIndex={-1}
                autoComplete="off"
                {...register('fax')}
              />
              {step === 4 && (
                <label className="mt-5">
                  <input required type="checkbox" {...register('consent')} />I agree to the use of
                  these details to review and respond to my request under the{' '}
                  <Link className="text-blue-700 underline" to="/privacy" target="_blank">
                    privacy notice
                  </Link>
                  . *
                </label>
              )}
              <p role="status">{status}</p>
              <div className="flex flex-wrap gap-4 items-center">
                {step > 0 && (
                  <button type="button" className="btn outlineBtn" onClick={() => go(step - 1)}>
                    Back
                  </button>
                )}
                <button type="submit" disabled={busy} className="btn primary">
                  {busy ? 'Submitting…' : step === 4 ? 'Submit discovery' : 'Continue'}
                </button>
                <button type="button" className="link" onClick={() => save('Save')}>
                  Save on this device
                </button>
              </div>
              <p className="mb-0 text-sm">
                Anyone using this browser can read a saved draft. Save only on a private device.
              </p>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
