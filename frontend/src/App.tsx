import { Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AccountLayout } from '@/pages/account/AccountLayout'
import { AccountTabs } from '@/pages/account/AccountTabs'
import { ProfilePage } from '@/pages/account/ProfilePage'
import { SecurityPage } from '@/pages/account/security/SecurityPage'
import { TwoFactorSetupPage } from '@/pages/account/security/TwoFactorSetupPage'
import { EmailSentPage } from '@/pages/auth/email/EmailSentPage'
import { VerifyEmailPage } from '@/pages/auth/email/VerifyEmailPage'
import { LoginPage } from '@/pages/auth/login/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/password/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/password/ResetPasswordPage'
import { RegisterPage } from '@/pages/auth/register/RegisterPage'
import { TwoFactorPage } from '@/pages/auth/two-factor/TwoFactorPage'
import { ChatPage } from '@/pages/chat/ChatPage'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { HomePage } from '@/pages/HomePage'
import { paths } from '@/paths'
import { GuestOnly } from '@/session/GuestOnly'
import { RequireSession } from '@/session/RequireSession'
import { RequireTwoFactor } from '@/session/RequireTwoFactor'

export function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path={paths.login} element={<LoginPage />} />
        <Route path={paths.twoFactor} element={<TwoFactorPage />} />
        <Route path={paths.register} element={<RegisterPage />} />
        <Route path={paths.emailSent} element={<EmailSentPage />} />
        <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
      </Route>
      <Route path={paths.verifyEmail} element={<VerifyEmailPage />} />
      <Route path={paths.resetPassword} element={<ResetPasswordPage />} />

      {/* Connected pages. Their rights are in navigation.ts. */}
      <Route element={<RequireSession />}>
        <Route element={<RequireTwoFactor />}>
          <Route element={<AppLayout />}>
            <Route path={paths.home} element={<HomePage />} />
            {/* One route: the page stays in place when a question opens it. */}
            <Route
              path={`${paths.chat}/:conversationId?`}
              element={<ChatPage />}
            />
            <Route element={<AccountLayout />}>
              <Route element={<AccountTabs />}>
                <Route path={paths.profile} element={<ProfilePage />} />
                <Route path={paths.security} element={<SecurityPage />} />
              </Route>
              <Route
                path={paths.twoFactorSetup}
                element={<TwoFactorSetupPage />}
              />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
