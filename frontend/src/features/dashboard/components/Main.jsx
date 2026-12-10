import MainHeader from "./MainHeader"
import AccountContent from "./AccountContent"
import navigation from "../utils/navigation"

function Main({ products,
    purchases, expenses, sales, activeView,
    tables, openOrders, dashboardLoading, notice,
    search, setSearch, setCategoryForm, setModal,
    categories, money, setNotice, changeView,
    setProductForm, setTableForm, setDashboardReload,
    lowStock, purchaseForm, setPurchaseForm, setExpenseForm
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
                    setTableForm={setTableForm}
                    lowStock={lowStock}
                    purchaseForm={purchaseForm}
                    setPurchaseForm={setPurchaseForm}
                    setExpenseForm={setExpenseForm}
                    />
        </main>
    )
}

export default Main