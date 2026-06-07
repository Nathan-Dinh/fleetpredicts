export const ID_PARAM_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}

export const CREATE_MAINTENANCE_RECORD_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['vehicle_id', 'maintenance_type_id', 'service_date', 'mileage_at_service'],
        properties: {
          vehicle_id: { type: 'string', format: 'uuid' },
          maintenance_type_id: { type: 'string', format: 'uuid' },
          service_date: { type: 'string', format: 'date-time' },
          mileage_at_service: { type: 'integer', minimum: 0 },
          next_due_date: { type: 'string', format: 'date-time' },
          next_due_mileage: { type: 'integer', minimum: 0 },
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

export const UPDATE_MAINTENANCE_RECORD_SCHEMA = {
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
          maintenance_type_id: { type: 'string', format: 'uuid' },
          service_date: { type: 'string', format: 'date-time' },
          mileage_at_service: { type: 'integer', minimum: 0 },
          next_due_date: { type: 'string', format: 'date-time' },
          next_due_mileage: { type: 'integer', minimum: 0 },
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
