import { useOutletContext } from 'react-router'
import type { UserResource } from '@/api/generated/schemas'

/** The connected user. Works on the pages inside <RequireSession>. */
export const useCurrentUser = () => useOutletContext<UserResource>()
