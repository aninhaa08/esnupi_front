import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, setUnauthorizedHandler, tokenStorage } from './client'

const response = (body: unknown, status: number) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status })

describe('api client', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    tokenStorage.clear()
    setUnauthorizedHandler(null)
  })

  it('envia o token no header Authorization', async () => {
    tokenStorage.set('abc123')
    const fetchMock = vi.fn().mockResolvedValue(response({ ok: true }, 200))
    vi.stubGlobal('fetch', fetchMock)

    await api('/pets')

    const headers = fetchMock.mock.calls[0][1].headers as Headers
    expect(headers.get('Authorization')).toBe('Bearer abc123')
  })

  it('lança ApiError com status e mensagem do servidor', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: 'Nome é obrigatório' }, 422)))

    await expect(api('/pets', { method: 'POST' })).rejects.toMatchObject({
      status: 422,
      message: 'Nome é obrigatório',
    })
  })

  it('usa mensagem padrão quando o corpo não segue o contrato', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 500 })))

    const error = await api('/pets').catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).message).toMatch(/servidor/)
  })

  it('avisa o handler de 401 só quando havia token', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: 'Credenciais inválidas' }, 401)))

    await expect(api('/auth/login', { method: 'POST' })).rejects.toBeInstanceOf(ApiError)
    expect(handler).not.toHaveBeenCalled()

    tokenStorage.set('vencido')
    await expect(api('/pets')).rejects.toBeInstanceOf(ApiError)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('retorna undefined em 204', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(undefined, 204)))
    await expect(api('/pets/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})
