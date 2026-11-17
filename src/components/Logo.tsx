import Icon from './Icon'

interface LogoProps {
  className?: string
}

/**
 * Marca provisória do Esnupi.
 * Quando a logo final chegar, troque o bloco do ícone por
 * <img src={logo} alt="" className="h-10 w-10" /> (importando de src/assets) e mantenha o texto.
 */
const Logo = ({ className = '' }: LogoProps) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
      <Icon name="paw" className="h-5 w-5" />
    </span>
    <span className="leading-tight">
      <span className="block text-lg font-semibold text-ink">Esnupi</span>
      <span className="block text-xs text-muted">Assistant</span>
    </span>
  </div>
)

export default Logo
