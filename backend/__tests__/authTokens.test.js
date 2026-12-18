const test = require('node:test')
const assert = require('node:assert/strict')

process.env.JWT_SECRET = 'test-secret-for-auth-token-tests'

const jwt = require('jsonwebtoken')
const signToken = require('../auth/utils/signToken')
const signRefreshToken = require('../auth/utils/signRefreshToken')
const authenticate = require('../auth/middleware/authenticate')

test('access and refresh tokens have distinct types and lifetimes', () => {
    const user = { id: '42', role: 'cashier' }
    const access = jwt.decode(signToken(user, true))
    const refresh = jwt.decode(signRefreshToken(user, true))

    assert.equal(access.type, 'access')
    assert.equal(access.id, user.id)
    assert.equal(access.pinVerified, true)
    assert.equal(access.exp - access.iat, 15 * 60)

    assert.equal(refresh.type, 'refresh')
    assert.equal(refresh.id, user.id)
    assert.equal(refresh.exp - refresh.iat, 30 * 24 * 60 * 60)
})

test('refresh tokens are rejected by protected routes', () => {
    let authError
    const req = {
        headers: {
            authorization: `Bearer ${signRefreshToken({ id: '42', role: 'cashier' })}`
        }
    }

    authenticate(req, {}, (error) => { authError = error })

    assert.equal(authError.statusCode, 401)
})
