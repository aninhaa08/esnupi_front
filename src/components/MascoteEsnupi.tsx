import { Component, lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { useMatch } from 'react-router-dom'
import MascoteBalao from './MascoteBalao'

// O three.js só é baixado quando o mascote aparece de fato.
const MascoteCena = lazy(() => import('./MascoteCena'))

// Mesma largura em que o painel de alertas aparece (xl). Qualquer altura serve:
// a área se ajusta e, se não couber, o mascote não é carregado.
const TELA_LARGA = '(min-width: 1280px)'

/** Abaixo disso (px), o mascote e o balão não cabem e a cena nem é carregada. */
const LARGURA_MINIMA = 180
const ALTURA_MINIMA = 240

const temMatchMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'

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

const assinarTela = (avisar: () => void) => {
  if (!temMatchMedia()) return () => {}
  const media = window.matchMedia(TELA_LARGA)
  media.addEventListener('change', avisar)
  return () => media.removeEventListener('change', avisar)
}
const telaLarga = () => temMatchMedia() && window.matchMedia(TELA_LARGA).matches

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

/** Ocupa o espaço que o layout der e só carrega a cena se ela couber nele. */
const AreaDoMascote = ({ className, escrevendo }: { className: string; escrevendo: boolean }) => {
  const area = useRef<HTMLDivElement>(null)
  const [cabe, setCabe] = useState(false)

  useEffect(() => {
    const el = area.current
    if (!el) return
    const medir = new ResizeObserver(() => {
      setCabe(el.clientWidth >= LARGURA_MINIMA && el.clientHeight >= ALTURA_MINIMA)
    })
    medir.observe(el)
    return () => medir.disconnect()
  }, [])

  return (
    <div ref={area} className={className}>
      {cabe && (
        <SemMascoteSeFalhar>
          <Suspense fallback={null}>
            <MascoteCena escrevendo={escrevendo} balao={<MascoteBalao />} />
          </Suspense>
        </SemMascoteSeFalhar>
      )}
    </div>
  )
}

interface MascoteEsnupiProps {
  /** Tamanho da área (classes do Tailwind); a cena se ajusta a ela. */
  className: string
}

/**
 * Mascote 3D do Esnupi, na coluna do painel de alertas. Não aparece abaixo de 1280px,
 * sem WebGL ou sem espaço, e nesses casos nem baixa o three.js.
 */
const MascoteEsnupi = ({ className }: MascoteEsnupiProps) => {
  const mostrar = useSyncExternalStore(assinarTela, telaLarga, () => false)
  // Na página de um pet (com as abas de registros), o mascote escreve na prancheta.
  const paginaDoPet = useMatch('/pets/:petId')
  const escrevendo = /^\d+$/.test(paginaDoPet?.params.petId ?? '')
  if (!mostrar || !temWebGL()) return null
  return <AreaDoMascote className={className} escrevendo={escrevendo} />
}

export default MascoteEsnupi
