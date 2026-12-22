// Puts the parts of the server together. The order of the lines matters.
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/env.js'
import { apiRouter } from './routes/index.js'
import { openApiDocument } from './docs/index.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'

export const app = express()

app.disable('x-powered-by')

// Safe HTTP headers. The frontend has another address, so it needs access to the pictures.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: env.frontendUrl }))
app.use(express.json({ limit: '100kb' }))
if (!env.isTest) app.use(morgan('dev'))

app.use('/uploads', express.static(env.uploadFolder, { index: false, maxAge: '7d' }))
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument, { customSiteTitle: 'El Dorado API' }))
app.use('/api', apiRouter)

app.use(notFoundHandler)
app.use(errorHandler)
