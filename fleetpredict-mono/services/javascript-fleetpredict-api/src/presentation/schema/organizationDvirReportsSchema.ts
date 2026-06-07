export const FETCH_DVIR_REPORT_SCHEMA = {
  params: {
    type: 'object',
    required: ['tripId'],
    properties: { tripId: { type: 'string', format: 'uuid' } },
  },
}

export const CREATE_DVIR_REPORT_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['trip_id'],
        properties: {
          trip_id: { type: 'string', format: 'uuid' },
          tire_status: { type: 'boolean' },
          brake_status: { type: 'boolean' },
          battery_status: { type: 'boolean' },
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

export const FETCH_DVIR_REPORTS_BY_VEHICLE_SCHEMA = {
  params: {
    type: 'object',
    required: ['vehicleId'],
    properties: { vehicleId: { type: 'string', format: 'uuid' } },
  },
}

export const UPDATE_DVIR_REPORT_SCHEMA = {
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
          tire_status: { type: 'boolean' },
          brake_status: { type: 'boolean' },
          battery_status: { type: 'boolean' },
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
