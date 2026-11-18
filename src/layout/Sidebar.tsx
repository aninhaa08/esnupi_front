import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import type { IconName } from '../components/Icon'
import Logo from '../components/Logo'
import { useAppData } from '../hooks/useAppData'
import { useAuth } from '../hooks/useAuth'
import { initials } from '../lib/pets'
import { findTab, petTabPath } from '../pages/pet-detail/tabs'
import PetSwitcher from './PetSwitcher'

interface NavItem {
  label: string
  icon: IconName
  to: string
  active: boolean
}

const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { user } = useAuth()
  const { selectedPet } = useAppData()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()

  const onPetDetail = /^\/pets\/\d+$/.test(pathname)
  const tabGroup = onPetDetail ? findTab(searchParams.get('aba')).group : null

  const items: NavItem[] = [
    { label: 'Dashboard', icon: 'home', to: '/', active: pathname === '/' },
    {
      label: 'Saúde',
      icon: 'heart',
      to: selectedPet ? petTabPath(selectedPet.id, 'vacinas') : '/pets',
      active: tabGroup === 'saude',
    },
    {
      label: 'Nutrição',
      icon: 'utensils',
      to: selectedPet ? petTabPath(selectedPet.id, 'dieta') : '/pets',
      active: tabGroup === 'nutricao',
    },
    { label: 'Meus pets', icon: 'paw', to: '/pets', active: pathname.startsWith('/pets') && !onPetDetail },
    { label: 'Configurações', icon: 'settings', to: '/configuracoes', active: pathname === '/configuracoes' },
  ]

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" onClick={onNavigate} className="rounded-xl px-2 pt-2" aria-label="Esnupi, ir para o dashboard">
        <Logo />
      </Link>

      <PetSwitcher onNavigate={onNavigate} />

      <nav aria-label="Principal">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={item.active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  item.active
                    ? 'bg-primary font-medium text-white shadow-sm'
                    : 'text-ink hover:bg-canvas'
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {user && (
        <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-medium text-white">
            {initials(user.name)}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
          <Link
            to="/configuracoes"
            onClick={onNavigate}
            className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink"
          >
            <Icon name="settings" title="Configurações" />
          </Link>
        </div>
      )}
    </div>
  )
}

/** Menu lateral fixo no desktop; no celular vira barra superior com gaveta. */
const Sidebar = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const closeDrawer = () => setIsDrawerOpen(false)

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-expanded={isDrawerOpen}
          className="rounded-lg p-2 text-ink hover:bg-canvas"
        >
          <Icon name="menu" title="Abrir menu" />
        </button>
      </header>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-ink/40"
            onClick={closeDrawer}
          />
          <div className="relative h-full w-72 max-w-[85%] overflow-y-auto bg-white shadow-xl">
            <button
              type="button"
              onClick={closeDrawer}
              className="absolute right-3 top-3 rounded-lg p-2 text-muted hover:bg-canvas"
            >
              <Icon name="close" title="Fechar menu" />
            </button>
            <SidebarContent onNavigate={closeDrawer} />
          </div>
        </div>
      )}

      <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        <SidebarContent />
      </aside>
    </>
  )
}

export default Sidebar
