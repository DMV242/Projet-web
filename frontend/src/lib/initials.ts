import { map, take, words } from 'lodash-es'

const MAX_INITIALS = 2

export function getInitials(name: string): string {
  return map(take(words(name), MAX_INITIALS), (word) => word.charAt(0))
    .join('')
    .toUpperCase()
}
