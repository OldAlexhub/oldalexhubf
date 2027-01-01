import { Guide, Reading } from '../components/Guide'
import { Link } from 'react-router-dom'
import type { Content } from '../lib/publishing'
import { Services, Industries, Ownership, Process } from '../components/sections'
import { ArrowRight } from 'lucide-react'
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
        {key === 'solutions' && <Services />}
        {key === 'industries' && <Industries detailed />}
        {key === 'ownership' && <Ownership />}
        {key === 'process' && (
          <div className="panel dark">
            <Process example />
          </div>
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
        <Reading key={key} path={key} body={body} />
        <div className="flex gap-4 flex-wrap mt-12">
          <Link className="btn primary" to="/start">
            Tell Us Your Problem <ArrowRight size={18} />
          </Link>
          <Link
            className="btn outlineBtn"
            to={key === 'pricing' ? '/calculator' : key === 'process' ? '/ownership' : '/process'}
          >
            {key === 'pricing'
              ? 'Calculate Your Potential Savings'
              : key === 'process'
                ? 'Compare Ownership Options'
                : 'Explore Our Process'}
          </Link>
        </div>
      </section>
    </>
  )
}
