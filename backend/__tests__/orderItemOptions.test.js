const test = require('node:test')
const assert = require('node:assert/strict')
const AppError = require('../utils/appError')
const getOrderItemOptions = require('../pos/orderItemOptions')

test('calculates size and oat milk prices and saves the selected options', () => {
    const options = getOrderItemOptions({ size: 'large', milk: true }, 4.1)

    assert.deepEqual(options, {
        unitPrice: 5.52,
        notes: '{"size":"large","milk":true}',
    })
})

test('defaults missing options to regular size without milk', () => {
    assert.deepEqual(getOrderItemOptions({}, 3.25), {
        unitPrice: 3.25,
        notes: '{"size":"regular","milk":false}',
    })
})

test('rejects invalid size or milk options', () => {
    assert.throws(() => getOrderItemOptions({ size: 'extra-large' }, 4), AppError)
    assert.throws(() => getOrderItemOptions({ milk: 'true' }, 4), AppError)
})
