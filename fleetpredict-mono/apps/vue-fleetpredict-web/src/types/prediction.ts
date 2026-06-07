export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'
export type HealthStatus = 'healthy' | 'degraded' | 'unhealthy'

export interface MaintenancePrediction {
  vehicle_id: string
  vehicle_name: string
  risk_level: RiskLevel
  predicted_issue: string
  confidence: number
  estimated_cost: number
  recommended_action: string
  due_date: string | null
}

export interface CostForecast {
  month: string
  predicted_cost: number
  actual_cost: number | null
}

export interface FleetHealth {
  status: HealthStatus
  healthy_vehicles: number
  at_risk_vehicles: number
  total_vehicles: number
  last_checked: string
}
