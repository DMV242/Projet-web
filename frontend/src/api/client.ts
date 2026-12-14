import type { z } from 'zod'
import { getToken } from '../session/token.ts'
import { ApiError } from './error.ts'

interface ApiRequest extends RequestInit {
  // Zod schema of the response, given by the generated hooks.
  schema?: z.ZodType
}

// Type of `error` in every generated hook: an ApiError, or a TypeError when the
// network fails. Narrow it with `instanceof ApiError`.
export type ErrorType<_Declared> = Error

/** Runs every call of the generated hooks. Do not use it directly. */
export async function apiFetch<T>(
  url: string,
  { schema, ...init }: ApiRequest = {},
): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')

  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  // biome-ignore lint/style/noRestrictedGlobals: the only place that calls the API, used by the generated hooks.
  const response = await fetch(url, { ...init, headers })
  const body = await readJson(response)

  if (!response.ok) {
    throw new ApiError(response.status, body)
  }

  // T and the schema come from the same generated operation.
  return (schema ? schema.parse(body) : body) as T
}

async function readJson(response: Response): Promise<unknown> {
  const isJson = response.headers.get('Content-Type')?.includes('json')

  return isJson ? response.json() : undefined
}
