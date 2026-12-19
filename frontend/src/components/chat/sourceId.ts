/** Target of a citation: each answer numbers its sources from 1. */
export const getSourceId = (exchangeId: string, number: number | string) =>
  `${exchangeId}-source-${number}`
