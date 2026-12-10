import { useState } from "react"
import ranges from "../utils/ranges"
import MainHeader from "./MainHeader"
import AccountingHeading from "./AccountingHeading"
import { FiAlertCircle, FiBarChart2 } from "react-icons/fi"
import { openCategoryForm, removeCategory } from '../utils/categoryForm'
import categoryName from "../utils/functions/categoryName"
import { openProductForm, removeProduct } from "../utils/productForm"
import AccountContent from "./AccountContent"

function Main({ products,
    purchases, expenses, sales, activeView,
    tables, openOrders, dashboardLoading, notice,
    search, setSearch, setCategoryForm, setModal,
    categories, money, setNotice, changeView,
    setProductForm
}) {

    const selectedNavigation = navigation.find((item) => item.id === activeView)
    return (
        <main className="accounting-main">
            <MainHeader
                activeView={activeView}
                selectedNavigation={selectedNavigation}
            />
            <AccountContent 
                    selectedNavigation={selectedNavigation}
                    sales={sales}
                    products={products}
                    purchases={purchases}
                    expenses={expenses}
                    tables={tables}
                    activeView={activeView}
                    openOrders={openOrders}
                    dashboardLoading={dashboardLoading}
                    notice={notice}
                    setNotice={setNotice}
                    search={search}
                    setSearch={setSearch}
                    setCategoryForm={setCategoryForm}
                    setModal={setModal}
                    categories={categories}
                    money={money}
                    changeView={changeView}
                    setProductForm={setProductForm}
                    setDashboardReload={setDashboardReload}
                    />
        </main>
    )
}

export default Main