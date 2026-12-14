import { map } from 'lodash-es'
import { shareRightSchema } from '@/api/mocks/document'
import { accessLabels } from '@/lib/documentRights'

export const rightOptions = map(shareRightSchema.options, (right) => ({
  value: right,
  label: accessLabels[right],
}))
