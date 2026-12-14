import { RefreshCw } from 'lucide-react'
import type { DocumentResource } from '@/api/mocks/document'
import { useRestartAnalysis } from '@/api/mocks/useRestartAnalysis'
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
      label={isError ? 'Échec : relancer encore' : 'Relancer l’analyse'}
      target={title}
      isPending={isPending}
      onClick={() => mutate(id)}
    />
  )
}
