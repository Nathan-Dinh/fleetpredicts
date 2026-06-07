import { UUID } from 'node:crypto'

export interface CreateOrganizationDto {
  auth0_org_id: UUID
}
