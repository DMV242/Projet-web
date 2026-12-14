import type { ActivityLogResource } from '../api/generated/schemas/activityLogResource.zod.ts'

// Shown when the element has no name, or no longer exists.
const labels = new Map([
  ['organization', 'Paramètres de l’entreprise'],
  ['invitation', 'Invitation annulée ou remplacée'],
])

export const getSubjectLabel = (subject: ActivityLogResource['subject']) =>
  subject ? (subject.name ?? labels.get(subject.type) ?? '—') : '—'
