import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, useLocation, Link, useSearchParams } from 'react-router-dom'
import { Frame } from './components/frame'
import { pages } from './lib/pages'
import { published, type Content } from './lib/publishing'
import Home, { Solutions } from './pages/Home'
import ContentPage from './pages/ContentPage'

const PricingPage = lazy(() => import('./pages/PricingPage'))
const Inquiry = lazy(() => import('./pages/Inquiry'))
const Work = lazy(() => import('./pages/Work'))
const Intake = lazy(() => import('./pages/Intake'))
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'))
const Workspace = lazy(() => import('./components/workspace'))
const Review = lazy(() =>
  import('./components/decision').then(({ Review }) => ({ default: Review })),
)

function Start() {
  const [params] = useSearchParams()
  return <Intake problem={params.get('problem') || ''} />
}

const titles: Record<string, string> = {
  '': 'Operational Consulting & Technology',
  work: 'Our Work',
  about: 'About Old Alex Hub',
  calculator: 'Build vs buy calculator',
  start: 'Let’s Talk',
  discovery: 'Detailed discovery',
  admin: 'Administration',
  portal: 'Client portal',
  proposal: 'Private proposal',
}
function pageContent(path: string, site: Content) {
  if (Object.hasOwn(pages, path)) return site.pages[path]?.lines || pages[path]
  const [kind, slug] = path.split('/')
  if (
    (kind === 'insights' || kind === 'case-studies') &&
    slug &&
    path === kind + '/' + slug &&
    Object.hasOwn(site[kind], slug)
  ) {
    const article = site[kind][slug]
    return [pages[kind][0], article.title, article.summary, article.title, article.body]
  }
}

export default function App() {
  const { pathname } = useLocation()
  const key = pathname.replace(/^\/+|\/+$/g, '')
  const [site, setSite] = useState<Content>({
    settings: {},
    pages: {},
    insights: {},
    'case-studies': {},
  })
  const [ready, loaded] = useState(false)
  useEffect(() => {
    published().then((data) => {
      setSite(data)
      loaded(true)
    })
  }, [])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  const content = pageContent(key, site)
  const name = Object.hasOwn(titles, key)
    ? titles[key]
    : content?.[key.includes('/') ? 1 : 0] || 'Page unavailable'
  const title = name + ' | Old Alex Hub'
  const description =
    content?.[2] ||
    'Old Alex Hub helps small and midsize companies improve operations and build custom software they own and control.'
  const origin = import.meta.env.VITE_SITE_URL || window.location.origin
  const canonical = new URL('/' + key, origin).href
  const hidden =
    ['admin', 'portal', 'proposal', 'discovery'].includes(key) ||
    (!content && !Object.hasOwn(titles, key))
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={new URL('/logo.png', origin).href} />
      {hidden && <meta name="robots" content="noindex,nofollow" />}
      <Frame settings={site.settings.site}>
        <Suspense
          fallback={
            <p className="wrap" role="status">
              Loading…
            </p>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/work" element={<Work />} />
            <Route path="/start" element={<Inquiry />} />
            <Route path="/discovery" element={<Start />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/admin" element={<Workspace />} />
            <Route path="/portal" element={<Workspace portal />} />
            <Route path="/proposal" element={<Review />} />
            <Route
              path="*"
              element={
                content ? (
                  <ContentPage path={key} site={site} content={content} />
                ) : ready ? (
                  <section className="wrap">
                    <h1>Page not found</h1>
                    <Link className="link" to="/">
                      Return home
                    </Link>
                  </section>
                ) : (
                  <p className="wrap">Loading…</p>
                )
              }
            />
          </Routes>
        </Suspense>
      </Frame>
    </>
  )
}
