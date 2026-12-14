import { map } from 'lodash-es'
import type { AnalysisResult, Person, StoredDocument } from './document.ts'

const chloe = { id: 9001, name: 'Chloé Petit', email: 'chloe@exemple.fr' }
const karim = { id: 9002, name: 'Karim Benali', email: 'karim@exemple.fr' }
const sophie = { id: 9003, name: 'Sophie Garnier', email: 'sophie@exemple.fr' }

export const exampleColleagues: Person[] = [chloe, karim, sophie]

type Example = Omit<
  StoredDocument,
  'id' | 'created_at' | 'description' | 'analysis' | 'deletion'
> & {
  daysAgo: number
  // Default: analysed.
  result?: AnalysisResult
  deleted?: { daysAgo: number; by: Person }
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
  },
  {
    title: 'Contrat_fournisseur_farine.docx',
    description: 'Contrat signé avec le moulin, valable jusqu’en 2028.',
    format: 'docx',
    size: 655_000,
    daysAgo: 2,
    owner: user,
    shares: [{ person: chloe, right: 'read' }],
  },
  {
    title: 'Procedure_hygiene_2026.pdf',
    format: 'pdf',
    size: 1_260_000,
    daysAgo: 4,
    owner: user,
    shares: [],
  },
  {
    title: 'Planning_equipes.txt',
    format: 'txt',
    size: 12_300,
    daysAgo: 6,
    owner: user,
    shares: [],
  },
  {
    title: 'Scan_facture_four.pdf',
    format: 'pdf',
    size: 3_980_000,
    daysAgo: 7,
    owner: user,
    shares: [],
    result: { status: 'failed', reason: 'no_text' },
  },
  {
    title: 'Fiches_recettes.txt',
    format: 'txt',
    size: 86_000,
    daysAgo: 12,
    owner: user,
    shares: [],
  },
  {
    title: 'Liste_allergenes.docx',
    format: 'docx',
    size: 98_000,
    daysAgo: 16,
    owner: chloe,
    shares: [{ person: user, right: 'write' }],
  },
  {
    title: 'Notes_reunion_equipe.txt',
    format: 'txt',
    size: 8_200,
    daysAgo: 19,
    owner: karim,
    shares: [{ person: user, right: 'read' }],
  },
  {
    title: 'Bulletins_salaire_nov.pdf',
    format: 'pdf',
    size: 2_200_000,
    daysAgo: 13,
    owner: chloe,
    shares: [],
  },
  {
    title: 'Contrat_bail_boutique.pdf',
    format: 'pdf',
    size: 4_610_000,
    daysAgo: 41,
    owner: karim,
    shares: [],
  },
  {
    title: 'Ancien_planning_2025.txt',
    format: 'txt',
    size: 11_000,
    daysAgo: 60,
    owner: user,
    shares: [{ person: chloe, right: 'read' }],
    deleted: { daysAgo: 1, by: user },
  },
  {
    title: 'Devis_vitrine.pdf',
    format: 'pdf',
    size: 740_000,
    daysAgo: 48,
    owner: user,
    shares: [],
    deleted: { daysAgo: 12, by: user },
  },
  {
    title: 'Brouillon_menu_noel.docx',
    format: 'docx',
    size: 130_000,
    daysAgo: 35,
    owner: chloe,
    shares: [{ person: user, right: 'write' }],
    deleted: { daysAgo: 22, by: chloe },
  },
  {
    title: 'Tarifs_2024.pdf',
    format: 'pdf',
    size: 390_000,
    daysAgo: 90,
    owner: karim,
    shares: [{ person: user, right: 'write' }],
    deleted: { daysAgo: 26, by: karim },
  },
]

function getDateAgo(now: Date, days: number) {
  const date = new Date(now)
  date.setDate(date.getDate() - days)

  return date.toISOString()
}

/** Documents of a company, seen by one of its users: some are theirs. */
export const getExampleDocuments = (user: Person, now: Date) =>
  map(
    getExamples(user),
    ({ daysAgo, result, deleted, ...example }, index): StoredDocument => ({
      description: null,
      ...example,
      id: index + 1,
      created_at: getDateAgo(now, daysAgo),
      // The one of today is still running.
      analysis: {
        started_at: getDateAgo(now, daysAgo),
        result: result ?? { status: 'done' },
      },
      deletion: deleted
        ? { at: getDateAgo(now, deleted.daysAgo), by: deleted.by }
        : null,
    }),
  )
