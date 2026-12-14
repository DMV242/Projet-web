import { z } from 'zod'

const KEY = 'nexora.token'
const tokenSchema = z.string().min(1)

const read = (storage: Storage) =>
  tokenSchema.safeParse(storage.getItem(KEY)).data

export const getToken = () => read(sessionStorage) ?? read(localStorage)

// "Stay connected" keeps the token after the browser closes.
export function saveToken(token: string, remember: boolean) {
  clearToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(KEY)
  localStorage.removeItem(KEY)
}
