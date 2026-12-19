import { map } from 'lodash-es'
import { exampleAnswers } from '@/api/mocks/exampleAnswers'
import { useDocumentCount } from '@/api/mocks/useDocumentCount'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'
import { useCurrentUser } from '@/session/useCurrentUser'

const SPHERE =
  'bg-[radial-gradient(circle_at_32%_28%,#FFFFFF_0%,#FED7AA_16%,#F97316_48%,#9A3412_78%,#431407_100%)] shadow-[0_18px_40px_rgba(234,88,12,0.35),inset_-8px_-10px_20px_rgba(67,20,7,0.45),inset_6px_6px_14px_rgba(255,255,255,0.35)]'

interface ChatWelcomeProps {
  isBlocked: boolean
  onAsk: (question: string) => void
}

/** Start of a conversation: what the assistant knows, and three questions. */
export function ChatWelcome({ isBlocked, onAsk }: ChatWelcomeProps) {
  const user = useCurrentUser()
  const { data: count, isPending } = useDocumentCount()
  const [firstName] = user.name.split(' ')

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[820px] animate-arrive flex-col items-center gap-3.5 px-4 py-8 text-center sm:px-7 sm:pt-16">
        <div aria-hidden className={`size-[76px] rounded-full ${SPHERE}`} />
        <h2 className="text-balance font-semibold text-[22px] tracking-[-0.03em] sm:text-[26px]">
          Bonjour {firstName}, que cherchez-vous ?
        </h2>
        {isPending ? (
          <Skeleton className="h-10 w-full max-w-[460px]" />
        ) : (
          <p className="max-w-[460px] text-muted-foreground text-sm leading-normal">
            Nexora répond à partir de vos documents et de ceux partagés avec
            vous
            {count !== undefined && ` (${pluralize(count, 'document')})`}, et
            cite toujours ses sources.
          </p>
        )}
        <ul className="grid w-full gap-2.5 pt-2.5 text-left sm:grid-cols-3">
          {map(exampleAnswers, ({ topic, question }) => (
            <li key={question}>
              <Button
                type="button"
                variant="outline"
                disabled={isBlocked}
                onClick={() => onAsk(question)}
                className="h-full w-full flex-col items-start justify-start whitespace-normal rounded-xl p-3.5 text-left font-normal text-[13px] leading-[1.45] shadow-none"
              >
                <Badge variant="warning">{topic}</Badge>
                <span className="text-pretty">{question}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
