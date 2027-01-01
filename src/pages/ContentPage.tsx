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
      <div className="intro">
        <section className="wrap">
          <span className="eyebrow">{group}</span>
          <h1>{name}</h1>
          <p>
            {key === 'case-studies' && articles.length
              ? 'Verified work shared with client approval.'
              : description}
          </p>
        </section>
      </div>
      <section className="wrap">
        {key === 'solutions' && <Services />}
        {key === 'industries' && <Industries />}
        {key === 'ownership' && <Ownership />}
        {key === 'process' && (
          <div className="panel dark">
            <Process />
          </div>
        )}
        {key === 'contact' && (
          <p>
            {contact?.email && (
              <a className="link" href={'mailto:' + contact.email}>
                {contact.email}
              </a>
            )}
            {contact?.phone}
          </p>
        )}
        {articles.map(([slug, article]) => (
          <Link key={slug} to={'/' + key + '/' + slug} className="block panel mb-5">
            <h3>{article.title}</h3>
            <p>{article.summary}</p>
          </Link>
        ))}
        {body.map((text, i) =>
          i % 2 ? null : (
            <div key={text} className="max-w-3xl mb-10">
              <h3>{text}</h3>
              <p className="whitespace-pre-line">{body[i + 1]}</p>
            </div>
          ),
        )}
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
