import { Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AccountLayout } from '@/pages/account/AccountLayout'
import { AccountTabs } from '@/pages/account/AccountTabs'
import { ProfilePage } from '@/pages/account/ProfilePage'
import { SecurityPage } from '@/pages/account/security/SecurityPage'
import { TwoFactorSetupPage } from '@/pages/account/security/TwoFactorSetupPage'
import { ActivityPage } from '@/pages/activity/ActivityPage'
import { OrganizationsPage } from '@/pages/admin/OrganizationsPage'
import { UsersPage } from '@/pages/admin/UsersPage'
import { EmailSentPage } from '@/pages/auth/email/EmailSentPage'
import { VerifyEmailPage } from '@/pages/auth/email/VerifyEmailPage'
import { InvitationPage } from '@/pages/auth/invitation/InvitationPage'
import { LoginPage } from '@/pages/auth/login/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/password/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/password/ResetPasswordPage'
import { RegisterPage } from '@/pages/auth/register/RegisterPage'
import { TwoFactorPage } from '@/pages/auth/two-factor/TwoFactorPage'
import { ChatPage } from '@/pages/chat/ChatPage'
import { CreditsPage } from '@/pages/credits/CreditsPage'
import { InvoicesPage } from '@/pages/credits/InvoicesPage'
import { CompanyDocumentsPage } from '@/pages/documents/CompanyDocumentsPage'
import { DocumentPage } from '@/pages/documents/DocumentPage'
import { MyDocumentsPage } from '@/pages/documents/MyDocumentsPage'
import { SharedDocumentsPage } from '@/pages/documents/SharedDocumentsPage'
import { TrashPage } from '@/pages/documents/TrashPage'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { HomePage } from '@/pages/HomePage'
import { InvitationsPage } from '@/pages/members/InvitationsPage'
import { MemberPage } from '@/pages/members/MemberPage'
import { MembersPage } from '@/pages/members/MembersPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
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
      <Route path={paths.acceptInvitation} element={<InvitationPage />} />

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
            <Route path={paths.documents} element={<MyDocumentsPage />} />
            <Route
              path={paths.sharedDocuments}
              element={<SharedDocumentsPage />}
            />
            <Route
              path={paths.companyDocuments}
              element={<CompanyDocumentsPage />}
            />
            <Route path={paths.document} element={<DocumentPage />} />
            <Route path={paths.trash} element={<TrashPage />} />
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
            <Route path={paths.members} element={<MembersPage />} />
            <Route path={paths.invitations} element={<InvitationsPage />} />
            <Route path={paths.member} element={<MemberPage />} />
            <Route path={paths.credits} element={<CreditsPage />} />
            <Route path={paths.invoices} element={<InvoicesPage />} />
            <Route path={paths.activity} element={<ActivityPage />} />
            <Route path={paths.settings} element={<SettingsPage />} />
            <Route path={paths.organizations} element={<OrganizationsPage />} />
            <Route path={paths.users} element={<UsersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
