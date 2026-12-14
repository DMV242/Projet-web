import { Navigate, Outlet, useLocation } from 'react-router'
import { useMeShow } from '@/api/generated'
import { AppSkeleton } from '@/components/layout/AppSkeleton'
import { UnavailableAlert } from '@/components/UnavailableAlert'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'
import { getToken } from '@/session/token'

/** Protects the pages of the application. Inside, useCurrentUser() gives the user. */
export function RequireSession() {
  const location = useLocation()
  const { data, isError, refetch } = useMeShow({
    query: { enabled: () => getToken() !== undefined, staleTime: Infinity },
  })

  if (!getToken()) {
    return <Navigate to={paths.login} replace state={{ from: location }} />
  }

  if (data) {
    return <Outlet context={data} />
  }

  return isError ? (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <UnavailableAlert />
      <Button onClick={() => refetch()}>Réessayer</Button>
    </main>
  ) : (
    <AppSkeleton />
  )
}
