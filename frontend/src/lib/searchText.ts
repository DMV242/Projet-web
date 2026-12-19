import { deburr, every, filter, toLower, words } from 'lodash-es'

const normalize = (text: string) => toLower(deburr(text))

/** Keeps the items that contain every word, whatever the accents and the case. */
export function searchText<Item>(
  items: Item[],
  text: string,
  getText: (item: Item) => string,
): Item[] {
  const searched = words(normalize(text), /\S+/g)

  return filter(items, (item) => {
    const content = normalize(getText(item))

    return every(searched, (word) => content.includes(word))
  })
}
