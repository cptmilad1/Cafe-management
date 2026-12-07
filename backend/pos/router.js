const express = require('express')
const pool = require('../utils/pool')
const AppError = require('../utils/appError')
const Report = require('../utils/reportSenter')
const getOrderItemOptions = require('./orderItemOptions')

const posRouter = express.Router()

posRouter.get('/tables', async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT id, name, capacity, status
             FROM cafe_tables
             WHERE status != 'inactive'
             ORDER BY name`
        )
        return Report(200, 'Tables fetched!', result.rows, res)
    } catch (error) {
        next(error)
    }
})

posRouter.get('/orders/open-today', async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT order_row.id, order_row.table_id, table_row.name AS table_name,
                    order_row.status, order_row.payment_status, order_row.subtotal,
                    order_row.tax, order_row.discount,
                    (order_row.subtotal + order_row.tax - order_row.discount) AS total,
                    order_row.created_at,
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', item.id,
                                'product_id', item.product_id,
                                'product_name', item.product_name,
                                'quantity', item.quantity,
                                'unit_price', item.unit_price,
                                'line_total', item.line_total,
                                'notes', item.notes
                            ) ORDER BY item.id
                        ) FILTER (WHERE item.id IS NOT NULL),
                        '[]'::json
                    ) AS items
             FROM orders AS order_row
             LEFT JOIN cafe_tables AS table_row ON table_row.id = order_row.table_id
             LEFT JOIN order_items AS item ON item.order_id = order_row.id
             WHERE order_row.created_at >= date_trunc('day', NOW())
               AND order_row.payment_status IN ('unpaid', 'partial')
             GROUP BY order_row.id, table_row.name
             ORDER BY order_row.created_at DESC`
        )
        return Report(200, 'Open orders fetched!', result.rows, res)
    } catch (error) {
        next(error)
    }
})

posRouter.post('/orders', async (req, res, next) => {
    const { table_id, items = [] } = req.body
    if (!Array.isArray(items) || items.length === 0)
        return next(new AppError(400, 'Please add at least one item to the order!'))

    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        let validTableId = null
        if (table_id !== undefined && table_id !== null && table_id !== '') {
            if (!/^\d+$/.test(String(table_id)))
                throw new AppError(400, 'Please provide a valid table!')
            const table = await client.query(
                `SELECT id FROM cafe_tables
                 WHERE id = $1 AND status IN ('available', 'occupied', 'reserved')
                 FOR UPDATE`,
                [table_id]
            )
            if (table.rowCount === 0)
                throw new AppError(404, 'Table not found or inactive!')
            validTableId = table.rows[0].id
        }

        let subtotal = 0
        const normalizedItems = []
        for (const item of items) {
            if (!/^\d+$/.test(String(item.product_id)) || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0)
                throw new AppError(400, 'Please provide valid order items!')
            const product = await client.query(
                'SELECT id, name, price, is_available FROM products WHERE id = $1 FOR UPDATE',
                [item.product_id]
            )
            if (product.rowCount === 0 || product.rows[0].is_available === false)
                throw new AppError(404, 'Product not found or unavailable!')

            const { unitPrice, notes } = getOrderItemOptions(item, product.rows[0].price)
            const quantity = Number(item.quantity)
            subtotal += unitPrice * quantity
            normalizedItems.push({
                productId: product.rows[0].id,
                productName: product.rows[0].name,
                quantity,
                unitPrice,
                notes,
            })
        }

        const tax = Number((subtotal * 0.085).toFixed(2))
        const customer = await client.query('INSERT INTO customer DEFAULT VALUES RETURNING id')
        const order = await client.query(
            `INSERT INTO orders
             (order_type, status, payment_status, table_id, subtotal, tax, discount, created_by)
             VALUES ('dine_in', 'pending', 'unpaid', $1, $2, $3, 0, NULL)
             RETURNING *`,
            [validTableId, subtotal, tax]
        )

        let firstItemId = null
        for (const item of normalizedItems) {
            const inserted = await client.query(
                `INSERT INTO order_items
                 (customer_id, order_id, product_id, product_name, quantity, unit_price, notes)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 RETURNING id`,
                [customer.rows[0].id, order.rows[0].id, item.productId,
                 item.productName, item.quantity, item.unitPrice, item.notes]
            )
            if (firstItemId === null) firstItemId = inserted.rows[0].id
        }

        await client.query(
            'UPDATE orders SET order_items_id = $1, updated_at = NOW() WHERE id = $2',
            [firstItemId, order.rows[0].id]
        )
        if (validTableId !== null) {
            await client.query(
                `UPDATE cafe_tables SET status = 'occupied', updated_at = NOW() WHERE id = $1`,
                [validTableId]
            )
        }

        await client.query('COMMIT')
        return Report(201, 'Order saved!', { id: order.rows[0].id, table_id: validTableId, subtotal, tax, total: Number((subtotal + tax).toFixed(2)) }, res)
    } catch (error) {
        await client.query('ROLLBACK')
        next(error)
    } finally {
        client.release()
    }
})

