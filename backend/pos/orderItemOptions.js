const AppError = require('../utils/appError')

const SIZE_MULTIPLIERS = { small: 0.85, regular: 1, large: 1.2 }

function getOrderItemOptions(item, basePrice) {
    const size = item.size || 'regular'
    if (!Object.prototype.hasOwnProperty.call(SIZE_MULTIPLIERS, size))
        throw new AppError(400, 'Please provide a valid product size!')
    if (item.milk !== undefined && typeof item.milk !== 'boolean')
        throw new AppError(400, 'Please provide a valid milk option!')

    const milk = item.milk === true
    const unitPrice = Number((Number(basePrice) * SIZE_MULTIPLIERS[size] + (milk ? 0.6 : 0)).toFixed(2))
    return {
        unitPrice,
        notes: JSON.stringify({ size, milk }),
    }
}

module.exports = getOrderItemOptions
