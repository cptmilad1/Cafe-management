const express = require('express')
const {
    signIn,
    signUp,
    refreshToken,
    getCurrentUser,
    verifyPin,
    setPin,
    getPendingAccounts,
    approveAccount,
    lockDashboard,
    signOut
} = require('../controls/controls')
const registerSchema = require('../schema/signupSchema')
const loginSchema = require('../schema/loginSchema')
const pinSchema = require('../schema/pinSchema')
const validator = require('../middleware/validator')
const Authenticator = require('../middleware/authenticate')
const ManagerChecker = require('../middleware/managerChecker')
const AuthRoutes = express.Router()

AuthRoutes.post('/signup', validator(registerSchema), signUp)
AuthRoutes.post('/signin', validator(loginSchema), signIn)
AuthRoutes.get('/me', Authenticator, getCurrentUser)
AuthRoutes.post('/verify-pin', Authenticator, validator(pinSchema), verifyPin)
AuthRoutes.post('/set-pin', Authenticator, validator(pinSchema), setPin)
AuthRoutes.get('/pending-accounts', Authenticator, ManagerChecker, getPendingAccounts)
AuthRoutes.patch('/pending-accounts/:id/approve', Authenticator, ManagerChecker, approveAccount)
AuthRoutes.post('/lock', Authenticator, lockDashboard)
AuthRoutes.post('/signout', signOut)
AuthRoutes.get('/refresh-token', refreshToken)
AuthRoutes.post('/refresh', refreshToken)

module.exports = AuthRoutes
