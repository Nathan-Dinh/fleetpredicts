export interface CreateSafetyCheckDto {
  completed_at: string
  checked_items: string[]
  total_items: number
  mechanic_name: string
  mechanic_license: string
  mechanic_phone: string
  mechanic_signature: boolean
}

export interface SafetyCheckInsertDto extends CreateSafetyCheckDto {
  user_id: string
  organization_id: string
  vehicle_id: string
}
