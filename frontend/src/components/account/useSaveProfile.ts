import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getMeShowQueryKey, meEmail, meUpdate } from '@/api/generated'
import type { ProfileValues } from '@/schemas/profile'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Saves what changed. Returns the address waiting for its confirmation, if any. */
export function useSaveProfile() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ name, email, current_password }: ProfileValues) => {
      const isNewEmail = email !== user.email

      // First, because it can be refused: then nothing is saved.
      if (isNewEmail) {
        await meEmail({ email, current_password })
      }
      if (name !== user.name) {
        queryClient.setQueryData(getMeShowQueryKey(), await meUpdate({ name }))
      }

      return { pendingEmail: isNewEmail ? email : undefined }
    },
  })
}
