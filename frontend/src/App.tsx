import { Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/auth/login/LoginPage'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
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

      {/* Connected pages. Their rights are in navigation.ts. */}
      <Route element={<RequireSession />}>
        <Route element={<AppLayout />}>
          <Route path={paths.home} element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
