import { forEach } from 'lodash-es'
import { documentFileSchema } from '../schemas/documentFile.ts'

/** A file that was not added, and why. */
export interface FileRefusal {
  name: string
  reason: string
}

/** Separates the files to send from the ones to refuse. */
export function checkFiles(files: Iterable<File>) {
  const accepted: File[] = []
  const refusals: FileRefusal[] = []

  forEach([...files], (file) => {
    const { success, error } = documentFileSchema.safeParse(file)

    if (success) {
      accepted.push(file)
    } else {
      refusals.push({ name: file.name, reason: error.issues[0].message })
    }
  })

  return { accepted, refusals }
}
