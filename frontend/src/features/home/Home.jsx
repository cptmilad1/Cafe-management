import { useEffect, useMemo, useState } from "react"
import { FiCoffee, FiGrid, FiPackage, FiPlus, FiShoppingBag, FiSun } from "react-icons/fi"
import { useTranslation } from "react-i18next"
import NavBar from "../navbar/navbar"
import Button from "../shared/components/masterComponents/Button"
import Card from "../shared/components/masterComponents/Card"
import OrderPanel from "./components/OrderPanel"
import ProductCard from "./components/ProductCard"
import getOptions from "./utils/getOptions"
import updateProductOption from './utils/updateProductOptions'
import request from '../shared/api/createRequest'

async function readCollection(response, collectionName) {
  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload.msg || `Could not load ${collectionName} (${response.status}).`)
  }
  if (!Array.isArray(payload.data)) {
    throw new Error(`The ${collectionName} response is invalid.`)
  }
  return payload.data
}

function getCategoryIcon(category) {
  if (/(coffee|espresso|قهوه)/i.test(category)) return FiCoffee
  if (/(tea|چای|دمنوش)/i.test(category)) return FiSun
  if (/(bakery|bread|pastry|شیرینی|نان)/i.test(category)) return FiPackage
  return FiGrid
}

function toMenuItem(product, categoriesById) {
  const category = categoriesById.get(String(product.category_id)) || "Other"
  const nameAndCategory = `${product.name} ${category}`
  const isDrink = /(coffee|espresso|latte|cold|ice|tea|قهوه|چای|نوشیدنی|دمنوش|ماچا|آیس|لاته)/i.test(nameAndCategory)
  const price = Number(product.price)

  if (!product.id || !product.name || !Number.isFinite(price)) {
    throw new Error("The products response contains an invalid menu item.")
  }

  return {
    id: String(product.id),
    name: product.name,
    description: product.description || "",
    category,
    price,
    art: isDrink ? "espresso" : "croissant",
    isDrink,
  }
}

