const pool = require('../utils/pool')
const AppError = require('../utils/appError')
const Report = require('../utils/reportSenter')

function parseId(value, label) {
    if (!/^[1-9]\d*$/.test(String(value)))
        throw new AppError(400, `Please provide a valid ${label}!`)
    return String(value)
}

function parseDate(value, label) {
    if (value === undefined) return new Date().toISOString().slice(0, 10)
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(Date.parse(`${value}T00:00:00Z`)))
        throw new AppError(400, `Please provide a valid ${label}!`)
    return value
}

async function getDashboardData(req, res) {
    const [categories, products, sales, purchases, expenses, tables, openOrders] = await Promise.all([
        pool.query(
            `SELECT id, name, description, is_active
             FROM categories
             ORDER BY name`
        ),
        pool.query(
            `SELECT id, category_id, name, description, sku, price, cost, stock, min_stock, is_available
             FROM products
             ORDER BY name`
        ),
        pool.query(
            `SELECT item.id, item.order_id, item.product_id, item.product_name,
                    item.quantity, item.unit_price, item.line_total, order_row.created_at
             FROM order_items AS item
             JOIN orders AS order_row ON order_row.id = item.order_id
             WHERE order_row.status = 'completed'
               AND order_row.payment_status = 'paid'
             ORDER BY order_row.created_at DESC`
        ),
        pool.query(
            `SELECT id, product_id, product_name, quantity, unit_cost, supplier, purchase_date
             FROM purchases
             ORDER BY purchase_date DESC, id DESC`
        ),
        pool.query(
            `SELECT id, title, category, amount, expense_date
             FROM expenses
             ORDER BY expense_date DESC, id DESC`
        ),
        pool.query(
            `SELECT id, name, capacity, status, updated_at
             FROM cafe_tables
             ORDER BY name`
        ),
        pool.query(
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
                                'line_total', item.line_total
                            )
                            ORDER BY item.id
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
        ),
    ])

    return Report(200, 'Dashboard data fetched!', {
        categories: categories.rows,
        products: products.rows,
        sales: sales.rows,
        purchases: purchases.rows,
        expenses: expenses.rows,
        tables: tables.rows,
        openOrders: openOrders.rows,
    }, res)
}

async function addPurchase(req, res) {
    const { product_id, quantity, unit_cost, supplier = '', purchase_date } = req.body
    const productId = parseId(product_id, 'product id')
    const parsedQuantity = Number(quantity)
    const parsedUnitCost = Number(unit_cost)

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0)
        throw new AppError(400, 'Please provide a valid purchase quantity!')
    if (!Number.isFinite(parsedUnitCost) || parsedUnitCost < 0)
        throw new AppError(400, 'Please provide a valid unit cost!')
    if (typeof supplier !== 'string' || supplier.length > 150)
        throw new AppError(400, 'Please provide a valid supplier!')
    const purchaseDate = parseDate(purchase_date, 'purchase date')

    const client = await pool.connect()
    try {
        await client.query('BEGIN')
        const product = await client.query(
            'SELECT id, name FROM products WHERE id = $1 FOR UPDATE',
            [productId]
        )
        if (product.rowCount === 0)
            throw new AppError(404, 'Product not found!')

        const result = await client.query(
            `INSERT INTO purchases (product_id, product_name, quantity, unit_cost, supplier, purchase_date)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, product_id, product_name, quantity, unit_cost, supplier, purchase_date`,
            [productId, product.rows[0].name, parsedQuantity, parsedUnitCost, supplier.trim(), purchaseDate]
        )
        await client.query(
            `UPDATE products
             SET stock = stock + $1, cost = $2, updated_at = NOW()
             WHERE id = $3`,
            [parsedQuantity, parsedUnitCost, productId]
        )
        await client.query('COMMIT')
        return Report(201, 'Purchase saved!', result.rows[0], res)
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}

async function addExpense(req, res) {
    const { title, category, amount, expense_date } = req.body
    const parsedAmount = Number(amount)
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 200)
        throw new AppError(400, 'Please provide a valid expense title!')
    if (typeof category !== 'string' || !category.trim() || category.trim().length > 100)
        throw new AppError(400, 'Please provide a valid expense category!')
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0)
        throw new AppError(400, 'Please provide a valid expense amount!')
    const expenseDate = parseDate(expense_date, 'expense date')

    const result = await pool.query(
        `INSERT INTO expenses (title, category, amount, expense_date)
         VALUES ($1, $2, $3, $4)
         RETURNING id, title, category, amount, expense_date`,
        [title.trim(), category.trim(), parsedAmount, expenseDate]
    )
    return Report(201, 'Expense saved!', result.rows[0], res)
}

