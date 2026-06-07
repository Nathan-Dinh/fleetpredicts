export interface MaintenanceRecord {
  id: string
  vehicle_id: string
  organization_id: string
  maintenance_type_id: string
  service_date: string
  mileage_at_service: number
  next_due_date: string | null
  next_due_mileage: number | null
  created_at: string
  updated_at: string
}

export interface CreateMaintenanceRecordDto {
  vehicle_id: string
  maintenance_type_id: string
  service_date: string
  mileage_at_service: number
  next_due_date?: string
  next_due_mileage?: number
}

export interface UpdateMaintenanceRecordDto {
  maintenance_type_id?: string
  service_date?: string
  mileage_at_service?: number
  next_due_date?: string | null
  next_due_mileage?: number | null
}
