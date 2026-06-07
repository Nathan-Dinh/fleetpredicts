export type VehicleStatus = 'available' | 'in_use' | 'maintenance' | 'retired'

export interface VehicleFilterParams {
  status?: VehicleStatus | null
  make?: string | null
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}

export interface Vehicle {
  id: string
  user_id: string
  name: string
  make: string
  model: string
  year: number
  license_plate: string
  vin: string | null
  status: VehicleStatus
  current_mileage: number
  last_maintenance_date: string | null
  next_maintenance_due: string | null
  safety_check_current: boolean
  mpg: number | null
  created_at: string
  updated_at: string
}

export type CheckEngineSeverity = 'amber' | 'red'

export interface CheckEngineLight {
  name: string
  severity: CheckEngineSeverity
}

export interface VehicleInput {
  name: string
  make: string
  model: string
  year: number
  license_plate: string
  vin?: string
  status?: VehicleStatus
  current_mileage?: number
  check_engine_lights?: CheckEngineLight[]
  mpg?: number
}
