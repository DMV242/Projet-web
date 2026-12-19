import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { type QuestionValues, questionSchema } from '@/schemas/question'

interface QuestionFormProps {
  // Nothing can be sent yet: the next question can still be written.
  isBlocked: boolean
  // Nothing can be written either.
  isDisabled: boolean
  placeholder: string
  onAsk: (question: string) => void
}

export function QuestionForm({
  isBlocked,
  isDisabled,
  placeholder,
  onAsk,
}: QuestionFormProps) {
  const { formState, handleSubmit, register, reset } = useForm<QuestionValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { question: '' },
    mode: 'onChange',
  })
  const canSend = !isBlocked && formState.isValid

  const submit = handleSubmit(({ question }) => {
    onAsk(question)
    reset()
  })

  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // While composing, Enter accepts a character (accents, Japanese…).
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return
    }

    event.preventDefault()

    if (canSend) {
      submit()
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 rounded-[14px] border bg-card p-1.5 pl-2 shadow-[0_8px_24px_rgba(24,24,27,0.08)] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/25"
    >
      <Textarea
        aria-label="Votre question"
        placeholder={placeholder}
        rows={1}
        disabled={isDisabled}
        onKeyDown={sendOnEnter}
        className="max-h-40 min-h-9 resize-none border-0 bg-transparent py-1.5 placeholder:truncate focus-visible:ring-0"
        {...register('question')}
      />
      <Button
        type="submit"
        size="icon"
        aria-label="Envoyer"
        disabled={!canSend}
      >
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}
