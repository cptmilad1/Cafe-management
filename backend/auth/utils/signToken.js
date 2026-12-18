const jwt = require('jsonwebtoken')
const JWT_SECRET = require('./jwtSecret')

function signToken(user, pinVerified = false) {
    const sign = jwt.sign({ id: user.id, role: user.role, pinVerified: pinVerified }, JWT_SECRET, { expiresIn: '1d' })
    return sign
}
module.exports = signToken
