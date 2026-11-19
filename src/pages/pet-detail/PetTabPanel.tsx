import type { ComponentType } from 'react'
import DietTab from '../../components/DietTab'
import GroomingRecordsTab from '../../components/GroomingRecordsTab'
import MedicationRecordsTab from '../../components/MedicationRecordsTab'
import type { SelectOption } from '../../components/Select'
import VaccineRecordsTab from '../../components/VaccineRecordsTab'
import VetVisitsTab from '../../components/VetVisitsTab'
import WeightChart from '../../components/WeightChart'
import ErrorNotice from '../../components/ErrorNotice'
import Loading from '../../components/Loading'
import { useAppData } from '../../hooks/useAppData'
import { useFetch } from '../../hooks/useFetch'
import type {
  Diet,
  GroomingRecord,
  Medication,
  MedicationRecord,
  ServiceProvider,
  Vaccine,
  VaccineRecord,
  VetVisit,
  WeightEntry,
} from '../../types'
import type { PetTabId } from './tabs'

/*
 * Ligação entre a estrutura de abas (F1.4) e os componentes de cada aba (F2).
 * Cada painel busca só o que a sua aba precisa; o conteúdo visual é responsabilidade do F2.
 */

const toOptions = (items: { id: number; name: string }[] | undefined): SelectOption[] =>
  (items ?? []).map((item) => ({ value: item.id, label: item.name }))

const loadErrorMessage = (error: Error | null) =>
  error ? 'Não foi possível carregar os registros. Recarregue a aba para tentar novamente.' : null

interface PanelProps {
  petId: number
}

/** Registros que geram próximos compromissos também atualizam o dashboard e os alertas. */
const useRecords = <T,>(path: string) => {
  const { refetchUpcoming } = useAppData()
  const query = useFetch<T[]>(path)
  const onChanged = () => {
    query.refetch()
    refetchUpcoming()
  }
  return { records: query.data ?? [], isLoading: query.loading && !query.data, loadError: loadErrorMessage(query.error), onChanged }
}

/** Vacinas da espécie do pet mais as gerais; sem a espécie ainda carregada, espera para não listar todas. */
const useVaccinesForPet = (petId: number) => {
  const { pets, breeds } = useAppData()
  const breedId = pets.find((pet) => pet.id === petId)?.breed_id
  const speciesId = breeds.find((breed) => breed.id === breedId)?.species_id
  return useFetch<Vaccine[]>(speciesId === undefined ? null : `/vaccines?species_id=${speciesId}`)
}

const VaccinesPanel = ({ petId }: PanelProps) => {
  const records = useRecords<VaccineRecord>(`/pets/${petId}/vaccines`)
  const vaccines = useVaccinesForPet(petId)
  const providers = useFetch<ServiceProvider[]>('/service-providers')
  return (
    <VaccineRecordsTab
      petId={petId}
      {...records}
      vaccines={toOptions(vaccines.data)}
      providers={toOptions(providers.data)}
    />
  )
}

const MedicationsPanel = ({ petId }: PanelProps) => {
  const records = useRecords<MedicationRecord>(`/pets/${petId}/medications`)
  const medications = useFetch<Medication[]>('/medications')
  return <MedicationRecordsTab petId={petId} {...records} medications={toOptions(medications.data)} />
}

const VetVisitsPanel = ({ petId }: PanelProps) => {
  const records = useRecords<VetVisit>(`/pets/${petId}/vet-visits`)
  const providers = useFetch<ServiceProvider[]>('/service-providers')
  return <VetVisitsTab petId={petId} {...records} providers={toOptions(providers.data)} />
}

const GroomingPanel = ({ petId }: PanelProps) => {
  const records = useRecords<GroomingRecord>(`/pets/${petId}/grooming`)
  const providers = useFetch<ServiceProvider[]>('/service-providers')
  return <GroomingRecordsTab petId={petId} {...records} providers={toOptions(providers.data)} />
}

const DietPanel = ({ petId }: PanelProps) => {
  const records = useRecords<Diet>(`/pets/${petId}/diets`)
  return <DietTab petId={petId} {...records} />
}

const WeightPanel = ({ petId }: PanelProps) => {
  const { data, loading, error, refetch } = useFetch<WeightEntry[]>(`/pets/${petId}/weights`)
  if (loading && !data) {
    return (
      <div className="flex justify-center py-8">
        <Loading size="large" label="Carregando histórico de peso" />
      </div>
    )
  }
  if (error) return <ErrorNotice message="Não foi possível carregar o histórico de peso." onRetry={refetch} />
  return (
    <div className="space-y-4">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-black">Peso</h2>
        <p className="mt-1 text-black/60">Evolução do peso ao longo do tempo.</p>
      </div>
      <WeightChart data={data ?? []} />
    </div>
  )
}

const panels: Record<PetTabId, ComponentType<PanelProps>> = {
  vacinas: VaccinesPanel,
  medicamentos: MedicationsPanel,
  consultas: VetVisitsPanel,
  'banho-e-tosa': GroomingPanel,
  dieta: DietPanel,
  peso: WeightPanel,
}

interface PetTabPanelProps {
  petId: number
  tab: PetTabId
}

const PetTabPanel = ({ petId, tab }: PetTabPanelProps) => {
  const Panel = panels[tab]
  return <Panel petId={petId} />
}

export default PetTabPanel
