import { map } from 'lodash-es'
import { getSourceId } from '@/components/chat/sourceId'
import { parseAnswer } from '@/lib/answerText'

interface AnswerTextProps {
  exchangeId: string
  answer: string
}

/** The answer with its bold words, and a link from each number to its source. */
export function AnswerText({ exchangeId, answer }: AnswerTextProps) {
  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-[1.7]">
      {map(parseAnswer(answer), ({ kind, value }, index) => {
        if (kind === 'strong') {
          return <strong key={index}>{value}</strong>
        }

        if (kind === 'citation') {
          return (
            <a
              key={index}
              href={`#${getSourceId(exchangeId, value)}`}
              aria-label={`Source ${value}`}
              className="inline-flex h-[18px] items-center rounded-md bg-orange-50 px-[5px] font-medium text-primary text-xs transition-colors hover:bg-orange-100"
            >
              {value}
            </a>
          )
        }

        return value
      })}
    </p>
  )
}
