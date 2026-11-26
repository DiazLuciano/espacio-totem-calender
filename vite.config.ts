import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * En producción Netlify resuelve /admin/ como carpeta (sirve admin/index.html).
 * El servidor de desarrollo de Vite no hace eso, así que lo redirigimos para
 * poder probar el panel con la misma URL: http://localhost:5173/admin/
 */
function adminDevEntry(): Plugin {
  return {
    name: 'admin-dev-entry',
    configureServer(server) {
      // El tipo de `req` que expone Vite no incluye `url` sin @types/node.
      // Usamos el contrato mínimo de connect para reescribir la ruta.
      type RequestWithUrl = { url?: string }

      server.middlewares.use((req, _res, next) => {
        const request = req as unknown as RequestWithUrl
        if (request.url === '/admin' || request.url === '/admin/') {
          request.url = '/admin/index.html'
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), adminDevEntry()],
  build: {
    outDir: 'dist',
  },
})
