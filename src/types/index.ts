export type Gender = 'M' | 'F'

export interface Pet {
  id: number
  user_id: number
  breed_id: number
  breed_name: string | null
  name: string
  birth_date: string | null // data ISO: "2021-05-30"
  gender: Gender
  is_neutered: boolean
}

export interface WeightEntry {
  id: number
  pet_id: number
  weight_kg: string
  measurement_date: string
}

export interface ServiceProvider {
  id: number
  name: string
  service_type: string
  phone: string | null
}

export interface Vaccine {
  id: number
  species_id: number | null
  name: string
}

export interface Medication {
  id: number
  name: string
  category: string | null
}

export interface VaccineRecord {
  id: number
  pet_id: number
  vaccine_id: number
  vaccine_name: string | null
  provider_id: number | null
  provider_name: string | null
  administered_date: string
  next_dose_date: string | null
}

export interface MedicationRecord {
  id: number
  pet_id: number
  medication_id: number
  medication_name: string | null
  dosage: string
  administration_date: string
  next_dose_date: string | null
}

export interface VetVisit {
  id: number
  pet_id: number
  provider_id: number | null
  provider_name: string | null
  visit_date: string
  reason: string
  diagnosis: string | null
}

export interface GroomingRecord {
  id: number
  pet_id: number
  provider_id: number | null
  provider_name: string | null
  service_type: string
  service_date: string
  next_appointment_date: string | null
}

export interface Diet {
  id: number
  pet_id: number
  food_description: string
  daily_amount: string | null
  start_date: string
  end_date: string | null
  is_current: boolean // true quando não há end_date
}
/* ---------------------------------------------------------------------------
 * Auth, catálogos e próximos compromissos, conforme o esnupi_back.
 * ------------------------------------------------------------------------- */

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  created_at: string
}

/** Resposta de POST /api/auth/login e POST /api/auth/register. */
export interface AuthResponse {
  access_token: string
  user: User
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  phone?: string | null
}

/** GET /api/species (catálogo, sem autenticação). */
export interface Species {
  id: number
  name: string
}

/** GET /api/breeds (catálogo, sem autenticação). */
export interface Breed {
  id: number
  species_id: number
  name: string
}

/** Corpo de POST /api/pets e PUT /api/pets/:id. */
export type PetInput = Pick<Pet, 'name' | 'breed_id' | 'birth_date' | 'gender' | 'is_neutered'>

/** Origem de cada compromisso em GET /api/appointments/upcoming (B1.3). */
export type UpcomingKind = 'vaccine' | 'medication' | 'grooming'

/**
 * Item de GET /api/appointments/upcoming: junta next_dose_date (vacinas e medicamentos)
 * e next_appointment_date (banho e tosa) de todos os pets do usuário, ordenado por data.
 * Para vacinas e medicamentos, só o registro mais recente de cada item gera lembrete.
 */
export interface UpcomingEvent {
  type: UpcomingKind
  title: string // nome da vacina, do medicamento ou do serviço
  date: string // data ISO: "2026-11-20"
  pet_id: number
  pet_name: string
  record_id: number
}
