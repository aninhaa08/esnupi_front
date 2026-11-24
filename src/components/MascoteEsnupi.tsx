import { Component, lazy, Suspense, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

// O three.js só é baixado quando o mascote aparece de fato.
const MascoteCena = lazy(() => import('./MascoteCena'))

// Mesma largura em que o painel de alertas aparece (xl), com altura para caber embaixo dele.
const TELA_LARGA = '(min-width: 1280px) and (min-height: 760px)'

const temMatchMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'

const assinarTela = (avisar: () => void) => {
  if (!temMatchMedia()) return () => {}
  const consulta = window.matchMedia(TELA_LARGA)
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}
const telaLarga = () => temMatchMedia() && window.matchMedia(TELA_LARGA).matches

let webgl: boolean | undefined
const temWebGL = () => {
  if (webgl === undefined) {
    try {
      const canvas = document.createElement('canvas')
      webgl = Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
    } catch {
      webgl = false
    }
  }
  return webgl
}

/** Se o pedaço do three.js não carregar (rede, navegador), o mascote some sem derrubar a página. */
class SemMascoteSeFalhar extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    return this.state.falhou ? null : this.props.children
  }
}

/**
 * Mascote 3D do Esnupi, na coluna do painel de alertas.
 * Não aparece em telas menores nem em navegadores sem WebGL, e aí nem baixa o three.js.
 */
const MascoteEsnupi = () => {
  const mostrar = useSyncExternalStore(assinarTela, telaLarga, () => false)
  if (!mostrar || !temWebGL()) return null

  return (
    <SemMascoteSeFalhar>
      <Suspense fallback={<div className="h-80" />}>
        <MascoteCena />
      </Suspense>
    </SemMascoteSeFalhar>
  )
}

export default MascoteEsnupi
