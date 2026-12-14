import { keepPreviousData } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useAdminOrganizationsIndex } from '@/api/generated'
import { OrganizationsTable } from '@/components/admin/OrganizationsTable'
import { PlatformFrame } from '@/components/admin/PlatformFrame'
import { PaginatedList } from '@/components/PaginatedList'
import { readPage } from '@/lib/pageParam'

export function OrganizationsPage() {
  const [search, setSearch] = useSearchParams()
  const query = useAdminOrganizationsIndex(
    { page: readPage(search) },
    { query: { placeholderData: keepPreviousData } },
  )

  return (
    <PlatformFrame>
      <title>Entreprises · Nexora</title>
      <PaginatedList
        query={query}
        item="entreprise"
        loadingLabel="Chargement des entreprises…"
        emptyText="Aucune entreprise."
        onPageChange={(page) => setSearch({ page: String(page) })}
      >
        {(organizations) => (
          <OrganizationsTable organizations={organizations} />
        )}
      </PaginatedList>
    </PlatformFrame>
  )
}
