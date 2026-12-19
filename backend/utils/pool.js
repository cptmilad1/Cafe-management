require('../config/loadEnv')

const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 6000,
  database: process.env.PGDATABASE || 'Cafe_Menu',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '12345678',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

module.exports = pool
