import { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import { createRemoteJWKSet, jwtVerify } from 'jose'

export interface JwtPayload {
  sub: string
  user_id: string
  email?: string
  user_metadata?: Record<string, unknown>
  app_metadata?: Record<string, unknown>
  iat?: number
  exp?: number
}

let jwksCache: ReturnType<typeof createRemoteJWKSet> | null = null

function getJWKS(): ReturnType<typeof createRemoteJWKSet> {
  if (jwksCache) return jwksCache

  const auth0Domain = process.env.AUTH0_DOMAIN
  if (!auth0Domain) throw new Error('AUTH0_DOMAIN environment variable is required')

  jwksCache = createRemoteJWKSet(new URL(`https://${auth0Domain}/.well-known/jwks.json`))

  return jwksCache
}

function extractBearerToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) return null
  return authHeader.slice(7)
}

async function verifyToken(token: string): Promise<JwtPayload | undefined> {
  const { payload } = await jwtVerify(token, getJWKS(), {
    issuer: `https://${process.env.AUTH0_DOMAIN}/`,
    audience: process.env.AUTH0_AUDIENCE,
  })

  return {
    ...payload,
    user_id: payload.sub || (payload as Record<string, unknown>)['user_id'] as string,
  } as JwtPayload
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorateRequest('user', null)

  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const token = extractBearerToken(request)
      if (!token) {
        return reply.status(401).send({
          success: false,
          error: 'Unauthorized',
          message: 'Missing or invalid Authorization header',
        })
      }

      request.user = await verifyToken(token)
    } catch (err) {
      request.log.error(err, 'Token verification failed')
      return reply.status(401).send({
        success: false,
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      })
    }
  })
}

export default fp(authPlugin, {
  name: 'auth',
})
