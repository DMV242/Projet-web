import { cn } from 'cn'
import { map } from 'lodash-es'
import { Plus } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { useConversations } from '@/api/mocks/useConversations'
import { ConversationListSkeleton } from '@/components/chat/ConversationListSkeleton'
import { LoadError } from '@/components/LoadError'
import { Button } from '@/components/ui/button'
import { groupByPeriod } from '@/lib/conversationPeriods'
import { getConversationPath, paths } from '@/paths'

interface ConversationListProps {
  // Closes the panel on small screens.
  onChoose?: () => void
}

export function ConversationList({ onChoose }: ConversationListProps) {
  const { conversationId } = useParams()
  const { data, isPending, isError, refetch } = useConversations()

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <Button asChild className="w-full shrink-0">
        <Link to={paths.chat} onClick={onChoose}>
          <Plus aria-hidden />
          Nouvelle conversation
        </Link>
      </Button>
      <nav
        aria-label="Conversations"
        className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 pb-1"
      >
        {isPending && <ConversationListSkeleton />}
        {isError && <LoadError onRetry={refetch} />}
        {data?.length === 0 && (
          <p className="px-2.5 py-2 text-[13px] text-muted-foreground">
            Aucune conversation pour le moment.
          </p>
        )}
        {map(groupByPeriod(data ?? [], new Date()), ({ period, items }) => (
          <section key={period}>
            <h2 className="px-2.5 pt-1.5 pb-1 text-muted-foreground text-xs">
              {period}
            </h2>
            <ul>
              {map(items, ({ id, title }) => (
                <li key={id} className="animate-appear">
                  <Link
                    to={getConversationPath(id)}
                    onClick={onChoose}
                    title={title}
                    aria-current={id === conversationId ? 'page' : undefined}
                    className={cn(
                      'block truncate rounded-lg px-2.5 py-2 text-[13px] text-zinc-700 outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-3 focus-visible:ring-ring/25',
                      id === conversationId &&
                        'bg-zinc-100 font-medium text-foreground hover:bg-zinc-100',
                    )}
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  )
}
