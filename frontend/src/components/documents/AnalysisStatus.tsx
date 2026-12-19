import type { Analysis } from '@/api/mocks/document'
import { Badge } from '@/components/ui/badge'

const reasons = {
  no_text: 'Aucun texte lisible (PDF scanné)',
}

interface AnalysisStatusProps {
  analysis: Analysis
}

/** Tells if the assistant can use the document, or why not. */
export function AnalysisStatus({ analysis }: AnalysisStatusProps) {
  if (analysis.status === 'done') {
    return (
      <Badge variant="success" className="animate-appear">
        Analysé
      </Badge>
    )
  }

  const isRunning = analysis.status === 'running'

  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant={isRunning ? 'warning' : 'destructive'}>
        {isRunning ? 'Analyse en cours' : 'Échec'}
      </Badge>
      <span className="text-muted-foreground text-xs">
        {isRunning ? `${analysis.progress} %` : reasons[analysis.reason]}
      </span>
    </div>
  )
}
