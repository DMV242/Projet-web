import { map } from 'lodash-es'
import { CircleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { FileRefusal } from '@/lib/checkFiles'

interface FileRefusalsProps {
  refusals: FileRefusal[]
}

/** The files that were not added, each with its reason. */
export function FileRefusals({ refusals }: FileRefusalsProps) {
  return (
    refusals.length > 0 && (
      <Alert variant="destructive" className="min-w-0 flex-[1_1_300px]">
        <CircleAlert aria-hidden />
        <AlertDescription>
          <ul className="flex flex-col gap-1 leading-[1.45]">
            {map(refusals, ({ name, reason }, index) => (
              // Two files can have the same name.
              <li key={`${index}-${name}`} className="break-words">
                <strong className="break-all">« {name} »</strong> {reason}
              </li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    )
  )
}
