export interface TripDriver {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
}

export interface TripVehicle {
  id: string
  name: string
  make: string
  model: string
}

export interface Trip {
  id: string
  user_id: string
  vehicle_id: string | null
  driver_id: string | null
  driver: TripDriver | null
  vehicle?: TripVehicle | null
  date: string
  purpose: string
  distance_miles: number
  start_location: string | null
  end_location: string | null
  notes: string | null
  reimbursement_rate: number
  start_coords: { lng: number; lat: number } | null
  end_coords: { lng: number; lat: number } | null
  route_geometry: { type: string; coordinates: [number, number][] } | null
  route_duration_seconds: number | null
  weather_conditions: { lat: number; lng: number; weather: string; temp_fahrenheit: number; wind_speed_mph: number; visibility_miles: number; precipitation_mm: number; alerts: string[] }[] | null
  fuel_cost_estimate: number | null
  traffic_score: number | null
  departure_datetime: string | null
  created_at: string
  updated_at: string
}

export interface TripInput {
  vehicle_id?: string | null
  driver_id?: string | null
  date: string
  purpose: string
  distance_miles: number
  start_location?: string
  end_location?: string
  notes?: string
  start_coords?: { lng: number; lat: number } | null
  end_coords?: { lng: number; lat: number } | null
  route_geometry?: { type: string; coordinates: [number, number][] } | null
  route_duration_seconds?: number | null
  weather_conditions?: object[] | null
  fuel_cost_estimate?: number | null
  traffic_score?: number | null
  departure_datetime?: string | null
}

export interface TripFormData {
  vehicle_id: string | null
  driver_id: string | null
  date: string
  purpose: string
  distance_miles: number
  start_location: string
  end_location: string
  notes: string
  start_coords: { lng: number; lat: number } | null
  end_coords: { lng: number; lat: number } | null
  route_geometry: { type: string; coordinates: [number, number][] } | null
  route_duration_seconds: number | null
  weather_conditions: object[] | null
  fuel_cost_estimate: number | null
  traffic_score: number | null
  departure_datetime: string
}

export interface TripFilterParams {
  dateFrom?: string
  dateTo?: string
  vehicleId?: string | null
  driverId?: string | null
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}

export interface MonthlySnapshot {
  total_mileage: number
  total_reimbursement: number
  trip_count: number
  period: string
}
