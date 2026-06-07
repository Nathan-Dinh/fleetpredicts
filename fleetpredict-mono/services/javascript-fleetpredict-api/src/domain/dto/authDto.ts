export interface UpdateProfileDto {
  [key: string]: unknown
}

export interface ChangePasswordDto {
  new_password: string
}

export interface UpdateAuthUserDto {
  password?: string
  user_metadata?: Record<string, unknown>
}

export interface SignupDto {
  email: string
  password: string
  organization_name: string
  first_name: string
  last_name: string
}
