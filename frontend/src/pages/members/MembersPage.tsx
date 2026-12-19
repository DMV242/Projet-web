import { useState } from 'react'
import { useMembersIndex } from '@/api/generated'
import { LoadError } from '@/components/LoadError'
import { MembersFrame } from '@/components/members/MembersFrame'
import { MembersTable } from '@/components/members/MembersTable'
import { SearchField } from '@/components/SearchField'
import { TableEmpty } from '@/components/TableEmpty'
import { TableSkeleton } from '@/components/TableSkeleton'
import { searchText } from '@/lib/searchText'

export function MembersPage() {
  const { data: members, isError, refetch } = useMembersIndex()
  const [text, setText] = useState('')
  const found = searchText(
    members ?? [],
    text,
    ({ name, email }) => `${name} ${email}`,
  )

  return (
    <MembersFrame
      toolbar={
        <SearchField
          label="Rechercher un membre"
          value={text}
          onChange={setText}
        />
      }
    >
      <title>Membres · Nexora</title>
      {members && <MembersTable members={found} />}
      {members && found.length === 0 && (
        <TableEmpty>{`Aucun membre ne correspond à « ${text} ».`}</TableEmpty>
      )}
      {!members &&
        (isError ? (
          <LoadError onRetry={refetch} />
        ) : (
          <TableSkeleton label="Chargement des membres…" />
        ))}
    </MembersFrame>
  )
}
