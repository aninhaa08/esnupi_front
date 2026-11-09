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