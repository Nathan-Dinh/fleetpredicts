export const USER_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]
