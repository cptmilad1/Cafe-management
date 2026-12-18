const crypto = require('crypto')

const isProduction = process.env.NODE_ENV === 'production'
const jwtSecret = process.env.JWT_SECRET || (isProduction ? null : crypto.randomBytes(32).toString('hex'))

if (!jwtSecret) {
    throw new Error('JWT_SECRET must be configured in production.')
}

if (!process.env.JWT_SECRET) {
    console.warn('JWT_SECRET is not set; using an ephemeral development secret. Tokens will expire when the server restarts.')
}

module.exports = jwtSecret
