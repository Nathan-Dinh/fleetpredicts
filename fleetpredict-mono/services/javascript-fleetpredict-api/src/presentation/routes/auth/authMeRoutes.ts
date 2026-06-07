import { FastifyPluginAsync } from 'fastify'
import type { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import { authControllers, type UpdateOrganizationUserDto } from '../../controllers/authControllers.js'
import { UPDATE_ME_SCHEMA } from '../../schema/organizationUserSchema.js'

const authMeRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = authControllers(fastify)

  fastify.get('/users/me', controllers.fetchMe)

  fastify.put<{ Body: WrappedBody<UpdateOrganizationUserDto> }>(
    '/users/me',
    { schema: UPDATE_ME_SCHEMA },
    controllers.updateMe,
  )
}

export default authMeRoutes
