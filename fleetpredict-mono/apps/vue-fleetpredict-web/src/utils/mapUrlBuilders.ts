interface Coords {
  lat: number
  lng: number
}

const MAX_WAYPOINTS = 15

function sampleWaypoints(coordinates: [number, number][]): string {
  // Strip first and last (origin/destination already provided separately)
  const interior = coordinates.slice(1, -1)
  if (interior.length === 0) return ''

  let sampled: [number, number][]
  if (interior.length <= MAX_WAYPOINTS) {
    sampled = interior
  } else {
    sampled = []
    for (let i = 0; i < MAX_WAYPOINTS; i++) {
      const idx = Math.round((i * (interior.length - 1)) / (MAX_WAYPOINTS - 1))
      sampled.push(interior[idx]!)
    }
  }

  // GeoJSON is [lng, lat] → Google Maps needs lat,lng
  return sampled.map(([lng, lat]) => `${lat},${lng}`).join('|')
}

export function buildGoogleMapsDirectionsUrl(
  origin: Coords,
  destination: Coords,
  routeCoordinates?: [number, number][],
): string {
  const params = new URLSearchParams({
    api: '1',
    origin: `${origin.lat},${origin.lng}`,
    destination: `${destination.lat},${destination.lng}`,
    travelmode: 'driving',
  })

  if (routeCoordinates && routeCoordinates.length > 2) {
    const waypoints = sampleWaypoints(routeCoordinates)
    if (waypoints) params.set('waypoints', waypoints)
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function buildAppleMapsDirectionsUrl(origin: Coords, destination: Coords): string {
  const params = new URLSearchParams({
    saddr: `${origin.lat},${origin.lng}`,
    daddr: `${destination.lat},${destination.lng}`,
    dirflg: 'd',
  })

  return `https://maps.apple.com/?${params.toString()}`
}
