import { api } from './client'

export const saveRecord = <T>(path: string, id: number | null, body: unknown): Promise<T> =>
  api<T>(id === null ? path : `${path}/${id}`, {
    method: id === null ? 'POST' : 'PUT',
    body: JSON.stringify(body),
  })

export const deleteRecord = (path: string, id: number): Promise<void> =>
  api<void>(`${path}/${id}`, { method: 'DELETE' })
