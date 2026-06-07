export const ROLES = ['admin', 'member']

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const emailRule = (v: string) => !v || EMAIL_REGEX.test(v) || 'Enter a valid email address'

export const ROLE_BG_COLORS: Record<string, string> = {
  owner: 'bg-amber-600',
  admin: 'bg-blue-600',
  member: 'bg-slate-500',
}

export const ROLE_CHIP_COLORS: Record<string, string> = {
  owner: 'amber',
  admin: 'blue',
  member: 'grey',
}

export const ROLE_ICONS: Record<string, string> = {
  owner: 'mdi-crown',
  admin: 'mdi-shield-star',
  member: 'mdi-account',
}

export const ROLE_DESCRIPTIONS: Record<string, string> = {
  owner: 'Full access to all features, billing, and team management.',
  admin: 'Can manage vehicles, trips, and invite members.',
  member: 'Can view data and log trips for assigned vehicles.',
}
