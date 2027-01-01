import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ArrowUpRight, Menu, X, UserRound } from 'lucide-react'
import { Button } from './ui/button'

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
  ['solutions', 'Solutions'],
  ['process', 'How We Work'],
  ['work', 'Our Work'],
  ['about', 'About Us'],
]
export function Frame({
  children,
  settings = {},
}: {
  children: React.ReactNode
  settings?: Record<string, string>
}) {
  const [query] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }))
  const [open, toggle] = useState(false)
  const path = useLocation().pathname
  const close = () => {
    toggle(false)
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
                <Link className="mobile" to="/start">
                  Tell Us Your Problem
                </Link>
                {links.map(([url, label]) => (
                  <Link
                    aria-current={path.split('/')[1] === url ? 'page' : undefined}
                    key={url}
                    to={'/' + url}
                  >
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
                <p>
                  {settings.footer ||
                    'Operations consulting and software engineering · Orlando, Florida'}
                </p>
              </div>
              <div className="flex flex-wrap gap-5 text-sm">
                {[
                  ...links,
                  ['ownership', 'Ownership'],
                  ['pricing', 'Pricing'],
                  ['industries', 'Industries'],
                  ['insights', 'Insights'],
                  ['calculator', 'Build vs. Buy'],
                  ['case-studies', 'Case studies'],
                  ['contact', 'Contact'],
                  ['privacy', 'Privacy'],
                  ['terms', 'Terms'],
                  ['portal', 'Client Portal'],
                ].map(([k, v]) => (
                  <Link key={k} to={'/' + k}>
                    {settings[k] || v}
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
