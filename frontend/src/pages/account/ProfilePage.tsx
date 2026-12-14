import { ChangePasswordForm } from '@/components/account/ChangePasswordForm'
import { ProfileForm } from '@/components/account/ProfileForm'

export function ProfilePage() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <title>Mon profil · Nexora</title>
      <ProfileForm />
      <ChangePasswordForm />
    </div>
  )
}
