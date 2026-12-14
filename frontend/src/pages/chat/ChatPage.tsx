import { last } from 'lodash-es'
import { useParams } from 'react-router'
import { ApiError } from '@/api/error'
import { httpStatus } from '@/api/httpStatus'
import { useConversation } from '@/api/mocks/useConversations'
import { useCreditBalance } from '@/api/mocks/useCreditBalance'
import { ChatWelcome } from '@/components/chat/ChatWelcome'
import { ConversationList } from '@/components/chat/ConversationList'
import { ConversationPanel } from '@/components/chat/ConversationPanel'
import { CreditBadge } from '@/components/chat/CreditBadge'
import { CreditsExhausted } from '@/components/chat/CreditsExhausted'
import { ExchangeList } from '@/components/chat/ExchangeList'
import { ExchangeSkeleton } from '@/components/chat/ExchangeSkeleton'
import { QuestionForm } from '@/components/chat/QuestionForm'
import { useAsk } from '@/components/chat/useAsk'
import { DemoBadge } from '@/components/DemoBadge'
import { LoadError } from '@/components/LoadError'
import { PageHeader } from '@/components/PageHeader'
import { isRunning } from '@/lib/exchange'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'

export function ChatPage() {
  const { conversationId } = useParams()
  const { data, error, isLoading, refetch } = useConversation(conversationId)
  const ask = useAsk(data)
  const { data: balance } = useCreditBalance()
  const lastExchange = last(data?.exchanges)
  const hasNoCredits = balance === 0
  const isBlocked =
    hasNoCredits ||
    (conversationId !== undefined && !data) ||
    (lastExchange !== undefined && isRunning(lastExchange))

  if (error instanceof ApiError && error.status === httpStatus.notFound) {
    return <NotFoundPage />
  }

  return (
    <>
      <title>Chat · Nexora</title>
      <PageHeader
        title="Chat"
        description="Réponses tirées uniquement des documents auxquels vous avez accès"
      >
        <DemoBadge />
      </PageHeader>
      {/* Each card scrolls on its own: the question field stays in view. */}
      <div className="flex h-[calc(100svh-15.75rem)] min-h-[360px] gap-4 sm:h-[calc(100svh-13rem)]">
        <aside className="hidden w-[250px] shrink-0 flex-col rounded-xl border bg-card p-3 shadow-xs lg:flex">
          <ConversationList />
        </aside>
        <section
          aria-label="Conversation"
          className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-xs"
        >
          <div className="flex h-[51px] shrink-0 items-center gap-2.5 border-zinc-100 border-b px-4">
            <ConversationPanel />
            <h2 className="min-w-0 flex-1 truncate font-semibold text-sm">
              {data?.title ?? (conversationId ? '' : 'Nouvelle conversation')}
            </h2>
            <CreditBadge />
          </div>
          {!conversationId && <ChatWelcome isBlocked={isBlocked} onAsk={ask} />}
          {isLoading && <ExchangeSkeleton />}
          {error && (
            <div className="flex-1 p-4">
              <LoadError onRetry={refetch} />
            </div>
          )}
          {data && (
            <ExchangeList
              key={data.id}
              exchanges={data.exchanges}
              onRetry={
                isBlocked ? undefined : ({ id, question }) => ask(question, id)
              }
            />
          )}
          <div className="mx-auto w-full max-w-[820px] px-3 pb-4 sm:px-7">
            {hasNoCredits && <CreditsExhausted />}
            <QuestionForm
              isBlocked={isBlocked}
              isDisabled={hasNoCredits}
              placeholder={
                hasNoCredits
                  ? 'Plus de crédits pour poser une question'
                  : 'Posez une question sur vos documents…'
              }
              onAsk={ask}
            />
          </div>
        </section>
      </div>
    </>
  )
}
