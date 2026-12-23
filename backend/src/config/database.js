// One shared connection pool to MySQL. Every model uses it.
import { Sequelize } from 'sequelize'
import { env } from './env.js'

export const sequelize = new Sequelize(env.database.name, env.database.user, env.database.password, {
  host: env.database.host,
  port: env.database.port,
  dialect: 'mysql',
  dialectOptions: { allowPublicKeyRetrieval: env.database.allowPublicKeyRetrieval, ssl: env.database.ssl },
  logging: false,
  timezone: '+00:00', // times are stored in UTC; the browser shows local time
  define: {
    underscored: true, // createdAt in JavaScript is created_at in MySQL
    timestamps: false, // each model lists its own time fields
  },
})
