const jwt = require('jsonwebtoken')
const JWT_SECRET = require('./jwtSecret')

function signToken(user, pinVerified = false) {
    return jwt.sign({ id: user.id, role: user.role, pinVerified, type: 'access' }, JWT_SECRET, { expiresIn: '15m' })
}
module.exports = signToken
