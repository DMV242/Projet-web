import { useNavigate } from 'react-router'
import { useLogout } from '@/api/generated'
import { paths } from '@/paths'
import { useSession } from '@/session/useSession'

/** Logs out this device. Leaves even when the API does not answer. */
export function useLogoutAndLeave() {
  const navigate = useNavigate()
  const session = useSession()
  const { mutate, isPending } = useLogout({
    mutation: {
      onSettled: () => {
        session.close()
        navigate(paths.login, { replace: true })
      },
    },
  })

  return { logout: () => mutate(), isPending }
}
