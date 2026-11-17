/**
 * Pet selecionado no menu lateral, persistido no localStorage.
 * Exposto como store externo para ser lido com useSyncExternalStore.
 */
const KEY = 'esnupi.selectedPetId'
const listeners = new Set<() => void>()
let memoryValue: number | null = null

function read(): number | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === null ? null : Number(raw)
  } catch {
    return memoryValue
  }
}

export const selectedPetStore = {
  getSnapshot: read,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  set(id: number | null) {
    if (id === read()) return
    memoryValue = id
    try {
      if (id === null) localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, String(id))
    } catch {
      // Sem storage, fica só em memória.
    }
    listeners.forEach((listener) => listener())
  },
}
