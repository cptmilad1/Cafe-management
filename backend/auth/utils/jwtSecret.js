require('../../config/loadEnv')

const jwtSecret = process.env.JWT_SECRET

if (!jwtSecret || jwtSecret.length < 6) {
    throw new Error('JWT_SECRET must be configured with at least 6 characters.')
}

module.exports = jwtSecret
