export interface CreateOrganizationUserDto {
  user_id: string
  organization_id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: string
}

export interface UpdateOrganizationUserDto {
  role?: string
  first_name?: string
  last_name?: string
}

export interface OrganizationUserFilterDto {
  search?: string
  role?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}
