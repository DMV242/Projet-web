import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { LoadError } from '@/components/LoadError'
import { TableEmpty } from '@/components/TableEmpty'
import { TableSkeleton } from '@/components/TableSkeleton'
import { searchText } from '@/lib/searchText'

interface ListContentProps<Item> {
  query: Pick<UseQueryResult, 'isError' | 'refetch'>
  // Absent until they are read.
  documents: Item[] | undefined
  // Text searched in the titles.
  text: string
  empty: ReactNode
  // Table of the documents found.
  children: (found: Item[]) => ReactNode
}

/** A list of documents in all its states: loading, error, empty, filtered. */
export function ListContent<Item extends { title: string }>({
  query,
  documents,
  text,
  empty,
  children,
}: ListContentProps<Item>) {
  if (!documents) {
    return query.isError ? (
      <LoadError onRetry={query.refetch} />
    ) : (
      <TableSkeleton label="Chargement des documents…" />
    )
  }

  if (documents.length === 0) {
    return empty
  }

  const found = searchText(documents, text, ({ title }) => title)

  return (
    <>
      {children(found)}
      {found.length === 0 && (
        <TableEmpty>{`Aucun titre ne correspond à « ${text} ».`}</TableEmpty>
      )}
    </>
  )
}
