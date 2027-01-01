type Article = { title: string; summary: string; body: string }
export type Content = {
  pages: Record<string, { lines: string[] }>
  settings: { site?: Record<string, string> }
  insights: Record<string, Article>
  'case-studies': Record<string, Article>
}
export async function published(): Promise<Content> {
  try {
    const result = await fetch('/api/content', {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    if (result.ok) return await result.json()
  } catch {}
  return { settings: {}, pages: {}, insights: {}, 'case-studies': {} }
}
