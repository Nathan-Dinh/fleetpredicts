export const FETCH_VEHICLES_SCHEMA = {
  querystring: {
    type: 'object',
    properties: {
      status: { type: 'string', enum: ['available', 'in_use', 'maintenance', 'retired'] },
      make: { type: 'string' },
      search: { type: 'string' },
      sortBy: { type: 'string' },
      sortOrder: { type: 'string', enum: ['asc', 'desc'] },
      page: { type: 'string' },
      itemsPerPage: { type: 'string' },
    },
  },
}

export const FETCH_VEHICLE_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}

export const CREATE_VEHICLE_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['name', 'make', 'model', 'year', 'license_plate'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 50 },
          make: { type: 'string', minLength: 1 },
          model: { type: 'string', minLength: 1 },
          year: { type: 'integer', minimum: 1900, maximum: new Date().getFullYear() + 1 },
          license_plate: { type: 'string', minLength: 1, maxLength: 10, pattern: '^[A-Za-z0-9 -]+$' },
          vin: { type: 'string' },
          status: { type: 'string', enum: ['available', 'in_use', 'maintenance', 'retired'] },
          current_mileage: { type: 'number', minimum: 0, maximum: 1000000 },
          mpg: { type: ['number', 'null'], minimum: 0, maximum: 200 },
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

export const UPDATE_VEHICLE_SCHEMA = {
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
          name: { type: 'string', minLength: 1, maxLength: 50 },
          make: { type: 'string', minLength: 1 },
          model: { type: 'string', minLength: 1 },
          year: { type: 'integer', minimum: 1900, maximum: new Date().getFullYear() + 1 },
          license_plate: { type: 'string', minLength: 1, maxLength: 10, pattern: '^[A-Za-z0-9 -]+$' },
          vin: { type: 'string' },
          status: { type: 'string', enum: ['available', 'in_use', 'maintenance', 'retired'] },
          current_mileage: { type: 'number', minimum: 0, maximum: 1000000 },
          mpg: { type: ['number', 'null'], minimum: 0, maximum: 200 },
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

export const UPDATE_STATUS_SCHEMA = {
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
        required: ['status'],
        properties: {
          status: { type: 'string', enum: ['available', 'in_use', 'maintenance', 'retired'] },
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

export const DELETE_VEHICLE_SCHEMA = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', format: 'uuid' } },
  },
}

export const CHECK_VIN_SCHEMA = {
  querystring: {
    type: 'object',
    required: ['vin'],
    properties: {
      vin: { type: 'string', minLength: 1 },
      excludeVehicleId: { type: 'string' },
    },
  },
}
