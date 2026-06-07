import { buildFastifyApp } from './fastify-app.js'

async function main() {
  const app = await buildFastifyApp()

  try {
    if (!process.env.PORT) throw new Error('PORT environment variable is not set')

    app.listen({ host: '0.0.0.0', port: parseInt(process.env.PORT || '8080') }, (err, address) => {
      if (err) throw err
      app.log.info(`Server is listening at ${address}`)
    })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

main()
