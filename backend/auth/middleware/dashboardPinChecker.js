const AppError = require('../../utils/appError')

function DashboardPinChecker(req, res, next) {
    if (!req.user?.pinVerified) {
        return next(new AppError(403, 'Enter your dashboard PIN to continue.'))
    }
    next()
}

module.exports = DashboardPinChecker
