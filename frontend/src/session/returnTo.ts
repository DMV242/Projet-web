import { z } from 'zod'
import { paths } from '../paths.ts'

const stateSchema = z.object({
  from: z.object({ pathname: z.string(), search: z.string() }),
})

/** Page asked before the login, set by <RequireSession>. */
export function getReturnTo(state: unknown) {
  const { data } = stateSchema.safeParse(state)

  return data ? `${data.from.pathname}${data.from.search}` : paths.home
}
