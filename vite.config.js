import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

function terminalErrorLoggerPlugin() {
  return {
    name: 'terminal-error-logger',
    configureServer(server) {
      server.middlewares.use('/__client-error', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          try {
            const payload = JSON.parse(body || '{}')
            const time = new Date().toISOString()
            console.error(
              `\x1b[31m[FRONTEND ERROR]\x1b[0m ${time} | ${payload.source || 'runtime'} | ${payload.message || 'Unknown error'}`
            )
            if (payload.details) {
              console.error(`  Details: ${payload.details}`)
            }
          } catch {
            console.error('\x1b[31m[FRONTEND ERROR]\x1b[0m', body)
          }
          res.statusCode = 204
          res.end()
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), terminalErrorLoggerPlugin()],
    define: {
      __APP_BASE_URL__: JSON.stringify(env.BASE_URL || process.env.BASE_URL || ''),
    },
  }
})