posRouter.patch('/orders/:id', async (req, res, next) => {
    const { id } = req.params
    const { table_id, items = [] } = req.body
    if (!/^\d+$/.test(String(id)))
        return next(new AppError(400, 'Please provide a valid order id!'))
    if (!Array.isArray(items) || items.length === 0)
        return next(new AppError(400, 'Please add at least one item to the order!'))

    const client = await pool.connect()
    try {
        await client.query('BEGIN')
        const order = await client.query(
            'SELECT id, table_id, payment_status FROM orders WHERE id = $1 FOR UPDATE',
            [id]
        )
        if (order.rowCount === 0)
            throw new AppError(404, 'Order not found!')
        if (order.rows[0].payment_status === 'paid')
            throw new AppError(409, 'A paid order cannot be changed!')

        let validTableId = null
        if (table_id !== undefined && table_id !== null && table_id !== '') {
            if (!/^\d+$/.test(String(table_id)))
                throw new AppError(400, 'Please provide a valid table!')
            const table = await client.query(
                `SELECT id FROM cafe_tables
                 WHERE id = $1 AND status IN ('available', 'occupied', 'reserved')
                 FOR UPDATE`,
                [table_id]
            )
            if (table.rowCount === 0)
                throw new AppError(404, 'Table not found or inactive!')
            validTableId = table.rows[0].id
        }

        let subtotal = 0
        const normalizedItems = []
        for (const item of items) {
            if (!/^\d+$/.test(String(item.product_id)) || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0)
                throw new AppError(400, 'Please provide valid order items!')
            const product = await client.query(
                'SELECT id, name, price, is_available FROM products WHERE id = $1 FOR UPDATE',
                [item.product_id]
            )
            if (product.rowCount === 0 || product.rows[0].is_available === false)
                throw new AppError(404, 'Product not found or unavailable!')
            const quantity = Number(item.quantity)
            const { unitPrice, notes } = getOrderItemOptions(item, product.rows[0].price)
            subtotal += quantity * unitPrice
            normalizedItems.push({
                productId: product.rows[0].id,
                productName: product.rows[0].name,
                quantity,
                unitPrice,
                notes,
            })
        }

        const existingItem = await client.query(
            'SELECT customer_id FROM order_items WHERE order_id = $1 LIMIT 1',
            [id]
        )
        let customerId = existingItem.rows[0]?.customer_id
        if (!customerId) {
            const customer = await client.query('INSERT INTO customer DEFAULT VALUES RETURNING id')
            customerId = customer.rows[0].id
        }

        await client.query(
            'UPDATE orders SET order_items_id = NULL WHERE id = $1',
            [id]
        )
        await client.query('DELETE FROM order_items WHERE order_id = $1', [id])
        let firstItemId = null
        for (const item of normalizedItems) {
            const inserted = await client.query(
                `INSERT INTO order_items
                 (customer_id, order_id, product_id, product_name, quantity, unit_price, notes)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 RETURNING id`,
                [customerId, id, item.productId, item.productName, item.quantity, item.unitPrice, item.notes]
            )
            if (firstItemId === null) firstItemId = inserted.rows[0].id
        }

        const tax = Number((subtotal * 0.085).toFixed(2))
        await client.query(
            `UPDATE orders
             SET table_id = $1, subtotal = $2, tax = $3, discount = 0,
                 order_items_id = $4, updated_at = NOW()
             WHERE id = $5`,
            [validTableId, subtotal, tax, firstItemId, id]
        )

        if (order.rows[0].table_id && String(order.rows[0].table_id) !== String(validTableId)) {
            await client.query(
                `UPDATE cafe_tables SET status = 'available', updated_at = NOW()
                 WHERE id = $1`,
                [order.rows[0].table_id]
            )
        }
        if (validTableId !== null) {
            await client.query(
                `UPDATE cafe_tables SET status = 'occupied', updated_at = NOW()
                 WHERE id = $1`,
                [validTableId]
            )
        }

        await client.query('COMMIT')
        return Report(200, 'Order updated!', { id: Number(id) }, res)
    } catch (error) {
        await client.query('ROLLBACK')
        next(error)
    } finally {
        client.release()
    }
})

posRouter.patch('/orders/:id/pay', async (req, res, next) => {
    const { id } = req.params
    const { method = 'cash' } = req.body
    if (!/^\d+$/.test(String(id)))
        return next(new AppError(400, 'Please provide a valid order id!'))
    if (!['cash', 'card', 'online', 'other'].includes(method))
        return next(new AppError(400, 'Please provide a valid payment method!'))

    const client = await pool.connect()
    try {
        await client.query('BEGIN')
        const order = await client.query(
            'SELECT id, table_id, subtotal, tax, discount, payment_status FROM orders WHERE id = $1 FOR UPDATE',
            [id]
        )
        if (order.rowCount === 0)
            throw new AppError(404, 'Order not found!')
        if (order.rows[0].payment_status === 'paid')
            throw new AppError(409, 'This order is already paid!')

        const items = await client.query(
            'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
            [id]
        )
        for (const item of items.rows) {
            await client.query(
                `UPDATE products
                 SET stock = GREATEST(stock - $1, 0), updated_at = NOW()
                 WHERE id = $2`,
                [item.quantity, item.product_id]
            )
        }

        const paymentAmount = Number((
            Number(order.rows[0].subtotal) +
            Number(order.rows[0].tax) -
            Number(order.rows[0].discount)
        ).toFixed(2))
        await client.query(
            `INSERT INTO payments (order_id, amount, method, status, paid_at)
             VALUES ($1, $2, $3, 'paid', NOW())`,
            [id, paymentAmount, method]
        )
        await client.query(
            `UPDATE orders
             SET status = 'completed', payment_status = 'paid', updated_at = NOW()
             WHERE id = $1`,
            [id]
        )
        if (order.rows[0].table_id) {
            await client.query(
                `UPDATE cafe_tables SET status = 'available', updated_at = NOW()
                 WHERE id = $1`,
                [order.rows[0].table_id]
            )
        }

        await client.query('COMMIT')
        return Report(200, 'Payment completed!', { id: Number(id) }, res)
    } catch (error) {
        await client.query('ROLLBACK')
        next(error)
    } finally {
        client.release()
    }
})

module.exports = posRouter
