import { map } from 'lodash-es'
import type { Person, StoredDocument } from './document.ts'

const chloe: Person = { id: 9001, name: 'Chloé Petit' }
const karim: Person = { id: 9002, name: 'Karim Benali' }

type Example = Omit<StoredDocument, 'id' | 'created_at' | 'description'> & {
  daysAgo: number
  description?: string
}

const getExamples = (user: Person): Example[] => [
  {
    title: 'Inventaire_decembre.docx',
    format: 'docx',
    size: 220_000,
    daysAgo: 0,
    owner: user,
    shares: [],
    analysis: { status: 'running', progress: 62 },
  },
  {
    title: 'Contrat_fournisseur_farine.docx',
    description: 'Contrat signé avec le moulin, valable jusqu’en 2028.',
    format: 'docx',
    size: 655_000,
    daysAgo: 2,
    owner: user,
    shares: [{ person: chloe, right: 'read' }],
    analysis: { status: 'done' },
  },
  {
    title: 'Procedure_hygiene_2026.pdf',
    format: 'pdf',
    size: 1_260_000,
    daysAgo: 4,
    owner: user,
    shares: [],
    analysis: { status: 'done' },
  },
  {
    title: 'Planning_equipes.txt',
    format: 'txt',
    size: 12_300,
    daysAgo: 6,
    owner: user,
    shares: [],
    analysis: { status: 'done' },
  },
  {
    title: 'Scan_facture_four.pdf',
    format: 'pdf',
    size: 3_980_000,
    daysAgo: 7,
    owner: user,
    shares: [],
    analysis: { status: 'failed', reason: 'no_text' },
  },
  {
    title: 'Fiches_recettes.txt',
    format: 'txt',
    size: 86_000,
    daysAgo: 12,
    owner: user,
    shares: [],
    analysis: { status: 'done' },
  },
  {
    title: 'Liste_allergenes.docx',
    format: 'docx',
    size: 98_000,
    daysAgo: 16,
    owner: chloe,
    shares: [{ person: user, right: 'write' }],
    analysis: { status: 'done' },
  },
  {
    title: 'Notes_reunion_equipe.txt',
    format: 'txt',
    size: 8_200,
    daysAgo: 19,
    owner: karim,
    shares: [{ person: user, right: 'read' }],
    analysis: { status: 'done' },
  },
  {
    title: 'Bulletins_salaire_nov.pdf',
    format: 'pdf',
    size: 2_200_000,
    daysAgo: 13,
    owner: chloe,
    shares: [],
    analysis: { status: 'done' },
  },
  {
    title: 'Contrat_bail_boutique.pdf',
    format: 'pdf',
    size: 4_610_000,
    daysAgo: 41,
    owner: karim,
    shares: [],
    analysis: { status: 'done' },
  },
]

/** Documents of a company, seen by one of its users: some are theirs. */
export const getExampleDocuments = (user: Person, now: Date) =>
  map(getExamples(user), ({ daysAgo, ...example }, index): StoredDocument => {
    const date = new Date(now)
    date.setDate(date.getDate() - daysAgo)

    return {
      description: null,
      ...example,
      id: index + 1,
      created_at: date.toISOString(),
    }
  })
