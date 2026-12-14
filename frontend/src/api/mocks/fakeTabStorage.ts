/** For the tests: Node has no tab, a map stands for its storage. */
export function fakeTabStorage() {
  const values = new Map<string, string>()

  globalThis.sessionStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  } as unknown as Storage
}
