const express = require('express')
const Authenticator = require('../auth/middleware/authenticate')
const DashboardPinChecker = require('../auth/middleware/dashboardPinChecker')
const {
    getDashboardData,
    addPurchase,
    addExpense,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveTable,
    deleteTable,
} = require('../controls/dashboardOptions')

const dashboardRouter = express.Router()
dashboardRouter.use(Authenticator, DashboardPinChecker)
dashboardRouter.get('/', getDashboardData)
dashboardRouter.post('/purchases', addPurchase)
dashboardRouter.post('/expenses', addExpense)
dashboardRouter.post('/products', saveProduct)
dashboardRouter.put('/products/:id', saveProduct)
dashboardRouter.delete('/products/:id', deleteProduct)
dashboardRouter.post('/categories', saveCategory)
dashboardRouter.put('/categories/:id', saveCategory)
dashboardRouter.delete('/categories/:id', deleteCategory)
dashboardRouter.post('/tables', saveTable)
dashboardRouter.put('/tables/:id', saveTable)
dashboardRouter.delete('/tables/:id', deleteTable)

module.exports = dashboardRouter
