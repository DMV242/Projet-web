import { z } from 'zod'

const tabStateSchema = z.object({ isTab: z.literal(true) })

/** State of the address opened by a tab. */
export const tabState: z.infer<typeof tabStateSchema> = { isTab: true }

export const isTabState = (state: unknown) =>
  tabStateSchema.safeParse(state).success
