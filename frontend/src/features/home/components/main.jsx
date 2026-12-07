import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import WelcomeSection from './welcomeSection'
import MenuToolbar from './menuToolbar'
import OrderPanel from './OrderPanel'
import ProductCard from './ProductCard'
import addToOrder from '../utils/addOrder'
import updateProductOption from '../utils/updateProductOptions'
import changeQuantity from '../utils/changeQTY'
import saveOpenOrder from '../utils/saveOpenOrder'
import { FiCoffee } from 'react-icons/fi'
import Card from '../../shared/components/masterComponents/Card'
import Button from '../../shared/components/masterComponents/Button'
import completeOrder from '../utils/completedOrder'


function Main({
    query, 
    setQuery,
    menuItems, 
    category,  
    openOrders, 
    setCategory, 
    menuLoading, 
    menuError, 
    getOptions, 
    setToast,
    tables,
    setActiveOrderId,
    activeOrderId,
    setShiftSales,
    setCompletedOrders,
    setPosReload,
    setMenuReload
}) {
    const [order, setOrder] = useState([])
    const [orderNumber, setOrderNumber] = useState(0)
    const [paymentMethod, setPaymentMethod] = useState("Card")
    const [productOptions, setProductOptions] = useState({})
    const [selectedTableId, setSelectedTableId] = useState("")
    const [openOrdersVisible, setOpenOrdersVisible] = useState(false)    
    
    
    const {t} = useTranslation()
    const filteredItems = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase()
        return menuItems.filter((item) => {
          const matchesQuery = !normalizedQuery ||
            `${item.name} ${item.description} ${item.category} ${t(String(item.name || "").replace(/\s+/g, " ").trim())} ${t(String(item.description || "").replace(/\s+/g, " ").trim())} ${t(String(item.category || "").replace(/\s+/g, " ").trim())}`.toLowerCase().includes(normalizedQuery)
          const matchesCategory = category === "All" || item.category === category
          return matchesQuery && matchesCategory
        })
      }, [category, menuItems, query, t])
    return (
        <main className="workspace">
            <section className="menu-section" aria-labelledby="menu-heading">
                <WelcomeSection 
                        setOrder={setOrder} 
                        setOrderNumber={setOrderNumber} 
                        setActiveOrderId={setActiveOrderId} 
                        setSelectedTableId={setSelectedTableId} 
                        openOrders={openOrders} 
                        openOrdersVisible={openOrdersVisible}
                        setOpenOrdersVisible={setOpenOrdersVisible}
                        />
                <MenuToolbar 
                        category={category} 
                        setCategory={setCategory} 
                        filteredItems={filteredItems}
                        />
                {menuLoading ? (
                    <Card className="no-results">
                        <span className="no-results__icon"><FiCoffee /></span>
                        <h2>{t("Loading menu")}</h2>
                        <p>{t("Getting products from the database.")}</p>
                    </Card>
                ) : menuError ? (
                    <Card className="no-results" role="alert">
                        <span className="no-results__icon"><FiCoffee /></span>
                        <h2>{t("Could not load menu")}</h2>
                        <p>{t(menuError)}</p>
                        <Button variant="outline" onClick={() => setMenuReload((current) => current + 1)}>
                            {t("Try again")}
                        </Button>
                    </Card>
                ) : filteredItems.length ? (
                    <div className="product-grid">
                        {filteredItems.map((item) => {
                            const options = getOptions(productOptions, item.id)
                            return (
                                <ProductCard
                                    key={item.id}
                                    item={item}
                                    size={options.size}
                                    withPlantMilk={options.milk}
                                    onSizeChange={(size) => updateProductOption(setProductOptions, item.id, "size", size)}
                                    onMilkChange={() => updateProductOption(setProductOptions, item.id, "milk", !options.milk)}
                                    onAdd={() => addToOrder(item, getOptions, productOptions, setOrder, setToast, orderNumber, t)}
                                />
                            )
                        })}
                    </div>
                ) : (
                    <Card className="no-results">
                        <span className="no-results__icon"><FiCoffee /></span>
                        <h2>{t("No menu items found")}</h2>
                        <p>{t("Try a different search or category.")}</p>
                        <Button variant="outline" onClick={() => { setQuery(""); setCategory("All") }}>
                            {t("Show all items")}
                        </Button>
                    </Card>
                )}
            </section>
            <OrderPanel
                order={order}
                products={menuItems}
                orderNumber={orderNumber}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                onQuantityChange={(targetLine, change) => changeQuantity(targetLine, change, setOrder)}
                onClear={() => setOrder([])}
                onCheckout={(total) => completeOrder(total, order, activeOrderId, selectedTableId, paymentMethod, setShiftSales, setCompletedOrders, setToast, setOrder, setActiveOrderId, setOrderNumber, setPosReload, setSelectedTableId, t)}
                onSave={() => saveOpenOrder(selectedTableId, order, activeOrderId, setOrder, setActiveOrderId, setSelectedTableId, setOrderNumber, setToast, setOpenOrdersVisible, setPosReload, t)}
                tables={tables}
                selectedTableId={selectedTableId}
                onTableChange={setSelectedTableId}
            />
        </main>
    )
}

export default Main