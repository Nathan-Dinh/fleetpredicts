export const UPDATE_SETTINGS_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        properties: {
          fuel_price_per_gallon: { type: ['number', 'null'], minimum: 0, maximum: 20 },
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
