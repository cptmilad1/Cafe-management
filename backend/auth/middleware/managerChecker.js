const AppError = require('../../utils/appError')

function ManagerChecker(req, res, next) {
    if (!req.user) return next(new AppError(401, 'ReLogin required'))
    if (req.user.role !== 'manager') {
        return next(new AppError(403, 'Only managers can approve accounts.'))
    }
    next()
}

module.exports = ManagerChecker
