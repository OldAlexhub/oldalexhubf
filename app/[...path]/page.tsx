import Link from 'next/link'
import { notFound } from 'next/navigation'
import { published } from '../../lib/publishing'
import { pages } from '../../lib/pages'
import { Services, Industries, Ownership, Process } from '../../components/sections'
import { ArrowRight } from 'lucide-react'
type Props = { params: Promise<{ path: string[] }> }
async function getPage({ params }: Props) {
  const key = (await params).path.join('/')
  const site = await published()
  const [type, slug] = key.split('/')
  if (
    (type === 'insights' || type === 'case-studies') &&
    slug &&
    key === type + '/' + slug &&
    Object.hasOwn(site[type], slug)
  ) {
    const article = site[type][slug]
    return {
      key,
      content: [pages[type][0], article.title, article.summary, article.title, article.body],
    }
  }
  if (!Object.hasOwn(pages, key)) notFound()
  return { key, content: site.pages[key]?.lines || pages[key] }
}
export async function generateMetadata(props: Props) {
  const {
    key,
    content: [group, name, description],
  } = await getPage(props)
  const title = key.includes('/') ? name : group
  return {
    title,
    description,
    alternates: { canonical: '/' + key },
    openGraph: { title, description, url: '/' + key },
  }
}
export default async function Page(props: Props) {
  const {
    key,
    content: [group, name, description, ...body],
  } = await getPage(props)
  const site = await published(),
    contact = site.settings.site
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
          <Link key={slug} href={'/' + key + '/' + slug} className="block panel mb-5">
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
          <Link className="btn primary" href="/start">
            Tell Us Your Problem <ArrowRight size={18} />
          </Link>
          <Link
            className="btn outlineBtn"
            href={key === 'pricing' ? '/calculator' : key === 'process' ? '/ownership' : '/process'}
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
