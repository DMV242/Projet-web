import { formatNumber } from './formatNumber.ts'

const rules = new Intl.PluralRules('fr-FR')

/** "1 membre", "6 membres". Works for the words that take an "s". */
export const pluralize = (count: number, word: string) =>
  `${formatNumber(count)} ${word}${rules.select(count) === 'one' ? '' : 's'}`
