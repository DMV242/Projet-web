import { Check } from 'lucide-react'
import { useId, useState } from 'react'
import {
  type MemberResource,
  Permission,
  UpdateMemberRequest,
} from '@/api/generated/schemas'
import { FormAlert } from '@/components/FormAlert'
import { LoadingButton } from '@/components/LoadingButton'
import { RightsTable } from '@/components/members/RightsTable'
import {
  type RightsValues,
  useSaveRights,
} from '@/components/members/useSaveRights'
import { RefusalAlert } from '@/components/RefusalAlert'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { DEFAULT_RIGHTS } from '@/lib/rights'
import { roleLabels } from '@/navigation'

const roleSchema = UpdateMemberRequest.shape.role.unwrap()

interface RightsCardProps {
  member: MemberResource
  isEditable: boolean
}

export function RightsCard({ member, isEditable }: RightsCardProps) {
  const roleId = useId()
  const { mutate, error, isPending, isSuccess } = useSaveRights(member)
  // Only what is being changed: the rest comes from the API.
  const [draft, setDraft] = useState<RightsValues>()
  const role = draft?.role ?? roleSchema.parse(member.role)
  const permissions = draft?.permissions ?? member.permissions
  const isAdmin = role === 'org_admin'

  const changeRole = (value: string) => {
    const newRole = roleSchema.parse(value)

    setDraft({
      role: newRole,
      permissions:
        newRole === member.role ? member.permissions : DEFAULT_RIGHTS,
    })
  }

  return (
    <section className="flex min-w-0 flex-[2_1_520px] flex-col gap-3.5 rounded-[14px] border bg-card p-[18px] shadow-xs">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[15px] tracking-[-0.01em]">
            Rôle et droits
          </h2>
          <p className="text-[13px] text-muted-foreground leading-normal">
            {isAdmin
              ? 'Un admin d’entreprise a tous les droits.'
              : 'Les droits définissent les entrées du menu et les actions possibles.'}
          </p>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-[200px]">
          <Label htmlFor={roleId}>Rôle</Label>
          <NativeSelect
            id={roleId}
            value={role}
            disabled={!isEditable || isPending}
            onChange={(event) => changeRole(event.target.value)}
          >
            <NativeSelectOption value="member">
              {roleLabels.member}
            </NativeSelectOption>
            <NativeSelectOption value="org_admin">
              {roleLabels.org_admin}
            </NativeSelectOption>
          </NativeSelect>
        </div>
      </div>
      <RightsTable
        rights={isAdmin ? Permission.options : permissions}
        disabled={!isEditable || isAdmin || isPending}
        onChange={(rights) => setDraft({ role, permissions: rights })}
      />
      <RefusalAlert error={error} />
      {isSuccess && !draft && (
        <FormAlert variant="success" icon={Check} title="Droits enregistrés.">
          Ils s’appliquent tout de suite.
        </FormAlert>
      )}
      {isEditable && (
        <div>
          <LoadingButton
            isPending={isPending}
            disabled={!draft}
            onClick={() =>
              mutate(
                { role, permissions },
                { onSuccess: () => setDraft(undefined) },
              )
            }
          >
            Enregistrer les droits
          </LoadingButton>
        </div>
      )}
    </section>
  )
}
