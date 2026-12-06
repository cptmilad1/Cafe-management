import { useEffect, useMemo, useState } from "react"
import { FiCoffee, FiGrid, FiPackage, FiShoppingBag, FiSun } from "react-icons/fi"
import NavBar from "../navbar/navbar"
import Button from "../shared/components/masterComponents/Button"
import Card from "../shared/components/masterComponents/Card"
import OrderPanel from "./components/OrderPanel"
import ProductCard from "./components/ProductCard"
import { initialOrder, menuCategories, menuItems } from "./data/menu"

const sidebarCategories = [
  { label: "All items", value: "All", icon: FiGrid },
  { label: "Coffee", value: "Coffee", icon: FiCoffee },
  { label: "Tea", value: "Tea", icon: FiSun },
  { label: "Bakery", value: "Bakery", icon: FiPackage },
]

function Home() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [order, setOrder] = useState(initialOrder)
  const [orderNumber, setOrderNumber] = useState(2156)
  const [paymentMethod, setPaymentMethod] = useState("Card")
  const [productOptions, setProductOptions] = useState({})
  const [shiftSales, setShiftSales] = useState(0)
  const [completedOrders, setCompletedOrders] = useState(0)
  const [toast, setToast] = useState(null)

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesQuery = !normalizedQuery ||
        `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(normalizedQuery)
      const matchesCategory = category === "All" ||
        (category === "Coffee" && ["Espresso", "Latte", "Cold brew"].includes(item.category)) ||
        item.category === category
      return matchesQuery && matchesCategory
    })
  }, [category, query])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  function getOptions(productId) {
    return productOptions[productId] ?? { size: "regular", milk: false }
  }

  function updateProductOption(productId, key, value) {
    setProductOptions((current) => ({
      ...current,
      [productId]: {
        ...(current[productId] ?? { size: "regular", milk: false }),
        [key]: value,
      },
    }))
  }

  function addToOrder(item) {
    const options = getOptions(item.id)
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
    setToast({ title: "Added to order", message: `${item.name} is in order #${orderNumber}.` })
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

  function completeOrder(total) {
    if (order.length === 0) return
    setShiftSales((amount) => Number((amount + total).toFixed(2)))
    setCompletedOrders((count) => count + 1)
    setToast({
      title: "Demo sale completed",
      message: `Order #${orderNumber} closed with ${paymentMethod.toLowerCase()}. No payment was processed.`,
    })
    setOrder([])
    setOrderNumber((number) => number + 1)
  }

  const activeSidebarCategory = category === "Espresso" || category === "Latte" || category === "Cold brew"
    ? "Coffee"
    : category
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())
  const itemCount = order.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <div className="pos-app">
      <aside className="side-nav" aria-label="Menu sections">
        <div className="side-nav__logo"><FiCoffee /></div>
        <div className="side-nav__divider" />
        <nav className="side-nav__links">
          {sidebarCategories.map(({ label, value, icon: Icon }) => (
            <button
              type="button"
              key={value}
              className={`side-nav__item${activeSidebarCategory === value ? " is-active" : ""}`}
              onClick={() => setCategory(value)}
              aria-current={activeSidebarCategory === value ? "page" : undefined}
            >
              <span className="side-nav__icon"><Icon /></span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-nav__bottom">
          <span className="side-nav__open-dot" />
          <span>OPEN</span>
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
                <p className="welcome-row__date">{today} <span className="welcome-row__dot">·</span> Counter 01</p>
                <h1 id="menu-heading">Good coffee, <em>good day.</em></h1>
                <p className="welcome-row__subtitle">Make someone&apos;s day a little better.</p>
              </div>
              <Card className="shift-card">
                <span className="shift-card__icon"><FiShoppingBag /></span>
                <span><small>OPEN ORDER</small><strong>#{orderNumber}</strong></span>
                <span className="shift-card__count">{itemCount}</span>
              </Card>
            </div>

            <div className="menu-toolbar">
              <div className="category-tabs" role="tablist" aria-label="Filter menu by category">
                {menuCategories.map((item) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={category === item}
                    className={category === item ? "category-tab is-active" : "category-tab"}
                    key={item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <span className="menu-toolbar__count">{filteredItems.length} items</span>
            </div>

            {filteredItems.length ? (
              <div className="product-grid">
                {filteredItems.map((item) => {
                  const options = getOptions(item.id)
                  return (
                    <ProductCard
                      key={item.id}
                      item={item}
                      size={options.size}
                      withPlantMilk={options.milk}
                      onSizeChange={(size) => updateProductOption(item.id, "size", size)}
                      onMilkChange={() => updateProductOption(item.id, "milk", !options.milk)}
                      onAdd={() => addToOrder(item)}
                    />
                  )
                })}
              </div>
            ) : (
              <Card className="no-results">
                <span className="no-results__icon"><FiCoffee /></span>
                <h2>No menu items found</h2>
                <p>Try a different search or category.</p>
                <Button variant="outline" onClick={() => { setQuery(""); setCategory("All") }}>
                  Show all items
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
          />
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__check">✓</span>
          <span><strong>{toast.title}</strong><small>{toast.message}</small></span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">×</button>
        </div>
      )}
    </div>
  )
}

export default Home
