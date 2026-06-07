export interface CreateTripDto {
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

export interface UpdateTripDto {
  vehicle_id?: string | null
  driver_id?: string | null
  date?: string
  purpose?: string
  distance_miles?: number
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

export interface TripFilterDto {
  dateFrom?: string
  dateTo?: string
  vehicleId?: string
  driverId?: string
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}
