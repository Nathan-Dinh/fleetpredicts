export const UPDATE_PROFILE_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        additionalProperties: true,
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

export const SIGNUP_SCHEMA = {
  body: {
    type: 'object',
    required: ['email', 'password', 'organization_name', 'first_name', 'last_name'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 8 },
      organization_name: { type: 'string', minLength: 1 },
      first_name: { type: 'string', minLength: 1 },
      last_name: { type: 'string', minLength: 1 },
    },
    additionalProperties: false,
  },
}

export const CHANGE_PASSWORD_SCHEMA = {
  body: {
    type: 'object',
    required: ['request', 'meta'],
    properties: {
      request: {
        type: 'object',
        required: ['new_password'],
        properties: {
          new_password: { type: 'string', minLength: 8 },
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
