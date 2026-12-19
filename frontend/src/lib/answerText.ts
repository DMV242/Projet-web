interface AnswerPart {
  kind: 'text' | 'strong' | 'citation'
  value: string
}

// A bold text stays open until its closing stars arrive.
const MARKS = /\*\*(?<strong>.+?)(?:\*\*|$)|\[(?<citation>\d+)\]/g
// The start of a mark, at the end of a text that is still arriving.
const UNFINISHED_MARK = /(?:\*{1,2}|\[\d*)$/
const CITATION = /\s?\[\d+\]/g

/** Splits an answer into plain text, **bold** text and [1] citations. */
export function parseAnswer(answer: string): AnswerPart[] {
  const text = answer.replace(UNFINISHED_MARK, '')
  const parts: AnswerPart[] = []
  let position = 0

  for (const match of text.matchAll(MARKS)) {
    const { strong, citation } = match.groups ?? {}

    if (match.index > position) {
      parts.push({ kind: 'text', value: text.slice(position, match.index) })
    }
    parts.push(
      citation
        ? { kind: 'citation', value: citation }
        : { kind: 'strong', value: strong },
    )
    position = match.index + match[0].length
  }

  if (position < text.length) {
    parts.push({ kind: 'text', value: text.slice(position) })
  }

  return parts
}

/** The answer without its marks, to copy it or read it aloud. */
export const toPlainText = (answer: string) =>
  answer.replaceAll('**', '').replace(CITATION, '')
