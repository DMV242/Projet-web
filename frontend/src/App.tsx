import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from '@/pages/auth/login/LoginPage'
import { HomePage } from '@/pages/HomePage'
import { paths } from '@/paths'
import { GuestOnly } from '@/session/GuestOnly'
import { RequireSession } from '@/session/RequireSession'

export function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path={paths.login} element={<LoginPage />} />
      </Route>

      <Route element={<RequireSession />}>
        <Route path={paths.home} element={<HomePage />} />
      </Route>

      <Route path="*" element={<Navigate to={paths.home} replace />} />
    </Routes>
  )
}
