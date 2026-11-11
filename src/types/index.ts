export type Gender = 'M' | 'F'

export interface Pet {
  id: number
  user_id: number
  breed_id: number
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
  provider_id: number | null
  administered_date: string
  next_dose_date: string | null
}

export interface MedicationRecord {
  id: number
  pet_id: number
  medication_id: number
  dosage: string
  administration_date: string
  next_dose_date: string | null
}

export interface VetVisit {
  id: number
  pet_id: number
  provider_id: number | null
  visit_date: string
  reason: string
  diagnosis: string | null
}

export interface GroomingRecord {
  id: number
  pet_id: number
  provider_id: number | null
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
}