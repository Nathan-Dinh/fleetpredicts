import { FastifyPluginAsync, FastifyError } from 'fastify'
import fp from 'fastify-plugin'
import { AppError } from '../types/errorTypes.js'

const errorPlugin: FastifyPluginAsync = async (fastify) => {
  const appErrors = {
    badRequest: (message: string, details?: unknown) => new AppError(400, message, details),
    unauthorized: (message = 'Unauthorized') => new AppError(401, message),
    forbidden: (message = 'Forbidden') => new AppError(403, message),
    notFound: (message = 'Not found') => new AppError(404, message),
    conflict: (message: string) => new AppError(409, message),
    internal: (message = 'Internal server error') => new AppError(500, message),
  }

  fastify.decorate('appErrors', appErrors)

  fastify.setErrorHandler((error, _, reply) => {
    if (error instanceof AppError) {
      const response: { success: false; error: string; details?: unknown } = {
        success: false,
        error: error.message,
      }
      if (error.details) response.details = error.details
      return reply.status(error.statusCode).send(response)
    }

    // Validation errors
    if ((error as FastifyError).validation) {
      return reply.status(400).send({
        success: false,
        error: 'Validation failed',
        details: (error as FastifyError).validation,
      })
    }

    fastify.log.error(error)
    return reply.status(500).send({
      success: false,
      error: 'Internal server error',
    })
  })
}

export default fp(errorPlugin, { name: 'errorPlugin' })
