const jwt = require('jsonwebtoken')
const JWT_SECRET = require('./jwtSecret')

function signRefreshToken(user, pinVerified = false) {
    return jwt.sign({ id: user.id, pinVerified, type: 'refresh' }, JWT_SECRET, { expiresIn: '30d' })
}

module.exports = signRefreshToken
