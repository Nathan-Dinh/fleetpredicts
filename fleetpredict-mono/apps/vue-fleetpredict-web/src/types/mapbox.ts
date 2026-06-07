export interface MapboxFeature {
  id: string
  place_name: string
  center: [number, number] // [lng, lat]
  text: string
  context?: Array<{ id: string; text: string }>
}

export interface MapboxGeocodingResponse {
  type: string
  features: MapboxFeature[]
}

export interface MapboxDirectionsRoute {
  distance: number // meters
  duration: number // seconds
  geometry: {
    type: string
    coordinates: [number, number][]
  }
}

export interface MapboxDirectionsResponse {
  routes: MapboxDirectionsRoute[]
  code: string
}

export interface LocationSelection {
  placeName: string
  coordinates: [number, number] // [lng, lat]
}
