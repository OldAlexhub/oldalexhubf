import { Guide, Reading } from '../components/Guide'
import { Link } from 'react-router-dom'
import type { Content } from '../lib/publishing'
import { Challenges } from '../components/Showcase'
import { api } from '../lib/api'
import { lazy, Suspense, useState, useEffect } from 'react'
import { Problems, Ownership, Process } from '../components/sections'
import { ArrowRight } from 'lucide-react'
const Flow = lazy(() => import('../components/flow').then(({ Flow }) => ({ default: Flow })))
export default function ContentPage({
  path: key,
  site,
  content,
}: {
  path: string
  site: Content
  content: string[]
}) {
  const [group, name, description, ...body] = content
  const contact = site.settings.site
  const articles = key === 'insights' || key === 'case-studies' ? Object.entries(site[key]) : []
  return (
    <>
      <Guide
        path={key}
        heading={name}
        group={group}
        description={
          key === 'case-studies' && articles.length
            ? 'Verified work shared with client approval.'
            : description
        }
      />
      <section className="wrap guideContent">
        {key === 'solutions' && (
          <>
            <Challenges />
            <div className="related">
              <Link to="/solutions/artificial-intelligence">
                Explore AI-assisted tools <ArrowRight />
              </Link>
              <Link to="/work">
                See our work <ArrowRight />
              </Link>
            </div>
            <details className="my-8">
              <summary>Browse more operational challenges</summary>
              <Problems />
            </details>
          </>
        )}
        {key === 'industries' && (
          <div className="related mb-10">
            {['Transportation', 'Logistics', 'Fleet Management', 'Public Transit'].map((n) => (
              <Link key={n} to={'/industries/' + n.toLowerCase().replaceAll(' ', '-')}>
                {n} <ArrowRight />
              </Link>
            ))}
          </div>
        )}
        {key === 'case-studies' && (
          <Link className="link mb-8" to="/work">
            View featured work <ArrowRight />
          </Link>
        )}
        {key === 'commitments' && <Commitments />}
        {key === 'ownership' && <Ownership />}
        {key === 'process' && (
          <>
            <div className="panel dark">
              <Process example />
            </div>
            <div className="wrap split story my-12">
              <div>
                <h2>What happens between steps?</h2>
                <p>
                  Follow a single transaction from the first sign of a problem to a measurable
                  result. Use the arrows to move through the investigation.
                </p>
                <Link className="link" to="/pricing">
                  How we price an engagement <ArrowRight />
                </Link>
              </div>
              <Suspense fallback={<span>Loading diagram…</span>}>
                <Flow />
              </Suspense>
            </div>
          </>
        )}
        {key === 'contact' && (contact?.phone || contact?.email) && (
          <p>
            {contact?.email && (
              <a className="link" href={'mailto:' + contact.email}>
                {contact.email}
              </a>
            )}
            {contact?.phone && (
              <a className="link ml-3" href={'tel:' + contact.phone}>
                {contact.phone}
              </a>
            )}
          </p>
        )}
        {articles.map(([slug, article]) => (
          <Link key={slug} to={'/' + key + '/' + slug} className="block panel mb-5">
            <h3>{article.title}</h3>
            <p>{article.summary}</p>
          </Link>
        ))}
        {key.startsWith('solutions') && (
          <Link className="link mt-6" to="/pricing">
            Estimate your investment <ArrowRight />
          </Link>
        )}
        <Reading key={key} path={key} body={body} />
        <div className="flex gap-4 flex-wrap mt-12">
          <Link
            className="btn primary"
            to={
              key.startsWith('solutions/') ? '/start?problem=' + encodeURIComponent(name) : '/start'
            }
          >
            Tell Us Your Problem <ArrowRight size={18} />
          </Link>
          <Link
            className="btn outlineBtn"
            to={
              key === 'about' || key === 'process'
                ? '/ownership'
                : key === 'ownership'
                  ? '/pricing'
                  : '/process'
            }
          >
            {key === 'about'
              ? 'See what you own'
              : key === 'ownership'
                ? 'Compare service prices'
                : key === 'process'
                  ? 'Compare Ownership Options'
                  : 'Explore Our Process'}
          </Link>
        </div>
      </section>
    </>
  )
}
function Commitments() {
  const [info, set] = useState<any>()
  useEffect(() => {
    api('public/benchmarks')
      .then(set)
      .catch(() => {})
  }, [])
  return (
    <>
      {info?.sla && (
        <div>
          <h3>Human response and mitigation targets</h3>
          <p>
            Service hours {info.sla.open}:00 to {info.sla.close}:00 · {info.sla.zone}. Business
            minutes exclude weekends and service holidays.
          </p>
          {['Critical outage', 'Major disruption', 'Workaround available', 'Minor issue'].map(
            (n, i) => (
              <p key={n}>
                P{i + 1} · {n} · {info.sla.response[i]} / {info.sla.resolution[i]}{' '}
                {i > 1 ? 'business ' : ''}minutes
              </p>
            ),
          )}
        </div>
      )}
      {info?.targets && (
        <p>
          Managed hosting targets {info.targets.availability}% monthly availability. Monitoring
          interval {info.targets.monitorMinutes} minutes. Daily backups retained{' '}
          {info.targets.backupDays} days. Monthly recovery tests and performance reviews, security
          updates, SSL management, infrastructure alerts, planned maintenance notices and major
          incident reports are covered as agreed.
        </p>
      )}
    </>
  )
}