async function saveProduct(req, res) {
    const id = req.params.id ? parseId(req.params.id, 'product id') : null
    const { category_id, name, description, sku, price, cost = 0, stock = 0, min_stock = 5, is_available = true } = req.body

    if (typeof name !== 'string' || !name.trim())
        throw new AppError(400, 'Please provide a valid product name!')
    if (category_id !== undefined && category_id !== null)
        parseId(category_id, 'category id')
    const parsedPrice = Number(price)
    const parsedCost = Number(cost)
    const parsedStock = Number(stock)
    const parsedMinStock = Number(min_stock)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0)
        throw new AppError(400, 'Please provide a valid product price!')
    if (!Number.isFinite(parsedCost) || parsedCost < 0)
        throw new AppError(400, 'Please provide a valid product cost!')
    if (!Number.isInteger(parsedStock) || parsedStock < 0)
        throw new AppError(400, 'Please provide a valid stock quantity!')
    if (!Number.isInteger(parsedMinStock) || parsedMinStock < 0)
        throw new AppError(400, 'Please provide a valid minimum stock quantity!')

    if (id) {
        const result = await pool.query(
            `UPDATE products
             SET category_id = $1, name = $2, description = $3, sku = $4,
                 price = $5, cost = $6, stock = $7, min_stock = $8,
                 is_available = $9, updated_at = NOW()
             WHERE id = $10
             RETURNING id, category_id, name, description, sku, price, cost, stock, min_stock, is_available`,
            [category_id || null, name.trim(), description || null, sku || null,
             parsedPrice, parsedCost, parsedStock, parsedMinStock, is_available, id]
        )
        if (result.rowCount === 0)
            throw new AppError(404, 'Product not found!')
        return Report(200, 'Product updated!', result.rows[0], res)
    }

    const result = await pool.query(
        `INSERT INTO products (category_id, name, description, sku, price, cost, stock, min_stock, is_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, category_id, name, description, sku, price, cost, stock, min_stock, is_available`,
        [category_id || null, name.trim(), description || null, sku || null,
         parsedPrice, parsedCost, parsedStock, parsedMinStock, is_available]
    )
    return Report(201, 'Product added!', result.rows[0], res)
}

async function deleteProduct(req, res) {
    const id = parseId(req.params.id, 'product id')
    const result = await pool.query(
        'DELETE FROM products WHERE id = $1 RETURNING id',
        [id]
    )
    if (result.rowCount === 0)
        throw new AppError(404, 'Product not found!')
    return Report(200, 'Product deleted!', result.rows[0], res)
}

async function saveCategory(req, res) {
    const id = req.params.id ? parseId(req.params.id, 'category id') : null
    const { name, description, is_active = true } = req.body
    if (typeof name !== 'string' || !name.trim())
        throw new AppError(400, 'Please provide a valid category name!')

    if (id) {
        const result = await pool.query(
            `UPDATE categories
             SET name = $1, description = $2, is_active = $3, updated_at = NOW()
             WHERE id = $4
             RETURNING id, name, description, is_active`,
            [name.trim(), description || null, is_active, id]
        )
        if (result.rowCount === 0)
            throw new AppError(404, 'Category not found!')
        return Report(200, 'Category updated!', result.rows[0], res)
    }

    const result = await pool.query(
        `INSERT INTO categories (name, description, is_active)
         VALUES ($1, $2, $3)
         RETURNING id, name, description, is_active`,
        [name.trim(), description || null, is_active]
    )
    return Report(201, 'Category added!', result.rows[0], res)
}

async function deleteCategory(req, res) {
    const id = parseId(req.params.id, 'category id')
    const result = await pool.query(
        'DELETE FROM categories WHERE id = $1 RETURNING id',
        [id]
    )
    if (result.rowCount === 0)
        throw new AppError(404, 'Category not found!')
    return Report(200, 'Category deleted!', result.rows[0], res)
}

async function saveTable(req, res) {
    const id = req.params.id ? parseId(req.params.id, 'table id') : null
    const { name, capacity, status = 'available' } = req.body
    const validStatuses = ['available', 'occupied', 'reserved', 'inactive']
    const parsedCapacity = Number(capacity)

    if (typeof name !== 'string' || !name.trim())
        throw new AppError(400, 'Please provide a valid table name!')
    if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0)
        throw new AppError(400, 'Please provide a valid table capacity!')
    if (!validStatuses.includes(status))
        throw new AppError(400, 'Please provide a valid table status!')

    if (id) {
        const result = await pool.query(
            `UPDATE cafe_tables
             SET name = $1, capacity = $2, status = $3, updated_at = NOW()
             WHERE id = $4
             RETURNING id, name, capacity, status, updated_at`,
            [name.trim(), parsedCapacity, status, id]
        )
        if (result.rowCount === 0)
            throw new AppError(404, 'Table not found!')
        return Report(200, 'Table updated!', result.rows[0], res)
    }

    const result = await pool.query(
        `INSERT INTO cafe_tables (name, capacity, status)
         VALUES ($1, $2, $3)
         RETURNING id, name, capacity, status, updated_at`,
        [name.trim(), parsedCapacity, status]
    )
    return Report(201, 'Table added!', result.rows[0], res)
}

async function deleteTable(req, res) {
    const id = parseId(req.params.id, 'table id')
    const result = await pool.query(
        'DELETE FROM cafe_tables WHERE id = $1 RETURNING id',
        [id]
    )
    if (result.rowCount === 0)
        throw new AppError(404, 'Table not found!')
    return Report(200, 'Table deleted!', result.rows[0], res)
}

module.exports = {
    getDashboardData,
    addPurchase,
    addExpense,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveTable,
    deleteTable,
}
