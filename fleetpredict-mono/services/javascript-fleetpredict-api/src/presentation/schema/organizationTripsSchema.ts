export const FETCH_TRIPS_SCHEMA = {
  querystring: {
    type: 'object',
    properties: {
      dateFrom: { type: 'string' },
      dateTo: { type: 'string' },
      vehicleId: { type: 'string' },
      search: { type: 'string' },
      sortBy: { type: 'string' },
      sortOrder: { type: 'string', enum: ['asc', 'desc'] },
      page: { type: 'string' },
      itemsPerPage: { type: 'string' },
      driverId: { type: ['string', 'null'] },
    },
  },
}

export const FETCH_TRIP_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}

const ROUTE_DATA_PROPERTIES = {
  start_coords: { type: ['object', 'null'] },
  end_coords: { type: ['object', 'null'] },
  route_geometry: { type: ['object', 'null'] },
  route_duration_seconds: { type: ['integer', 'null'] },
  weather_conditions: { type: ['array', 'null'] },
  fuel_cost_estimate: { type: ['number', 'null'] },
  traffic_score: { type: ['number', 'null'] },
  departure_datetime: { type: ['string', 'null'] },
}

export const CREATE_TRIP_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['date', 'purpose', 'distance_miles'],
        properties: {
          vehicle_id: { type: ['string', 'null'] },
          date: { type: 'string', format: 'date' },
          purpose: { type: 'string', minLength: 1 },
          distance_miles: { type: 'number', minimum: 0.1, maximum: 10000 },
          start_location: { type: 'string' },
          end_location: { type: 'string' },
          notes: { type: 'string' },
          driver_id: { type: ['string', 'null'] },
          ...ROUTE_DATA_PROPERTIES,
        },
        additionalProperties: false,
      },
      meta: {
        type: 'object',
        required: ['userInformation'],
        properties: {
          userInformation: { type: 'object', additionalProperties: true },
        },
      },
    },
  },
}

export const UPDATE_TRIP_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        properties: {
          vehicle_id: { type: ['string', 'null'] },
          date: { type: 'string', format: 'date' },
          purpose: { type: 'string', minLength: 1 },
          distance_miles: { type: 'number', minimum: 0.1, maximum: 10000 },
          start_location: { type: 'string' },
          end_location: { type: 'string' },
          notes: { type: 'string' },
          driver_id: { type: ['string', 'null'] },
          ...ROUTE_DATA_PROPERTIES,
        },
        additionalProperties: false,
      },
      meta: {
        type: 'object',
        required: ['userInformation'],
        properties: {
          userInformation: { type: 'object', additionalProperties: true },
        },
      },
    },
  },
}

export const DELETE_TRIP_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}
