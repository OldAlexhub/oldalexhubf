import { cache } from 'react'
type Article = { title: string; summary: string; body: string }
type Content = {
  pages: Record<string, { lines: string[] }>
  settings: { site?: Record<string, string> }
  insights: Record<string, Article>
  'case-studies': Record<string, Article>
}
export const published = cache(async (): Promise<Content> => {
  try {
    const result = await fetch((process.env.API_URL || 'http://127.0.0.1:4000') + '/api/content', {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    if (result.ok) return await result.json()
  } catch {}
  return { settings: {}, pages: {}, insights: {}, 'case-studies': {} }
})
