/**
 * Values of a link received by email. They sit after the "#", which browsers
 * never send to a server.
 */
export const getLinkValue = (hash: string, name: string) =>
  new URLSearchParams(hash.replace(/^#/, '')).get(name) ?? undefined
