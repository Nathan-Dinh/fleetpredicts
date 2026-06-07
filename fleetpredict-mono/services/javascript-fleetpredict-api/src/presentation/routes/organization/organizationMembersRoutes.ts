import { FastifyPluginAsync } from 'fastify'
import { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import { memberControllers, type InviteMemberDto } from '../../controllers/organizationMembersControllers.js'
import { INVITE_MEMBER_SCHEMA, DELETE_MEMBER_SCHEMA } from '../../schema/organizationMembersSchema.js'

const membersRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = memberControllers(fastify)

  fastify.get('/members', controllers.fetchMembers)

  fastify.post<{ Body: WrappedBody<InviteMemberDto> }>(
    '/members',
    {
      schema: INVITE_MEMBER_SCHEMA,
    },
    controllers.inviteMember,
  )

  fastify.delete<{ Params: { id: string } }>(
    '/members/:id',
    {
      schema: DELETE_MEMBER_SCHEMA,
    },
    controllers.deleteMember,
  )
}

export default membersRoutes
