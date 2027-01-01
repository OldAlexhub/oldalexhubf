import { pages } from '../lib/pages'
import { published } from '../lib/publishing'
export default async function sitemap() {
  const site = await published()
  return [
    '',
    ...Object.keys(site.insights).map((k) => 'insights/' + k),
    ...Object.keys(site['case-studies']).map((k) => 'case-studies/' + k),
    ...Object.keys(pages),
    'calculator',
    'start',
  ].map((path) => ({ url: (process.env.SITE_URL || 'http://localhost:3000') + '/' + path }))
}
