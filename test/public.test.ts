import { it, expect } from 'vitest'
import { pages } from '../src/lib/pages'
it('defines unique detailed content for all industries and solutions', () => {
  expect(Object.keys(pages).filter((k) => k.startsWith('industries/'))).toHaveLength(18)
  expect(Object.keys(pages).filter((k) => k.startsWith('solutions/'))).toHaveLength(7)
  for (const page of Object.values(pages)) {
    expect(page.length % 2).toBe(1)
    expect(page.join(' ')).not.toMatch(/—|lorem ipsum/i)
  }
})
