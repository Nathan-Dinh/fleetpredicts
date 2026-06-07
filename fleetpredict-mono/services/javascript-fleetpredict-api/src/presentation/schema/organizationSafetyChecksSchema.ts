export const VEHICLE_ID_PARAM_SCHEMA = {
  params: {
    type: 'object',
    required: ['vehicleId'],
    properties: { vehicleId: { type: 'string', format: 'uuid' } },
  },
}

export const CREATE_SAFETY_CHECK_SCHEMA = {
  params: {
    type: 'object',
    required: ['vehicleId'],
    properties: { vehicleId: { type: 'string', format: 'uuid' } },
  },
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['completed_at', 'checked_items', 'total_items', 'mechanic_name', 'mechanic_license', 'mechanic_phone', 'mechanic_signature'],
        properties: {
          completed_at: { type: 'string', format: 'date-time' },
          checked_items: { type: 'array', items: { type: 'string' } },
          total_items: { type: 'integer', minimum: 0 },
          mechanic_name: { type: 'string', minLength: 1 },
          mechanic_license: { type: 'string', minLength: 1 },
          mechanic_phone: { type: 'string', minLength: 1 },
          mechanic_signature: { type: 'boolean' },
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

export const SAFETY_CHECK_ID_PARAM_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}
