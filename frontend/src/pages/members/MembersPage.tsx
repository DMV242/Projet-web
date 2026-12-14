import { useState } from 'react'
import { useMembersIndex } from '@/api/generated'
import { LoadError } from '@/components/LoadError'
import { MembersTable } from '@/components/members/MembersTable'
import { PageHeader } from '@/components/PageHeader'
import { SearchField } from '@/components/SearchField'
import { TableSkeleton } from '@/components/TableSkeleton'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'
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
    <>
      <title>Membres · Nexora</title>
      <PageHeader
        title="Membres"
        description={
          members ? (
            pluralize(members.length, 'membre')
          ) : (
            <Skeleton className="h-5 w-24" />
          )
        }
      />
      {isError && !members ? (
        <LoadError onRetry={refetch} />
      ) : (
        <section className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 shadow-xs">
          <div className="flex justify-end pb-2">
            <SearchField
              label="Rechercher un membre"
              value={text}
              onChange={setText}
            />
          </div>
          {members ? (
            <MembersTable members={found} />
          ) : (
            <TableSkeleton label="Chargement des membres…" />
          )}
          {members && found.length === 0 && (
            <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">
              Aucun membre ne correspond à « {text} ».
            </p>
          )}
        </section>
      )}
    </>
  )
}
