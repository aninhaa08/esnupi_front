import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import { useAppData } from '../hooks/useAppData'
import { useAuth } from '../hooks/useAuth'
import { initials, petSubtitle } from '../lib/pets'

/** Perfil, pet selecionado e saída da conta. Preferências de notificação dependem do backend. */
const SettingsPage = () => {
  const { user, logout } = useAuth()
  const { pets, selectedPet, breeds } = useAppData()

  return (
    <>
      <PageHeader eyebrow="Preferências" title="Configurações" description="Seus dados de acesso e os pets da conta." />

      <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
        <section aria-label="Perfil" className="rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-dark-purple text-xl font-medium text-white">
              {initials(user?.name ?? '')}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-medium text-black">{user?.name}</p>
              <p className="truncate text-sm text-black/60">{user?.email}</p>
            </div>
          </div>
          <div className="mt-5 rounded-xl bg-light-purple/20 px-4 py-3">
            <p className="text-xs text-black/60">Pets</p>
            <p className="text-sm font-medium text-dark-purple">
              {pets.length === 1 ? '1 cadastrado' : `${pets.length} cadastrados`}
            </p>
          </div>
        </section>

        <div className="space-y-4">
          {selectedPet && (
            <section aria-label="Pet selecionado" className="rounded-3xl border border-light-purple/40 bg-white p-5 shadow-sm">
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-black/60">Pet selecionado</p>
              <Link
                to={`/pets/${selectedPet.id}/editar`}
                className="flex items-center gap-3 rounded-xl p-2 -m-2 hover:bg-light-purple/20"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-green/40 text-dark-green">
                  <Icon name="paw" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-black">{selectedPet.name}</span>
                  <span className="block text-xs text-black/60">{petSubtitle(selectedPet, breeds)}</span>
                </span>
                <Icon name="chevronRight" className="h-4 w-4 text-black/60" />
                <span className="sr-only">Editar {selectedPet.name}</span>
              </Link>
            </section>
          )}

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-danger-main bg-danger-light px-4 py-3 text-sm font-medium text-black transition hover:bg-danger-main"
          >
            <Icon name="logout" className="h-4 w-4 text-danger-dark" />
            Sair da conta
          </button>
        </div>
      </div>
    </>
  )
}

export default SettingsPage
