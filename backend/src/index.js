/**
 * Servidor Express
 */
const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

// Middlewares
const errorHandler = require('./middleware/errorHandler')
const notFoundHandler = require('./middleware/notFoundHandler')
const authMiddleware = require('./middleware/auth')

// Rutas
const gastosRoutes = require('./routes/routes')

const PORT = process.env.PORT || 3000
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3001')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

// Configuración
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origen no permitido por CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor ejecutándose' })
})

// Rutas públicas
// TODO: Agregar rutas de auth aquí

// Rutas protegidas (requieren autenticación)
app.use('/api/gastos', authMiddleware, gastosRoutes)

// Manejadores finales
app.use(notFoundHandler)
app.use(errorHandler)

// Iniciar servidor solo cuando se ejecuta este archivo directamente
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✓ Servidor ejecutándose en puerto ${PORT}`)
    console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`)
  })
}
module.exports = app
