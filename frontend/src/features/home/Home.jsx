import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import NavBar from "../navbar/navbar"
import getOptions from "./utils/getOptions"
import readCollection from "./utils/readCollection"
import toMenuItem from "./utils/toMenuItem"
import SideBarMenu from "./components/sideBarMenu"
import Main from "./components/main"





function Home() {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [shiftSales, setShiftSales] = useState(0)
  const [completedOrders, setCompletedOrders] = useState(0)
  const [toast, setToast] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState("")
  const [menuReload, setMenuReload] = useState(0)
  const [posReload, setPosReload] = useState(0)
  const [tables, setTables] = useState([])
  const [openOrders, setOpenOrders] = useState([])
  const [activeOrderId, setActiveOrderId] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadMenu() {
      setMenuLoading(true)
      setMenuError("")

      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch("/api/products", { signal: controller.signal }),
          fetch("/api/categories", { signal: controller.signal }),
        ])
        const [products, categories] = await Promise.all([
          readCollection(productsResponse, "products"),
          readCollection(categoriesResponse, "categories"),
        ])
        const activeCategories = categories.filter((item) => item.is_active !== false)
        const activeCategoryIds = new Set(activeCategories.map((item) => String(item.id)))
        const categoriesById = new Map(
          activeCategories.map((item) => [String(item.id), item.name])
        )
        const availableProducts = products
          .filter((item) =>
            item.is_available !== false &&
            (item.category_id == null || activeCategoryIds.has(String(item.category_id)))
          )
          .map((item) => toMenuItem(item, categoriesById))

        if (active) setMenuItems(availableProducts)
      } catch (error) {
        if (controller.signal.aborted) return
        console.error("Could not load the menu from the database.", error)
        if (active) setMenuError(error.message || "Could not load the menu from the database.")
      } finally {
        if (active) setMenuLoading(false)
      }
    }

    loadMenu()
    return () => {
      active = false
      controller.abort()
    }
  }, [menuReload])

  useEffect(() => {
    let active = true


    //have to change
    async function loadPosData() {
      try {
        const [tablesResponse, ordersResponse] = await Promise.all([
          fetch('/api/pos/tables'),
          fetch('/api/pos/orders/open-today'),
        ])
        const [tablesPayload, ordersPayload] = await Promise.all([
          tablesResponse.json(),
          ordersResponse.json(),
        ])
        if (!tablesResponse.ok || !ordersResponse.ok) {
          throw new Error(tablesPayload.msg || ordersPayload.msg || 'Could not load POS data.')
        }
        if (active) {
          setTables(tablesPayload.data || [])
          setOpenOrders(ordersPayload.data || [])
        }
      } catch (error) {
        if (active) setToast({ title: i18n.t("Could not load orders"), message: i18n.t(error.message) })
      }
    }

    loadPosData()
    return () => { active = false }
  }, [menuReload, posReload, activeOrderId, i18n])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <div className="pos-app">
      <SideBarMenu setCategory={setCategory} category={category} menuItems={menuItems}/>

      <div className="pos-main">
        <NavBar
          searchValue={query}
          onSearchChange={setQuery}
          completedOrders={completedOrders}
          shiftSales={shiftSales}/>
        <Main query={query}
              setQuery={setQuery}
              menuItems={menuItems} 
              category={category} 
              setActiveOrderId={setActiveOrderId} 
              openOrders={openOrders}
              setCategory={setCategory} 
              menuLoading={menuLoading}
              menuError={menuError}
              getOptions={getOptions}
              setToast={setToast}
              tables={tables}
              activeOrderId={activeOrderId}
              setShiftSales={setShiftSales}
              setCompletedOrders={setCompletedOrders}
              setPosReload={setPosReload}
              setMenuReload={setMenuReload}
              />
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__check">✓</span>
          <span><strong>{toast.title}</strong><small>{toast.message}</small></span>
          <button type="button" onClick={() => setToast(null)} aria-label={t("Dismiss notification")}>×</button>
        </div>
      )}
    </div>
  )
}

export default Home
