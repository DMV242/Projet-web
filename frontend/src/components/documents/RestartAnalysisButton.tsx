import { RefreshCw } from 'lucide-react'
import type { DocumentResource } from '@/api/mocks/document'
import { useRestartAnalysis } from '@/api/mocks/useDocumentActions'
import { IconAction } from '@/components/IconAction'

interface RestartAnalysisButtonProps {
  document: DocumentResource
}

export function RestartAnalysisButton({
  document: { id, title },
}: RestartAnalysisButtonProps) {
  const { mutate, isPending, isError } = useRestartAnalysis()

  return (
    <IconAction
      icon={RefreshCw}
      label="Relancer l’analyse"
      target={title}
      isPending={isPending}
      hasFailed={isError}
      onClick={() => mutate(id)}
    />
  )
}
