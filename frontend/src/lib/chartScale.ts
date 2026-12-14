const INTERVALS = 2
const ROUND = 5

/** Round ticks for an axis: 0, 15 and 30 rather than 0, 13 and 26. */
export function getTicks(max: number) {
  const step = Math.max(1, Math.ceil(max / INTERVALS / ROUND)) * ROUND

  return [0, step, step * INTERVALS]
}
