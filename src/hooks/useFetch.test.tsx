import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFetch } from './useFetch'

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('useFetch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('busca ao montar e expõe os dados', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{ id: 1, name: 'Thor' }]))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFetch<{ id: number; name: string }[]>('/pets'))

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual([{ id: 1, name: 'Thor' }])
    expect(result.current.error).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith('/api/pets', expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it('expõe o erro com a mensagem do padrão {"error": "..."}', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: 'Pet não encontrado' }, 404)))

    const { result } = renderHook(() => useFetch('/pets/99'))

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.message).toBe('Pet não encontrado')
    expect(result.current.loading).toBe(false)
  })

  it('refetch busca de novo mantendo os dados atuais enquanto carrega', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(['a']))
      .mockResolvedValueOnce(jsonResponse(['a', 'b']))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFetch<string[]>('/itens'))
    await waitFor(() => expect(result.current.data).toEqual(['a']))

    act(() => result.current.refetch())
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toEqual(['a'])

    await waitFor(() => expect(result.current.data).toEqual(['a', 'b']))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('cancela a requisição ao desmontar', () => {
    let signal: AbortSignal | undefined
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        signal = init.signal ?? undefined
        return new Promise<Response>(() => {})
      }),
    )

    const { unmount } = renderHook(() => useFetch('/pets'))
    expect(signal?.aborted).toBe(false)
    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('ignora a resposta antiga quando o caminho muda', async () => {
    const resolvers: Record<string, (response: Response) => void> = {}
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => new Promise<Response>((resolve) => (resolvers[url] = resolve))),
    )

    const { result, rerender } = renderHook(({ path }) => useFetch<string>(path), {
      initialProps: { path: '/pets/1' },
    })
    rerender({ path: '/pets/2' })

    await act(async () => resolvers['/api/pets/2'](jsonResponse('pet 2')))
    await act(async () => resolvers['/api/pets/1'](jsonResponse('pet 1')))

    expect(result.current.data).toBe('pet 2')
  })

  it('não busca nada com caminho null', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFetch(null))

    expect(result.current.loading).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
