import { map, upperFirst } from 'lodash-es'
import { useMembersIndex } from '@/api/generated'
import { ActivityAction } from '@/api/generated/schemas'
import { FilterSelect } from '@/components/FilterSelect'
import { Button } from '@/components/ui/button'
import { activityDescriptions } from '@/lib/activity'
import { type ActivityFilters, periods } from '@/lib/activityFilters'
import { useCurrentUser } from '@/session/useCurrentUser'

const ACTIONS = map(ActivityAction.options, (action) => ({
  value: action,
  label: upperFirst(activityDescriptions[action].text),
}))

const PERIODS = map(periods, (days) => ({
  value: String(days),
  label: `${days} derniers jours`,
}))

interface ActivityFilterBarProps {
  filters: ActivityFilters
  onChange: (name: keyof ActivityFilters, value: string) => void
  onReset: () => void
}

export function ActivityFilterBar({
  filters: { personne, action, periode },
  onChange,
  onReset,
}: ActivityFilterBarProps) {
  // Reading the log does not give the list of the members.
  const canReadMembers = useCurrentUser().permissions.includes('members.read')
  const { data: members } = useMembersIndex({
    query: { enabled: canReadMembers },
  })
  const people = map(members, ({ id, name }) => ({
    value: String(id),
    label: name,
  }))

  return (
    <div className="flex flex-wrap items-center gap-2 pb-2">
      {canReadMembers && (
        <FilterSelect
          label="Personne"
          all="Tout le monde"
          options={people}
          value={String(personne ?? '')}
          onChange={(value) => onChange('personne', value)}
        />
      )}
      <FilterSelect
        label="Action"
        all="Toutes"
        options={ACTIONS}
        value={action ?? ''}
        onChange={(value) => onChange('action', value)}
      />
      <FilterSelect
        label="Période"
        all="12 derniers mois"
        options={PERIODS}
        value={periode ?? ''}
        onChange={(value) => onChange('periode', value)}
      />
      {(personne || action || periode) && (
        <Button
          variant="link"
          size="sm"
          className="text-primary"
          onClick={onReset}
        >
          Réinitialiser
        </Button>
      )}
    </div>
  )
}
