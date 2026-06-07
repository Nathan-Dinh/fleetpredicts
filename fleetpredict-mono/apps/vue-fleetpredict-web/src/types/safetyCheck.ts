export interface SafetyCheck {
  id: string
  vehicle_id: string
  completed_at: string
  checked_items: string[]
  total_items: number
  mechanic_name: string
  mechanic_license: string
  mechanic_phone: string
  mechanic_signature: boolean
  created_at: string
}

export interface SafetyCheckInput {
  completed_at: string
  checked_items: string[]
  total_items: number
  mechanic_name: string
  mechanic_license: string
  mechanic_phone: string
  mechanic_signature: boolean
}
