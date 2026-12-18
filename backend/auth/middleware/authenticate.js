require('../../config/loadEnv')
const jwt = require('jsonwebtoken')
const getToken = require('../utils/getToken')
const JWT_SECRET = require('../utils/jwtSecret')
const AppError = require('../../utils/appError')

function Authenticator(req, res, next) {
    try {
        const token = getToken(req)
        if (!token) return next(new AppError(401, 'ReLogin required'))
        req.user = jwt.verify(token, JWT_SECRET)
        if (req.user.type !== 'access') throw new AppError(401, 'Invalid or expired token!')
        next()
    } catch (err) {
        next(err)
    }
}
module.exports = Authenticator
