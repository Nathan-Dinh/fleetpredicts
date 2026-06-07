const COORDS_SCHEMA = {
  type: 'object',
  required: ['lng', 'lat'],
  properties: {
    lng: { type: 'number', minimum: -180, maximum: 180 },
    lat: { type: 'number', minimum: -90, maximum: 90 },
  },
  additionalProperties: false,
}

export const OPTIMIZE_ROUTE_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['start_coords', 'end_coords', 'departure_datetime'],
        properties: {
          start_coords: COORDS_SCHEMA,
          end_coords: COORDS_SCHEMA,
          departure_datetime: { type: 'string' },
          vehicle_id: { type: ['string', 'null'] },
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
