export type ApiEndpoints = {
  readonly httpBase: string
  readonly wsBase: string
}

export function resolveEndpoints(raw: string | undefined): ApiEndpoints | null {
  if (!raw) {
    return null
  }
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return null
  }
  if (url.search || url.hash || url.username || url.password) {
    return null
  }
  const path = url.pathname.replace(/\/+$/, '')
  const httpBase = `${url.origin}${path}`
  const wsScheme = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return { httpBase, wsBase: `${wsScheme}//${url.host}${path}` }
}

export const endpoints = resolveEndpoints(import.meta.env.VITE_API_URL)
