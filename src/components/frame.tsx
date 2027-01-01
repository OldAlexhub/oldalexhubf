import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ArrowUpRight, ChevronDown, Menu, X, UserRound } from 'lucide-react'
import { Button } from './ui/button'
import { services } from '../lib/content'
export function Brand({ full = false }: { full?: boolean }) {
  return (
    <Link to="/" className={full ? 'brandFull' : 'brand'} aria-label="Old Alex Hub">
      <span className="brandImage">
        <img src="/logo.png" width="1536" height="1024" alt={full ? 'Old Alex Hub' : ''} />
      </span>
      {!full && 'Old Alex Hub'}
    </Link>
  )
}
const links = [
  ['industries', 'Industries'],
  ['process', 'Our Process'],
  ['ownership', 'Ownership'],
  ['pricing', 'Pricing'],
  ['insights', 'Insights'],
  ['about', 'About'],
]
export function Frame({
  children,
  settings = {},
}: {
  children: React.ReactNode
  settings?: Record<string, string>
}) {
  const [query] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }))
  const [open, toggle] = useState(false),
    [menu, set] = useState(false)
  const path = useLocation().pathname
  const close = () => {
    toggle(false)
    set(false)
  }
  return (
    <QueryClientProvider client={query}>
      {/^\/(admin|portal)/.test(path) ? (
        children
      ) : (
        <>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <header
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
            }}
          >
            <div
              className="wrap navBar"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('a')) close()
              }}
            >
              <Brand />
              <nav className={open ? 'open' : ''} aria-label="Main">
                <div
                  className="drop"
                  onMouseLeave={() => set(false)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) set(false)
                  }}
                >
                  <button aria-expanded={menu} onClick={() => set(!menu)}>
                    Solutions <ChevronDown size={14} />
                  </button>
                  {menu && (
                    <div>
                      <Link to="/solutions">All solutions</Link>
                      {services.map(([k, n]) => (
                        <Link key={k} to={'/solutions/' + k}>
                          {n}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                {links.map(([url, label]) => (
                  <Link key={url} to={'/' + url}>
                    {settings[url] || label}
                  </Link>
                ))}
                <Link className="mobile" to="/portal">
                  Client Portal
                </Link>
              </nav>
              <div className="actions">
                <Link className="portal" to="/portal">
                  <UserRound size={16} />
                  Client Portal
                </Link>
                <Button asChild>
                  <Link to="/start">
                    Tell Us Your Problem <ArrowUpRight size={17} />
                  </Link>
                </Button>
                <button
                  className="mobile"
                  aria-label="Toggle navigation"
                  aria-expanded={open}
                  onClick={() => toggle(!open)}
                >
                  {open ? <X /> : <Menu />}
                </button>
              </div>
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="dark">
            <div className="wrap">
              <div>
                <Brand />
                <p>{settings.footer || 'Your Operations. Our Technology. Your Ownership.'}</p>
              </div>
              <div className="flex flex-wrap gap-5 text-sm">
                {[
                  ...links,
                  ['solutions', 'Solutions'],
                  ['calculator', 'Calculator'],
                  ['case-studies', 'Case studies'],
                  ['contact', 'Contact'],
                  ['privacy', 'Privacy'],
                  ['terms', 'Terms'],
                  ['portal', 'Client Portal'],
                ].map(([k, v]) => (
                  <Link key={k} to={'/' + k}>
                    {v}
                  </Link>
                ))}
              </div>
              <small>© {new Date().getFullYear()} Old Alex Hub, LLC · Orlando, Florida</small>
            </div>
          </footer>
        </>
      )}
    </QueryClientProvider>
  )
}
