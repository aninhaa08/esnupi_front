import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

export interface UseFetchResult<T> {
  data: T | undefined
  loading: boolean
  error: Error | null
  refetch: () => void
}

interface FetchState<T> {
  /** Caminho e versão da última resposta recebida. */
  path: string | null
  key: string | null
  data: T | undefined
  error: Error | null
}

const toError = (error: unknown): Error =>
  error instanceof Error ? error : new Error('Falha inesperada ao buscar os dados.')

/**
 * Busca dados do servidor pelo cliente de API.
 *
 * - Busca ao montar e sempre que `path` muda; `null` deixa o hook parado.
 * - Cancela a requisição anterior (AbortController) ao desmontar ou trocar o caminho,
 *   o que evita atualizar componente desmontado e respostas fora de ordem.
 * - `refetch()` busca de novo mantendo os dados atuais na tela enquanto carrega.
 *
 * @example const { data, loading, error, refetch } = useFetch<Pet[]>('/pets')
 */
export function useFetch<T>(path: string | null): UseFetchResult<T> {
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<FetchState<T>>({ path: null, key: null, data: undefined, error: null })

  useEffect(() => {
    if (path === null) return
    const controller = new AbortController()
    const key = `${version}:${path}`

    api<T>(path, { signal: controller.signal })
      .then((data) => {
        // A resposta pode chegar depois do abort (ex.: durante o res.json()).
        if (controller.signal.aborted) return
        setState({ path, key, data, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState((previous) => ({
          path,
          key,
          data: previous.path === path ? previous.data : undefined,
          error: toError(error),
        }))
      })

    return () => controller.abort()
  }, [path, version])

  const refetch = useCallback(() => setVersion((current) => current + 1), [])

  // Tudo derivado na renderização: nada de setState síncrono dentro do efeito.
  const currentKey = path === null ? null : `${version}:${path}`
  const samePath = path !== null && state.path === path

  return {
    data: samePath ? state.data : undefined,
    loading: currentKey !== null && state.key !== currentKey,
    error: state.key === currentKey ? state.error : null,
    refetch,
  }
}
