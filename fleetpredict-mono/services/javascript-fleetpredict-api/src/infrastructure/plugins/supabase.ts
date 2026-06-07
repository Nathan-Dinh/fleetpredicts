import { createClient } from '@supabase/supabase-js'
import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'

const supabasePlugin: FastifyPluginAsync = async (fastify) => {
  const supabaseUrl = process.env.SUPABASE_PROJECT_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  fastify.decorate('supabase', supabase)
}

export default fp(supabasePlugin, { name: 'supabase' })
