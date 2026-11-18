export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const TOKEN_KEY = 'esnupi.token'

/** Guarda do token JWT. O localStorage pode lançar (modo privado), por isso o try/catch. */
export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // Sem storage, a sessão dura só enquanto a aba estiver aberta.
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Nada a limpar.
    }
  },
}

let unauthorizedHandler: (() => void) | null = null

/** O AuthProvider registra aqui o que fazer quando uma chamada autenticada recebe 401. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

const defaultMessages: Record<number, string> = {
  400: 'Não foi possível processar o pedido. Revise os dados e tente novamente.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para acessar este recurso.',
  404: 'Não encontramos o que você procurava.',
  422: 'Alguns dados estão inválidos. Revise o formulário.',
}

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
      return body.error
    }
  } catch {
    // Corpo vazio ou fora do padrão {"error": "..."}.
  }
  return defaultMessages[res.status] ?? 'O servidor não respondeu como esperado. Tente novamente em instantes.'
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenStorage.get()
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`/api${path}`, { ...options, headers })
  if (!res.ok) {
    if (res.status === 401 && token) unauthorizedHandler?.()
    throw new ApiError(res.status, await readErrorMessage(res))
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

/** Mensagem para exibir ao usuário a partir de qualquer erro lançado pelo cliente. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
}
