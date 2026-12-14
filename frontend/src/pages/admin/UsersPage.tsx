import { keepPreviousData } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useAdminUsersIndex } from '@/api/generated'
import { AccountsTable } from '@/components/admin/AccountsTable'
import { PlatformFrame } from '@/components/admin/PlatformFrame'
import { PaginatedList } from '@/components/PaginatedList'
import { readPage } from '@/lib/pageParam'

export function UsersPage() {
  const [search, setSearch] = useSearchParams()
  const query = useAdminUsersIndex(
    { page: readPage(search) },
    { query: { placeholderData: keepPreviousData } },
  )

  return (
    <PlatformFrame>
      <title>Utilisateurs · Nexora</title>
      <PaginatedList
        query={query}
        item="utilisateur"
        loadingLabel="Chargement des utilisateurs…"
        emptyText="Aucun utilisateur."
        onPageChange={(page) => setSearch({ page: String(page) })}
      >
        {(accounts) => <AccountsTable accounts={accounts} />}
      </PaginatedList>
    </PlatformFrame>
  )
}
