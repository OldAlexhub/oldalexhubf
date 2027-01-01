import { useState } from 'react'
import { pages } from '../lib/pages'
import { api } from '../lib/api'
import { type Row, type Action, useResource, data } from './workspace'
export const editorialTabs: Record<string, string> = {
  'Website Content': 'pages',
  'Case Studies': 'case-studies',
  Insights: 'insights',
  Settings: 'settings',
}
export function Editorial({ type, act }: { type: string; act: Action }) {
  const [key, set] = useState(type === 'settings' ? 'site' : type === 'pages' ? 'about' : '')
  const path = 'admin/content/' + type
  const { data: list, error } = useResource(path)
  if (!list) return <p>{error?.message || 'Loading content…'}</p>
  const entry = list?.find((r: Row) => r.slug === key)
  const labels =
    type === 'settings'
      ? [
          'solutions',
          'work',
          'industries',
          'process',
          'ownership',
          'pricing',
          'insights',
          'about',
          'footer',
          'email',
          'phone',
        ]
      : type === 'pages'
        ? pages[key].map(
            (_, i) =>
              ['Category', 'Headline', 'Introduction'][i] ||
              (i % 2 ? 'Heading' : 'Paragraph') + ' ' + Math.floor((i - 1) / 2),
          )
        : ['title', 'summary', 'body']
  const legal = ['privacy', 'terms', 'ownership', 'pricing', 'process'].includes(key)
  return (
    <>
      <p className="introText">
        {type === 'settings'
          ? 'Customize navigation labels, footer text and public contact details. Leave fields blank to use the site defaults.'
          : type === 'pages'
            ? 'Choose a page, edit its copy and save a draft. Publish when the changes are ready.'
            : 'Start a new article or select an existing one to edit.'}
      </p>
      {type !== 'settings' && (
        <label>
          Page
          <select value={key} onChange={(e) => set(e.target.value)}>
            {type !== 'pages' && <option value="">New article</option>}
            {(type === 'pages' ? Object.keys(pages) : list?.map((r: Row) => r.slug) || []).map(
              (s: string) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ),
            )}
          </select>
        </label>
      )}
      <form
        key={key + entry?._id}
        className="panel space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          const v = data(e.currentTarget),
            button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
          const slug = key || v.slug
          const draft =
            type === 'pages'
              ? { lines: labels.map((_, i) => v[i]) }
              : Object.fromEntries(labels.map((k, i) => [k, v[i]]))
          void act(async () => {
            await api(path, { slug, draft, action: button.value, reviewed: !!v.reviewed })
            set(slug)
          })
        }}
      >
        {!key && (
          <label>
            URL slug
            <input name="slug" pattern="[a-z0-9\-]+" required />
          </label>
        )}
        {entry?.published && <p>Published content remains live while you edit a draft.</p>}
        {labels.map((label, i) => (
          <label key={i}>
            {type === 'settings'
              ? (
                  {
                    email: 'Public email address',
                    phone: 'Public phone number',
                    footer: 'Footer text',
                  } as Row
                )[label] || 'Navigation · ' + label
              : label}
            {type === 'settings' ? (
              <input
                name={String(i)}
                type={label === 'email' ? 'email' : 'text'}
                defaultValue={entry?.draft[label]}
              />
            ) : (
              <textarea
                name={String(i)}
                required
                defaultValue={
                  type === 'pages' ? (entry?.draft.lines || pages[key])[i] : entry?.draft[label]
                }
              />
            )}
          </label>
        ))}
        {(legal || type === 'case-studies') && (
          <label>
            <input type="checkbox" name="reviewed" />
            {legal
              ? 'Legal review complete'
              : 'Verified outcome and client publication permission confirmed'}
          </label>
        )}
        <div className="flex flex-wrap gap-3">
          <button className="btn outlineBtn" value="Draft">
            Save draft
          </button>
          <button className="btn primary" value="Publish">
            Publish
          </button>
          {entry?.published && <button value="Withdraw">Withdraw</button>}
        </div>
      </form>
    </>
  )
}
