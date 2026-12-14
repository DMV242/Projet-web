import { Check } from 'lucide-react'
import { useState } from 'react'
import {
  type MemberResource,
  Permission,
  UpdateMemberRequest,
} from '@/api/generated/schemas'
import { FormAlert } from '@/components/FormAlert'
import { FormSelect } from '@/components/FormSelect'
import { LoadingButton } from '@/components/LoadingButton'
import { RightsTable } from '@/components/members/RightsTable'
import {
  type RightsValues,
  useSaveRights,
} from '@/components/members/useSaveRights'
import { RefusalAlert } from '@/components/RefusalAlert'
import { DEFAULT_RIGHTS } from '@/lib/rights'
import { roleOptions } from '@/lib/roleOptions'

const roleSchema = UpdateMemberRequest.shape.role.unwrap()

interface RightsCardProps {
  member: MemberResource
  isEditable: boolean
}

export function RightsCard({ member, isEditable }: RightsCardProps) {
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
        <div className="w-full sm:w-[200px]">
          <FormSelect
            label="Rôle"
            options={roleOptions}
            value={role}
            disabled={!isEditable || isPending}
            onChange={changeRole}
          />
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
