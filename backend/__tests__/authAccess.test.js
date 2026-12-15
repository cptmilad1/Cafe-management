const test = require('node:test')
const assert = require('node:assert/strict')
const pinSchema = require('../auth/schema/pinSchema')
const dashboardPinChecker = require('../auth/middleware/dashboardPinChecker')
const managerChecker = require('../auth/middleware/managerChecker')

test('dashboard PIN schema accepts exactly six digits', () => {
    assert.equal(pinSchema.safeParse({ pin: '004203' }).success, true)
    assert.equal(pinSchema.safeParse({ pin: '12345' }).success, false)
    assert.equal(pinSchema.safeParse({ pin: '12a456' }).success, false)
})

test('dashboard routes require a verified PIN', () => {
    let error
    dashboardPinChecker({ user: { pinVerified: false } }, {}, (value) => { error = value })
    assert.equal(error.statusCode, 403)

    dashboardPinChecker({ user: { pinVerified: true } }, {}, (value) => { error = value })
    assert.equal(error, undefined)
})

test('only manager accounts can approve account requests', () => {
    let error
    managerChecker({ user: { role: 'user' } }, {}, (value) => { error = value })
    assert.equal(error.statusCode, 403)

    managerChecker({ user: { role: 'admin' } }, {}, (value) => { error = value })
    assert.equal(error.statusCode, 403)

    managerChecker({ user: { role: 'manager' } }, {}, (value) => { error = value })
    assert.equal(error, undefined)
})
