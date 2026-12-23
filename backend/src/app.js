// Puts the parts of the server together. The order of the lines matters.
import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import cors from 'cors'
import morgan from 'morgan'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/env.js'
import { securityHeaders } from './config/securityHeaders.js'
import { apiRouter } from './routes/index.js'
import { openApiDocument } from './docs/index.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'
import { website } from './middleware/website.js'

export const app = express()

app.disable('x-powered-by')

app.use(helmet(securityHeaders))
app.use(cors({ origin: env.frontendUrl }))
app.use(compression())
app.use(express.json({ limit: '100kb' }))
if (!env.isTest) app.use(morgan('dev'))

app.use('/uploads', express.static(env.uploadFolder, { index: false, maxAge: '7d' }))
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument, { customSiteTitle: 'El Dorado API' }))
app.use('/api', apiRouter)
// During development Vite delivers the website, so this is only for production
if (env.isProduction) app.use(website(env.websiteFolder))

app.use(notFoundHandler)
app.use(errorHandler)
