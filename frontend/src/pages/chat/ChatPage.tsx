import { map } from 'lodash-es'
import { ChatWelcome } from '@/components/chat/ChatWelcome'
import { ExchangeItem } from '@/components/chat/ExchangeItem'
import { QuestionForm } from '@/components/chat/QuestionForm'
import { useConversation } from '@/components/chat/useConversation'
import { DemoBadge } from '@/components/DemoBadge'
import { PageHeader } from '@/components/PageHeader'
import { useFollowScroll } from '@/hooks/useFollowScroll'

export function ChatPage() {
  const { exchanges, isAnswering, ask, stop } = useConversation()
  const { listRef, contentRef, onScroll, follow } = useFollowScroll()

  const askAndFollow = (question: string) => {
    follow()
    ask(question)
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
      {/* The conversation scrolls in its card: the question field stays in view. */}
      <section
        aria-label="Conversation"
        className="flex h-[calc(100svh-15.75rem)] min-h-[360px] flex-col overflow-hidden rounded-xl border bg-card shadow-xs sm:h-[calc(100svh-13rem)]"
      >
        <div
          ref={listRef}
          onScroll={onScroll}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div
            ref={contentRef}
            className="mx-auto w-full max-w-[820px] px-4 py-6 sm:px-7"
          >
            {exchanges.length === 0 ? (
              <ChatWelcome onAsk={askAndFollow} />
            ) : (
              <ol className="flex flex-col gap-7">
                {map(exchanges, (exchange) => (
                  <ExchangeItem
                    key={exchange.id}
                    exchange={exchange}
                    onStop={stop}
                  />
                ))}
              </ol>
            )}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[820px] px-3 pb-4 sm:px-7">
          <QuestionForm isAnswering={isAnswering} onAsk={askAndFollow} />
        </div>
      </section>
    </>
  )
}
