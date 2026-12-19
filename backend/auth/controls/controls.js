require('../../config/loadEnv')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const pool = require('../../utils/pool')
const signToken = require('../utils/signToken')
const signRefreshToken = require('../utils/signRefreshToken')
const Report = require('../../utils/reportSenter')
const AppError = require('../../utils/appError')
const JWT_SECRET = require('../utils/jwtSecret')

const accessCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000
}

const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000
}

async function createUser(body) {
    const { full_name, email, password, pin } = body
    const passwordHash = await bcrypt.hash(password, 10)
    const pinHash = await bcrypt.hash(pin, 10)
    const result = await pool.query(
        `INSERT INTO users (full_name, email, password_hash, pin_hash, is_active, approval_status)
         VALUES ($1, $2, $3, $4, FALSE, 'pending')
         RETURNING id, full_name, email, role, is_active, created_at;`,
        [full_name, email, passwordHash, pinHash]
    )
    if (result.rowCount === 0) throw new AppError(500, 'Could not create account.')
    return result.rows[0]
}

function sendAuth(res, status, msg, user, pinVerified = false) {
    res.cookie('token', signToken(user, pinVerified), accessCookieOptions)
    res.cookie('refreshToken', signRefreshToken(user, pinVerified), refreshCookieOptions)
    return Report(status, msg, { user, pinVerified }, res)
}

async function signUp(req, res, next) {
    try {
        const user = await createUser(req.body)
        return Report(201, 'Account created. A manager must approve it before you can sign in.', { user }, res)
    } catch (err) {
        next(err)
    }
}


async function signIn(req, res, next) {
    try {
        const { email, password } = req.body
        if (!email || !password)
            throw new AppError(400, 'Email and password are required!')

        const result = await pool.query(
            `SELECT id, full_name, email, role, is_active, approval_status, password_hash, pin_hash FROM users WHERE email=$1`,[email]
        )
        const user = result.rows[0]
        if (!user || !(await bcrypt.compare(String(password), user.password_hash)))
            throw new AppError(401, 'Invalid email or password!')
        if (user.approval_status === 'pending')
            throw new AppError(403, 'This account is waiting for manager approval.')
        if (!user.is_active)
            throw new AppError(403, 'This account is inactive.')
        user.has_pin = Boolean(user.pin_hash)
        delete user.password_hash
        delete user.pin_hash
        return sendAuth(res, 200, 'User signed in successfully', user)
    } catch (err) {
        next(err)
    }
}

async function refreshToken(req, res, next) {
    try {
        const token = req.cookies?.refreshToken
        if (!token) throw new AppError(401, 'No refresh token provided!')
        const decoded = jwt.verify(token, JWT_SECRET)
        if (decoded.type !== 'refresh') throw new AppError(401, 'Invalid refresh token!')
        const result = await pool.query(
            `SELECT id, full_name, email, role, is_active, approval_status, pin_hash FROM users WHERE id = $1`,
            [decoded.id]
        )
        const user = result.rows[0]
        if (!user || !user.is_active || user.approval_status !== 'approved') {
            throw new AppError(401, 'Invalid or inactive account.')
        }
        user.has_pin = Boolean(user.pin_hash)
        delete user.pin_hash
        return sendAuth(res, 200, 'Token refreshed successfully', user, Boolean(decoded.pinVerified))
    } catch (err) {
        next(err)
    }
}

async function getCurrentUser(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, is_active, pin_hash FROM users WHERE id = $1`,
            [req.user.id]
        )
        const user = result.rows[0]
        if (!user || !user.is_active) throw new AppError(401, 'Invalid or inactive account.')
        user.has_pin = Boolean(user.pin_hash)
        delete user.pin_hash
        return sendAuth(res, 200, 'Current user loaded.', user, false)
    } catch (err) {
        next(err)
    }
}

async function verifyPin(req, res, next) {
    try {
        const { pin } = req.body
        const result = await pool.query(
            `SELECT id, full_name, email, role, is_active, pin_hash FROM users WHERE id = $1`,
            [req.user.id]
        )
        const user = result.rows[0]
        if (!user || !user.is_active) throw new AppError(401, 'Invalid or inactive account.')
        if (!user.pin_hash) throw new AppError(409, 'Set a dashboard PIN before continuing.')
        if (!(await bcrypt.compare(pin, user.pin_hash))) throw new AppError(401, 'Incorrect dashboard PIN.')
        user.has_pin = true
        delete user.pin_hash
        return sendAuth(res, 200, 'Dashboard unlocked.', user, true)
    } catch (err) {
        next(err)
    }
}

async function setPin(req, res, next) {
    try {
        const { pin } = req.body
        const pinHash = await bcrypt.hash(pin, 10)
        const result = await pool.query(
            `UPDATE users
             SET pin_hash = $1, updated_at = NOW()
             WHERE id = $2 AND is_active = TRUE AND pin_hash IS NULL
             RETURNING id, full_name, email, role, is_active`,
            [pinHash, req.user.id]
        )
        const user = result.rows[0]
        if (!user) {
            const existing = await pool.query(
                `SELECT is_active FROM users WHERE id = $1 AND pin_hash IS NOT NULL`,
                [req.user.id]
            )
            if (existing.rows[0]?.is_active) {
                throw new AppError(409, 'Dashboard PIN is already set. Verify it to continue.')
            }
            throw new AppError(401, 'Invalid or inactive account.')
        }
        user.has_pin = true
        return sendAuth(res, 200, 'Dashboard PIN saved.', user, true)
    } catch (err) {
        next(err)
    }
}

async function getPendingAccounts(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at
             FROM users
             WHERE approval_status = 'pending'
             ORDER BY created_at ASC`
        )
        return Report(200, 'Pending accounts loaded.', result.rows, res)
    } catch (err) {
        next(err)
    }
}

async function approveAccount(req, res, next) {
    try {
        const result = await pool.query(
            `UPDATE users
             SET is_active = TRUE, approval_status = 'approved', updated_at = NOW()
             WHERE id = $1 AND approval_status = 'pending'
             RETURNING id, full_name, email, role, is_active, approval_status`,
            [req.params.id]
        )
        if (!result.rows[0]) throw new AppError(404, 'Pending account not found.')
        return Report(200, 'Account approved.', result.rows[0], res)
    } catch (err) {
        next(err)
    }
}

function signOut(req, res) {
    const clearOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    }
    res.clearCookie('token', clearOptions)
    res.clearCookie('refreshToken', clearOptions)
    return Report(200, 'Signed out.', [], res)
}

function lockDashboard(req, res, next) {
    try {
        return sendAuth(res, 200, 'Dashboard locked.', {
            id: req.user.id,
            role: req.user.role
        }, false)
    } catch (err) {
        next(err)
    }
}

module.exports = {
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
}
