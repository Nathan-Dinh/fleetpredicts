import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import fastifyAutoload from '@fastify/autoload'
import rateLimit from '@fastify/rate-limit'
import fastify, { FastifyInstance } from 'fastify'
import { USER_ROLES } from './constants/userRoles.js'

const REQUIRED_ENV = Object.freeze([
  'SUPABASE_PROJECT_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'REDIS_URL',
  'PORT',
  'AUTH0_DOMAIN',
  'AUTH0_AUDIENCE',
  'AUTH0_MGMT_CLIENT_ID',
  'AUTH0_MGMT_CLIENT_SECRET',
])

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export async function buildFastifyApp(): Promise<FastifyInstance> {
  const app = fastify({ logger: true })

  for (const envVar of REQUIRED_ENV) {
    if (!process.env[envVar]) throw new Error(`Missing required environment variable: ${envVar}`)
  }

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  await app.register(fastifyAutoload, {
    dir: join(__dirname, 'infrastructure', 'plugins'),
    options: {},
  })

  app.addHook('preHandler', async (request, reply) => {
    if ((request.routeOptions.config as { public?: boolean })?.public) return
    return app.authenticate(request, reply)
  })

  // Public health probe for orchestrators / Docker healthcheck. Must stay
  // outside the authenticated/role-gated scopes below.
  app.get('/health', { config: { public: true } }, async () => ({ status: 'ok' }))

  // Root-level routes
  await app.register(async (scope) => {
    scope.addHook('preHandler', scope.requireAuthority([USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MEMBER]))
    await scope.register(fastifyAutoload, {
      dir: join(__dirname, 'presentation', 'routes', 'root'),
      options: { prefix: '/api' },
    })
  })

  // Auth routes
  await app.register(async (scope) => {
    scope.addHook('preHandler', scope.requireAuthority([USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MEMBER]))
    await scope.register(fastifyAutoload, {
      dir: join(__dirname, 'presentation', 'routes', 'auth'),
      options: { prefix: '/api/auth' },
    })
  })

  // Organization routes
  await app.register(async (scope) => {
    scope.addHook('preHandler', scope.requireAuthority([USER_ROLES.OWNER, USER_ROLES.ADMIN]))
    await scope.register(fastifyAutoload, {
      dir: join(__dirname, 'presentation', 'routes', 'organization'),
      options: { prefix: '/api/organization' },
    })
  })

  // Member routes
  await app.register(async (scope) => {
    scope.addHook('preHandler', scope.requireAuthority([USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MEMBER]))
    await scope.register(fastifyAutoload, {
      dir: join(__dirname, 'presentation', 'routes', 'member'),
      options: { prefix: '/api/member' },
    })
  })

  return app
}
