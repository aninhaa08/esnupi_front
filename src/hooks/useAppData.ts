import { useContext } from 'react'
import { AppDataContext } from '../context/AppDataContext'
import type { AppDataContextValue } from '../context/AppDataContext'

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData precisa estar dentro do <AppLayout>.')
  return context
}
