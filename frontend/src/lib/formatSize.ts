const KILOBYTE = 1024
const MEGABYTE = KILOBYTE * KILOBYTE

const kilobytes = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const megabytes = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

/** "640 Ko", "1,2 Mo". A file that is not empty has at least 1 Ko. */
export const formatSize = (bytes: number) =>
  bytes < MEGABYTE
    ? `${kilobytes.format(Math.ceil(bytes / KILOBYTE))} Ko`
    : `${megabytes.format(bytes / MEGABYTE)} Mo`