function Home() {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [order, setOrder] = useState([])
  const [orderNumber, setOrderNumber] = useState(2156)
  const [paymentMethod, setPaymentMethod] = useState("Card")
  const [productOptions, setProductOptions] = useState({})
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
  const [selectedTableId, setSelectedTableId] = useState("")
  const [openOrdersVisible, setOpenOrdersVisible] = useState(false)
  const menuCategories = useMemo(
    () => ["All", ...new Set(menuItems.map((item) => item.category))],
    [menuItems]
  )
  const sidebarCategories = useMemo(
    () => [
      { label: "All items", value: "All", icon: FiGrid },
      ...menuCategories.slice(1).map((value) => ({
        label: value,
        value,
        icon: getCategoryIcon(value),
      })),
    ],
    [menuCategories]
  )

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesQuery = !normalizedQuery ||
        `${item.name} ${item.description} ${item.category} ${t(String(item.name || "").replace(/\s+/g, " ").trim())} ${t(String(item.description || "").replace(/\s+/g, " ").trim())} ${t(String(item.category || "").replace(/\s+/g, " ").trim())}`.toLowerCase().includes(normalizedQuery)
      const matchesCategory = category === "All" || item.category === category
      return matchesQuery && matchesCategory
    })
  }, [category, menuItems, query, t])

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



  function addToOrder(item) {
    const options = getOptions(productOptions, item.id)
    const size = item.isDrink ? options.size : "regular"
    const milk = item.isDrink && options.milk
    setOrder((current) => {
      const existing = current.find((line) =>
        line.productId === item.id && line.size === size && line.milk === milk
      )
      if (existing) {
        return current.map((line) =>
          line === existing ? { ...line, quantity: line.quantity + 1 } : line
        )
      }
      return [...current, { productId: item.id, size, milk, quantity: 1 }]
    })
    setToast({
      title: t("Added to order"),
      message: t("{{name}} is in order #{{id}}.", { name: t(item.name), id: orderNumber }),
    })
  }

  function changeQuantity(targetLine, change) {
    setOrder((current) => current
      .map((line) => line.productId === targetLine.productId &&
        line.size === targetLine.size && line.milk === targetLine.milk
        ? { ...line, quantity: line.quantity + change }
        : line)
      .filter((line) => line.quantity > 0)
    )
  }

  function startNewOrder() {
    setOrder([])
    setActiveOrderId(null)
    setSelectedTableId("")
    setOpenOrdersVisible(false)
    setOrderNumber((number) => number + 1)
  }

  function getSavedOptions(notes) {
    if (!notes) return { size: "regular", milk: false }
    try {
      const options = JSON.parse(notes)
      const validSizes = ["small", "regular", "large"]
      if (!validSizes.includes(options.size) || typeof options.milk !== "boolean") {
        return { size: "regular", milk: false }
      }
      return { size: options.size, milk: options.milk }
    } catch {
      return { size: "regular", milk: false }
    }
  }

  function selectOpenOrder(openOrder) {
    setActiveOrderId(String(openOrder.id))
    setSelectedTableId(openOrder.table_id ? String(openOrder.table_id) : "")
    setOrder((openOrder.items || []).map((item) => ({
      productId: String(item.product_id),
      ...getSavedOptions(item.notes),
      quantity: Number(item.quantity),
    })))
    setOrderNumber(Number(openOrder.id))
    setOpenOrdersVisible(false)
  }

  function normalizedItems() {
    return order.map((line) => {
      return {
        product_id: Number(line.productId),
        quantity: line.quantity,
        size: line.size,
        milk: line.milk,
      }
    })
  }

  async function saveOpenOrder() {
    if (order.length === 0) return
    try {
      const body = {
        table_id: selectedTableId || null,
        items: normalizedItems(),
      }
      if (activeOrderId) {
        await request(`pos/orders/${activeOrderId}`, { method: "PATCH", body })
      } else {
        await request("pos/orders", { method: "POST", body })
      }
      setOrder([])
      setActiveOrderId(null)
      setSelectedTableId("")
      setOrderNumber((number) => number + 1)
      setToast({ title: t("Order saved"), message: t("The unpaid order was saved to the database.") })
      setOpenOrdersVisible(false)
      setPosReload((current) => current + 1)
    } catch (error) {
      setToast({ title: t("Could not save order"), message: t(error.message) })
    }
  }

  async function completeOrder(total) {
    if (order.length === 0) return
    try {
      let orderId = activeOrderId
      const body = {
        table_id: selectedTableId || null,
        items: normalizedItems(),
      }
      if (!orderId) {
        const payload = await request("pos/orders", { method: "POST", body })
        orderId = String(payload.data.id)
      } else {
        await request(`pos/orders/${orderId}`, { method: "PATCH", body })
      }

      await request(`pos/orders/${orderId}/pay`, {
        method: "PATCH",
        body: { method: paymentMethod.toLowerCase() },
      })
      setShiftSales((amount) => Number((amount + total).toFixed(2)))
      setCompletedOrders((count) => count + 1)
      setToast({
        title: t("Sale completed"),
        message: t("Order #{{id}} was paid with {{method}}.", {
          id: orderId,
          method: t(paymentMethod),
        }),
      })
      setOrder([])
      setActiveOrderId(null)
      setSelectedTableId("")
      setOrderNumber((number) => number + 1)
      setPosReload((current) => current + 1)
    } catch (error) {
      setToast({ title: t("Could not complete sale"), message: t(error.message) })
    }
  }

  const today = new Intl.DateTimeFormat(i18n.language === "fa" ? "fa-IR" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())
  return (
    <div className="pos-app">
      <aside className="side-nav" aria-label={t("Menu sections")}>
        <div className="side-nav__logo"><FiCoffee /></div>
        <div className="side-nav__divider" />
        <nav className="side-nav__links">
          {sidebarCategories.map(({ label, value, icon: Icon }) => (
            <button
              type="button"
              key={value}
              className={`side-nav__item${category === value ? " is-active" : ""}`}
              onClick={() => setCategory(value)}
              aria-current={category === value ? "page" : undefined}
            >
              <span className="side-nav__icon"><Icon /></span>
              <span>{t(label)}</span>
            </button>
          ))}
        </nav>
        <div className="side-nav__bottom">
          <span className="side-nav__open-dot" />
          <span>{t("OPEN")}</span>
        </div>
      </aside>

      <div className="pos-main">
        <NavBar
          searchValue={query}
          onSearchChange={setQuery}
          completedOrders={completedOrders}
          shiftSales={shiftSales}
        />

        <main className="workspace">
          <section className="menu-section" aria-labelledby="menu-heading">
            <div className="welcome-row">
              <div>
                <p className="welcome-row__date">{today} <span className="welcome-row__dot">·</span> {t("Counter {{number}}", { number: "01" })}</p>
                <h1 id="menu-heading">{t("Good coffee,")} <em>{t("good day.")}</em></h1>
                <p className="welcome-row__subtitle">{t("Make someone's day a little better.")}</p>
              </div>
              <Card className="shift-card shift-card--actions">
                <button type="button" className="shift-card__action" onClick={startNewOrder}>
                  <FiPlus /> <span>{t("New order")}</span>
                </button>
                <button
                  type="button"
                  className="shift-card__action"
                  onClick={() => setOpenOrdersVisible((visible) => !visible)}
                  aria-expanded={openOrdersVisible}
                >
                  <FiShoppingBag /> <span>{t("Unpaid orders")}</span><b>{openOrders.length}</b>
                </button>
                {openOrdersVisible && (
                  <div className="open-orders-popover">
                    <strong>{t("Today's orders")}</strong>
                    {openOrders.length === 0 ? (
                      <p>{t("There are no unpaid orders.")}</p>
                    ) : openOrders.map((openOrder) => (
                      <button
                        type="button"
                        key={openOrder.id}
                        onClick={() => selectOpenOrder(openOrder)}
                      >
                        <span>{t("Order #{{id}}", { id: openOrder.id })}</span>
                        <b>{openOrder.table_name
                          ? t("Table {{name}}", { name: openOrder.table_name })
                          : t("No table")}</b>
                        <small>{t((openOrder.items?.length || 0) === 1 ? "{{count}} item" : "{{count}} items", { count: openOrder.items?.length || 0 })} · ${Number(openOrder.total || 0).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</small>
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="menu-toolbar">
              <div className="category-tabs" role="tablist" aria-label={t("Filter menu by category")}>
                {menuCategories.map((item) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={category === item}
                    className={category === item ? "category-tab is-active" : "category-tab"}
                    key={item}
                    onClick={() => setCategory(item)}
                  >
                    {t(item)}
                  </button>
                ))}
              </div>
              <span className="menu-toolbar__count">{t(filteredItems.length === 1 ? "{{count}} item" : "{{count}} items", { count: filteredItems.length })}</span>
            </div>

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
                      onAdd={() => addToOrder(item)}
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
            onQuantityChange={changeQuantity}
            onClear={() => setOrder([])}
            onCheckout={completeOrder}
            onSave={saveOpenOrder}
            tables={tables}
            selectedTableId={selectedTableId}
            onTableChange={setSelectedTableId}
          />
        </main>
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
