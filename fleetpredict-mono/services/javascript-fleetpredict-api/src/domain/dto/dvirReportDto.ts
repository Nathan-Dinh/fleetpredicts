export interface CreateDvirReportDto {
  trip_id: string
  tire_status?: boolean
  brake_status?: boolean
  battery_status?: boolean
}

export interface UpdateDvirReportDto {
  tire_status?: boolean
  brake_status?: boolean
  battery_status?: boolean
}
