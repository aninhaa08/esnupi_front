import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useMatch, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAppData } from '../hooks/useAppData'
import { petSubtitle } from '../lib/pets'

interface PetSwitcherProps {
  onNavigate?: () => void
}

/** Seletor do pet ativo no menu lateral, com atalhos para adicionar e gerenciar pets. */
const PetSwitcher = ({ onNavigate }: PetSwitcherProps) => {
  const { pets, petsLoading, breeds, selectedPet, selectPet } = useAppData()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const navigate = useNavigate()
  const location = useLocation()
  const onPetPage = useMatch('/pets/:petId')

  useEffect(() => {
    if (!isOpen) return
    const handlePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  const handleSelect = (id: number) => {
    selectPet(id)
    setIsOpen(false)
    // Na página de um pet, troca para o mesmo lugar do outro pet.
    if (onPetPage) {
      navigate(`/pets/${id}${location.search}`)
      onNavigate?.()
    }
  }

  const closeAndNavigate = () => {
    setIsOpen(false)
    onNavigate?.()
  }

  if (!petsLoading && pets.length === 0) {
    return (
      <Link
        to="/pets/novo"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-2xl border border-dashed border-dark-blue/60 p-3 text-sm font-medium text-dark-green hover:bg-light-purple/20"
      >
        <Icon name="plus" />
        Adicionar pet
      </Link>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        disabled={!selectedPet}
        className="flex w-full items-center gap-3 rounded-2xl border border-light-purple/40 bg-white p-3 text-left shadow-sm transition hover:border-light-purple/60 disabled:opacity-60"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-main text-warning-dark">
          <Icon name="paw" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-black">{selectedPet?.name ?? 'Carregando...'}</span>
          {selectedPet && <span className="block text-xs text-black/60">{petSubtitle(selectedPet, breeds)}</span>}
        </span>
        <Icon name="chevronDown" className={`h-4 w-4 text-black/60 transition ${isOpen ? 'rotate-180' : ''}`} />
        <span className="sr-only">Trocar pet</span>
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-light-purple/40 bg-white shadow-lg"
        >
          <ul aria-label="Seus pets">
            {pets.map((pet) => {
              const isSelected = pet.id === selectedPet?.id
              return (
                <li key={pet.id}>
                  <button
                    type="button"
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => handleSelect(pet.id)}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-light-purple/20 ${
                      isSelected ? 'bg-light-green/40' : ''
                    }`}
                  >
                    <Icon name="paw" className="h-4 w-4 text-warning-dark" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-black">{pet.name}</span>
                      <span className="block truncate text-xs text-black/60">{petSubtitle(pet, breeds)}</span>
                    </span>
                    {isSelected && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-dark-green text-white">
                        <Icon name="check" className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-light-purple/40">
            <Link
              to="/pets/novo"
              onClick={closeAndNavigate}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-dark-green hover:bg-light-purple/20"
            >
              <Icon name="plus" className="h-4 w-4" />
              Adicionar pet
            </Link>
            <Link
              to="/pets"
              onClick={closeAndNavigate}
              className="flex items-center gap-2 px-3 py-2.5 text-sm text-black hover:bg-light-purple/20"
            >
              <Icon name="paw" className="h-4 w-4" />
              Gerenciar pets
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default PetSwitcher
