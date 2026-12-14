import type { Source } from './answerEvent.ts'

interface ExampleAnswer {
  topic: string
  question: string
  text: string
  sources: Source[]
}

export const exampleAnswers: ExampleAnswer[] = [
  {
    topic: 'Hygiène',
    question: 'À quelle température régler la chambre froide ?',
    text: 'La chambre froide doit rester entre **0 °C et +3 °C**. Le responsable de production note le relevé deux fois par jour et signe la feuille de suivi [1]. Un écart de plus de 2 °C est signalé à la gérante et les produits concernés sont isolés [2].',
    sources: [
      {
        number: 1,
        title: 'Procedure_hygiene_2026.pdf',
        format: 'pdf',
        page: 4,
        excerpt:
          '…entre 0 et +3 °C, relevé matin et soir par le responsable de production…',
      },
      {
        number: 2,
        title: 'Procedure_hygiene_2026.pdf',
        format: 'pdf',
        page: 5,
        excerpt: '…tout écart supérieur à 2 °C est signalé à la gérance…',
      },
    ],
  },
  {
    topic: 'Contrats',
    question: 'Quel est le préavis du contrat farine ?',
    text: 'Le contrat se résilie avec un préavis de **trois mois**, par lettre recommandée [1].',
    sources: [
      {
        number: 1,
        title: 'Contrat_fournisseur_farine.docx',
        format: 'docx',
        page: 2,
        excerpt:
          '…chaque partie peut résilier le contrat avec un préavis de trois mois…',
      },
    ],
  },
  {
    topic: 'Planning',
    question: 'Qui ouvre la boutique le dimanche ?',
    text: '**Chloé** ouvre la boutique le dimanche à 6 h 30. Bruno la remplace un dimanche sur quatre [1].',
    sources: [
      {
        number: 1,
        title: 'Planning_equipes.txt',
        format: 'txt',
        page: null,
        excerpt: '…dimanche, ouverture 6 h 30 : Chloé (Bruno en semaine 4)…',
      },
    ],
  },
]

/** Answer to any other question, until the assistant exists. */
export const defaultAnswer: Pick<ExampleAnswer, 'text' | 'sources'> = {
  text: 'Ceci est une **réponse d’exemple** : l’assistant n’est pas encore relié à vos documents. Il citera ici le passage utilisé [1].',
  sources: [
    {
      number: 1,
      title: 'Document_exemple.pdf',
      format: 'pdf',
      page: 1,
      excerpt: '…le passage du document qui a servi à répondre…',
    },
  ],
}
