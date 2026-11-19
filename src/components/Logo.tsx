import logoUrl from '../assets/Esnupi - logo.svg'

interface LogoProps {
  className?: string
  /** Altura da logo (classe do Tailwind); a largura acompanha a proporção. */
  size?: string
}

/*
 * O SVG de src/assets tem 810 x 1012,5 e a palavra "Esnupi" ocupa só a faixa
 * x 50–779, y 415–649. Em vez de alterar o arquivo, a moldura abaixo mostra só essa faixa.
 */
const SOURCE = { width: 810, height: 1012.5 }
const CROP = { x: 50, y: 415, width: 729, height: 234 }

const imageStyle = {
  width: `${(SOURCE.width / CROP.width) * 100}%`,
  left: `${(-CROP.x / CROP.width) * 100}%`,
  top: `${(-CROP.y / CROP.height) * 100}%`,
}

/** Logo do Esnupi. O texto alternativo é o nome do app. */
const Logo = ({ className = '', size = 'h-9' }: LogoProps) => (
  <div className={`flex items-center ${className}`}>
    <div className={`relative overflow-hidden ${size}`} style={{ aspectRatio: `${CROP.width} / ${CROP.height}` }}>
      <img src={logoUrl} alt="Esnupi" className="absolute h-auto max-w-none" style={imageStyle} />
    </div>
  </div>
)

export default Logo
