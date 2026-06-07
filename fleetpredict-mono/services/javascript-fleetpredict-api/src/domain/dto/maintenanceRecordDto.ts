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
  next_due_date?: string
  next_due_mileage?: number
}

export interface MaintenanceRecordInsertDto extends CreateMaintenanceRecordDto {
  organization_id: string
}
