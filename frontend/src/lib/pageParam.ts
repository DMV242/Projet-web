import { z } from 'zod'

// A wrong page gives the first one.
export const pageSchema = z.coerce.number().int().positive().catch(1)

/** Page of a list in the URL. */
export const readPage = (search: URLSearchParams) =>
  pageSchema.parse(search.get('page'))
