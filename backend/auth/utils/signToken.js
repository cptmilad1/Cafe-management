const jwt = require('jsonwebtoken')

function signToken(user, JWT_SECRET, pinVerified = false) {
    return jwt.sign({ id: user.id, role: user.role, pinVerified }, JWT_SECRET, { expiresIn: '1d' })
}
module.exports = signToken
