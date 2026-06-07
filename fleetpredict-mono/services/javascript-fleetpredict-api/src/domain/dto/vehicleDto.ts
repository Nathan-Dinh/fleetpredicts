export type VehicleStatus = 'available' | 'in_use' | 'maintenance' | 'retired'

export interface CreateVehicleDto {
  name: string
  make: string
  model: string
  year: number
  license_plate: string
  vin?: string
  status?: VehicleStatus
  current_mileage?: number
  mpg?: number | null
}

export interface UpdateVehicleDto {
  name?: string
  make?: string
  model?: string
  year?: number
  license_plate?: string
  vin?: string
  status?: VehicleStatus
  current_mileage?: number
  mpg?: number | null
}

export interface UpdateVehicleStatusDto {
  status: VehicleStatus
}

export interface VehicleFilterDto {
  status?: VehicleStatus
  make?: string
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}
