import { Navigate, Outlet } from 'react-router'
import { paths } from '@/paths'
import { getToken } from '@/session/token'

/** Sends people who are already connected to the application. */
export function GuestOnly() {
  return getToken() ? <Navigate to={paths.home} replace /> : <Outlet />
}
