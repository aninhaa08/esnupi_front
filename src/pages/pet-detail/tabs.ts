import type { IconName } from '../../components/Icon'

export type PetTabId = 'vacinas' | 'medicamentos' | 'consultas' | 'banho-e-tosa' | 'dieta' | 'peso'

export interface PetTab {
  id: PetTabId
  label: string
  icon: IconName
  /** Item do menu lateral que fica ativo com esta aba: Saúde ou Nutrição. */
  group: 'saude' | 'nutricao'
}

/** Abas do detalhe do pet, na ordem em que aparecem. O conteúdo de cada uma é do F2. */
export const petTabs: PetTab[] = [
  { id: 'vacinas', label: 'Vacinas', icon: 'syringe', group: 'saude' },
  { id: 'medicamentos', label: 'Medicamentos', icon: 'pill', group: 'saude' },
  { id: 'consultas', label: 'Consultas', icon: 'stethoscope', group: 'saude' },
  { id: 'banho-e-tosa', label: 'Banho e tosa', icon: 'scissors', group: 'saude' },
  { id: 'dieta', label: 'Dieta', icon: 'utensils', group: 'nutricao' },
  { id: 'peso', label: 'Peso', icon: 'scale', group: 'nutricao' },
]

export const DEFAULT_TAB: PetTabId = 'vacinas'

export const findTab = (id: string | null): PetTab =>
  petTabs.find((tab) => tab.id === id) ?? petTabs[0]

/** Link para uma aba do detalhe do pet. */
export const petTabPath = (petId: number, tab: PetTabId = DEFAULT_TAB) => `/pets/${petId}?aba=${tab}`
