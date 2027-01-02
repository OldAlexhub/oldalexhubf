let csrf = ''
export function setToken(token: string) {
  csrf = token
}
export async function api(
  path: string,
  data?: unknown,
  method = data === undefined ? 'GET' : 'POST',
) {
  const r = await fetch('/api/' + path, {
    method,
    headers: {
      'X-CSRF-Token': csrf,
      ...(data === undefined
        ? {}
        : { 'Content-Type': data instanceof File ? 'application/pdf' : 'application/json' }),
    },
    body: data instanceof File ? data : JSON.stringify(data),
    cache: 'no-store',
  })
  const answer = await r.json().catch(() => ({ error: 'Service unavailable. Please try again.' }))
  if (!r.ok || answer.error) throw Error(answer.error)
  return answer
}
export async function policyPreview(data: unknown) {
  const response = await fetch('/api/admin/policy/preview', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw Error('Unable to preview this proposal. Review the selected policy.')
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.download = 'internal-preview.pdf'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
