import { useState, useMemo } from 'react'
import { loadStripe } from '@stripe/stripe-js/pure'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { api } from '../lib/api'
import { type Row } from './workspace'
import { usd } from '../shared/comparison'
const pk = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || ''
function Form({ setup, done }: { setup: boolean; done: () => void }) {
  const stripe = useStripe(),
    elements = useElements()
  const [msg, set] = useState(''),
    [busy, lock] = useState(false)
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (!stripe || !elements || busy) return
        lock(true)
        try {
          const options = {
            elements,
            confirmParams: { return_url: location.origin + '/portal?invoice=return' },
            redirect: 'if_required' as const,
          }
          const result = setup
            ? await stripe.confirmSetup(options)
            : await stripe.confirmPayment(options)
          if (result.error) {
            set(result.error.message || 'Review your payment method.')
            return
          }
          done()
        } catch {
          set('Confirmation interrupted. Refresh the invoice to check its status.')
        } finally {
          lock(false)
        }
      }}
    >
      <PaymentElement
        options={{ paymentMethodOrder: ['us_bank_account', 'card'], layout: 'tabs' }}
        onLoadError={() => set('Payment form unavailable. Please try again.')}
      />
      <button className="btn primary mt-4" disabled={!stripe || busy}>
        {setup ? 'Confirm automatic payment method' : 'Submit payment'}
      </button>
      <p role="status">{msg}</p>
    </form>
  )
}
export function Checkout({
  config,
  row,
  setup = false,
  reload,
}: {
  config: Row
  row: Row
  setup?: boolean
  reload: () => void
}) {
  const [secret, store] = useState(''),
    [msg, set] = useState(''),
    [consent, agree] = useState(false),
    [busy, lock] = useState(false)
  const stripe = useMemo(() => (secret ? loadStripe(pk) : null), [secret])
  async function start(enable: boolean) {
    lock(true)
    set('')
    try {
      const r = await api(
        'portal/' + (setup ? 'autopay/' : 'checkout/') + row.id,
        setup ? { consent: enable } : {},
      )
      store(r.secret || '')
      if (!enable) {
        set('Future automatic payments disabled.')
        reload()
      }
    } catch (e) {
      set((e as Error).message)
    } finally {
      lock(false)
    }
  }
  const ready =
    config.enabled && pk.startsWith('pk_' + config.mode + '_') && (!setup || config.autopay)
  return (
    <div className="my-4">
      {setup && row.automatic && (
        <button className="link" onClick={() => start(false)} disabled={busy}>
          Disable future automatic payments
        </button>
      )}
      {!ready ? (
        !setup && (
          <p>Online payment is unavailable. Contact info@oldalexhub.com to arrange payment.</p>
        )
      ) : (
        <>
          {config.ach && (
            <p>
              Preferred payment method · US bank account (ACH). Credit and debit cards are also
              accepted.
            </p>
          )}
          {setup && (
            <label>
              <input
                type="checkbox"
                checked={consent}
                disabled={!!secret}
                onChange={(e) => agree(e.target.checked)}
              />{' '}
              I authorize Old Alex Hub to save this payment method and charge {usd(row.monthly)}{' '}
              monthly for {row.name} starting on the next notified billing date. I can disable
              future charges here. Changes to the amount require new consent.
            </label>
          )}
          {!secret ? (
            <button
              className="btn primary"
              disabled={busy || (setup && !consent)}
              onClick={() => start(true)}
            >
              {setup
                ? row.automatic
                  ? 'Update payment method'
                  : 'Enable automatic payment'
                : 'Pay Invoice'}
            </button>
          ) : (
            <Elements stripe={stripe} options={{ clientSecret: secret }}>
              <Form
                setup={setup}
                done={() => {
                  store('')
                  set(
                    'Submitted. Awaiting confirmation from Stripe. Bank payments can take several business days.',
                  )
                  reload()
                }}
              />
            </Elements>
          )}
        </>
      )}
      <p role="status">{msg}</p>
    </div>
  )
}
