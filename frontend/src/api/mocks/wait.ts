/** Imitates the time of a server. Rejects as soon as the signal aborts. */
export function wait(duration: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop)
      resolve()
    }, duration)

    if (signal?.aborted) {
      stop()
    } else {
      signal?.addEventListener('abort', stop, { once: true })
    }
  })
}
