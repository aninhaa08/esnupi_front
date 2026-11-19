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
  /** Sem pets cadastrados, Saúde e Nutrição ficam bloqueadas. */
  locked?: boolean
}

const LOCKED_HINT = 'Cadastre um pet para liberar'

const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { user } = useAuth()
  const { selectedPet, pets, petsLoading, petsError } = useAppData()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()

  const onPetDetail = /^\/pets\/\d+$/.test(pathname)
  const tabGroup = onPetDetail ? findTab(searchParams.get('aba')).group : null

  // Só bloqueia quando a lista carregou e está vazia (sem piscar durante o carregamento ou em erro).
  const hasNoPets = !petsLoading && !petsError && pets.length === 0

  const items: NavItem[] = [
    { label: 'Dashboard', icon: 'home', to: '/', active: pathname === '/' },
    {
      label: 'Saúde',
      icon: 'heart',
      to: selectedPet ? petTabPath(selectedPet.id, 'vacinas') : '/pets',
      active: tabGroup === 'saude',
      locked: hasNoPets,
    },
    {
      label: 'Nutrição',
      icon: 'utensils',
      to: selectedPet ? petTabPath(selectedPet.id, 'dieta') : '/pets',
      active: tabGroup === 'nutricao',
      locked: hasNoPets,
    },
    { label: 'Meus pets', icon: 'paw', to: '/pets', active: pathname.startsWith('/pets') && !onPetDetail },
    { label: 'Configurações', icon: 'settings', to: '/configuracoes', active: pathname === '/configuracoes' },
  ]

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" onClick={onNavigate} className="rounded-xl px-2 pt-2" title="Ir para o dashboard">
        <Logo />
      </Link>

      <PetSwitcher onNavigate={onNavigate} />

      <nav aria-label="Principal">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.label}>
              {item.locked ? (
                <span
                  aria-disabled="true"
                  title={LOCKED_HINT}
                  className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-black/40"
                >
                  <Icon name={item.icon} />
                  {item.label}
                  <span className="ml-auto flex items-center gap-1 rounded-full bg-light-purple/30 px-2 py-0.5 text-[11px] font-medium text-black/60">
                    <Icon name="lock" className="h-3 w-3" />
                    Bloqueado
                  </span>
                  <span className="sr-only">. {LOCKED_HINT}.</span>
                </span>
              ) : (
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    item.active
                      ? 'bg-dark-green font-medium text-white shadow-sm'
                      : 'text-black hover:bg-light-purple/20'
                  }`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        {hasNoPets && (
          <div className="mt-3 rounded-xl border border-light-purple/60 bg-light-purple/20 p-3 text-xs text-black/80">
            <p className="flex items-start gap-2">
              <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 text-dark-purple" />
              Saúde e Nutrição ficam disponíveis depois que você cadastrar um pet.
            </p>
            <Link
              to="/pets/novo"
              onClick={onNavigate}
              className="mt-2 inline-flex items-center gap-1 font-medium text-dark-green underline-offset-2 hover:underline"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Adicionar pet
            </Link>
          </div>
        )}
      </nav>

      {user && (
        <div className="mt-auto flex items-center gap-3 border-t border-light-purple/40 pt-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-dark-purple text-sm font-medium text-white">
            {initials(user.name)}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium text-black">{user.name}</span>
            <span className="block truncate text-xs text-black/60">{user.email}</span>
          </span>
          <Link
            to="/configuracoes"
            onClick={onNavigate}
            className="rounded-lg p-2 text-black/60 hover:bg-light-purple/20 hover:text-black"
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
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-light-purple/40 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-expanded={isDrawerOpen}
          className="rounded-lg p-2 text-black hover:bg-light-purple/20"
        >
          <Icon name="menu" title="Abrir menu" />
        </button>
      </header>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/40"
            onClick={closeDrawer}
          />
          <div className="relative h-full w-72 max-w-[85%] overflow-y-auto bg-white shadow-xl">
            <button
              type="button"
              onClick={closeDrawer}
              className="absolute right-3 top-3 rounded-lg p-2 text-black/60 hover:bg-light-purple/20"
            >
              <Icon name="close" title="Fechar menu" />
            </button>
            <SidebarContent onNavigate={closeDrawer} />
          </div>
        </div>
      )}

      <aside className="hidden w-64 shrink-0 border-r border-light-purple/40 bg-white lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        <SidebarContent />
      </aside>
    </>
  )
}

export default Sidebar
