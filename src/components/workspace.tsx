import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { SunMoon, LogOut } from 'lucide-react'
import { Admin } from './admin'
import { Portal } from './portal'
import { Brand } from './frame'
import { api, setToken } from '../lib/api'
import './workspace.css'
export type Row = Record<string, any>
export function Values({ data }: { data: Row }) {
  return (
    <dl className="values">
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <dt>{k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (s) => s.toUpperCase())}</dt>
          <dd>
            {v == null || v === '' ? (
              'Not provided'
            ) : Array.isArray(v) && v.every((x) => typeof x !== 'object') ? (
              v.join(' · ')
            ) : typeof v === 'object' ? (
              <Values data={v} />
            ) : (
              String(v)
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
export function data(form: HTMLFormElement): Row {
  return Object.fromEntries(new FormData(form))
}
export function useResource(path: string) {
  return useQuery({ queryKey: [path], queryFn: () => api(path), enabled: !!path })
}
function Login({ portal, refresh }: { portal: boolean; refresh: () => void }) {
  const [mode, set] = useState('login'),
    [message, msg] = useState(''),
    [key, assign] = useState(''),
    [challenge, verify] = useState(false)
  const signingIn = mode === 'login'
  useEffect(() => {
    if (location.hash.startsWith('#reset=')) {
      assign(location.hash.slice(7))
      set('reset')
      history.replaceState(null, '', location.pathname)
    }
  }, [])
  return (
    <div className="tint min-h-screen grid place-items-center p-4">
      <form
        className="panel w-full max-w-md space-y-5"
        onSubmit={async (e) => {
          e.preventDefault()
          const f = e.currentTarget
          try {
            const result = await api('auth/' + mode, { ...data(f), key })
            if (result.challenge) {
              verify(true)
              msg('')
              return
            }
            if (mode === 'login') refresh()
            else {
              msg(
                mode === 'forgot'
                  ? 'If an account exists, a link will arrive by email.'
                  : 'Password changed. Sign in to continue.',
              )
              set('login')
              f.reset()
            }
          } catch (e) {
            msg((e as Error).message)
          }
        }}
      >
        <Brand full />
        <h2 className="text-center">
          {mode === 'login'
            ? portal
              ? 'Client portal'
              : 'Administration'
            : mode === 'forgot'
              ? 'Account access'
              : 'Set password'}
        </h2>
        {mode !== 'reset' && (
          <label>
            {signingIn ? 'Username or email' : 'Email'}
            <input
              name={signingIn ? 'username' : 'email'}
              type={signingIn ? 'text' : 'email'}
              onChange={() => verify(false)}
              required
              autoComplete="username"
            />
          </label>
        )}
        {mode !== 'forgot' && (
          <label>
            {mode === 'reset' ? 'New password · 14 characters minimum' : 'Password'}
            <input
              required
              name="secret"
              type="password"
              minLength={mode === 'reset' ? 14 : 1}
              autoComplete={mode === 'reset' ? 'new-password' : 'current-password'}
            />
          </label>
        )}
        {signingIn && challenge && (
          <label>
            Verification code
            <input
              autoFocus
              required
              autoComplete="one-time-code"
              inputMode="numeric"
              name="code"
            />
          </label>
        )}
        <button className="btn primary">
          {mode === 'login' ? 'Sign in' : mode === 'reset' ? 'Set password' : 'Request link'}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            msg('')
            verify(false)
            set(mode === 'login' ? 'forgot' : 'login')
          }}
        >
          {mode === 'login' ? 'First sign-in or forgot password?' : 'Back to sign-in'}
        </button>
        <p role="status">{message}</p>
      </form>
    </div>
  )
}
export type Action = (fn: () => Promise<unknown>, message?: string) => Promise<void>
export default function Workspace({ portal = false }: { portal?: boolean }) {
  const cache = useQueryClient(),
    [dark, theme] = useState(() => localStorage.getItem('oah-dark') === 'yes'),
    [message, msg] = useState('')
  const me = useResource('me')
  const [busy, working] = useState(false)
  useEffect(() => {
    if (!message || busy) return
    const timer = setTimeout(() => msg(''), 5200)
    return () => clearTimeout(timer)
  }, [message, busy])
  const act: Action = async (fn, label = 'Saved') => {
    if (busy) return
    working(true)
    msg('Working…')
    try {
      await fn()
      await cache.invalidateQueries({
        predicate: (q) => String(q.queryKey[0]).startsWith('admin/') || q.queryKey[0] === 'portal',
      })
      msg(label)
    } catch (e) {
      msg((e as Error).message)
    } finally {
      working(false)
    }
  }
  if (me.isPending) return <div className="wrap py-16">Checking session…</div>
  if (!me.data)
    return (
      <Login
        portal={portal}
        refresh={() => {
          cache.clear()
          void me.refetch()
        }}
      />
    )
  const client = me.data.role === 'client'
  if (portal !== client) return <Navigate replace to={client ? '/portal' : '/admin'} />
  setToken(me.data.csrf)
  const controls = (
    <>
      <button
        aria-label="Switch theme"
        title="Switch theme"
        onClick={() => {
          localStorage.setItem('oah-dark', dark ? 'no' : 'yes')
          theme(!dark)
        }}
      >
        <SunMoon size={19} />
      </button>
      <button
        className="flex items-center gap-2"
        onClick={() =>
          act(async () => {
            await api('auth/logout', {})
            cache.clear()
            location.assign('/portal')
          })
        }
      >
        Sign out <LogOut size={17} />
      </button>
    </>
  )
  return (
    <div aria-busy={busy} className={dark ? 'workspace night' : 'workspace'}>
      {client && (
        <div className="top">
          <Brand />
          {controls}
        </div>
      )}
      {message && (
        <button role="status" className="notice" onClick={() => msg('')}>
          {message} ×
        </button>
      )}
      {me.data.role === 'client' ? (
        <Portal act={act} />
      ) : (
        <Admin user={me.data} act={act} controls={controls} />
      )}
    </div>
  )
}
