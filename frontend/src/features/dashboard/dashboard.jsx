import { useMemo, useState } from "react"
import { Link } from "react-router"
import {
  FiAlertCircle,
  FiArrowDownLeft,
  FiArrowLeft,
  FiArrowUpRight,
  FiBarChart2,
  FiBox,
  FiCoffee,
  FiCreditCard,
  FiEdit2,
  FiGrid,
  FiPlus,
  FiTag,
  FiTrash2,
  FiTrendingUp,
  FiX,
} from "react-icons/fi"
import "./dashboard.css"

const STORAGE_KEYS = {
  products: "clover-accounting-products",
  categories: "clover-accounting-categories",
  purchases: "clover-accounting-purchases",
  expenses: "clover-accounting-expenses",
}

const seedCategories = [
  { id: "cat-coffee", name: "قهوه", description: "نوشیدنی‌های بر پایه قهوه" },
  { id: "cat-cold", name: "نوشیدنی سرد", description: "نوشیدنی‌های خنک و سرددم" },
  { id: "cat-tea", name: "چای و دمنوش", description: "چای، ماچا و دمنوش" },
  { id: "cat-bakery", name: "شیرینی و نان", description: "محصولات تازه روز" },
]

const seedProducts = [
  { id: "espresso", name: "اسپرسو", sku: "CF-001", categoryId: "cat-coffee", price: 2.6, cost: 0.82, stock: 46, minStock: 12, description: "دابل شات متعادل و غلیظ" },
  { id: "cappuccino", name: "کاپوچینو", sku: "CF-002", categoryId: "cat-coffee", price: 3.4, cost: 1.15, stock: 9, minStock: 12, description: "اسپرسو با شیر بخار داده شده" },
  { id: "flat-white", name: "فلت وایت", sku: "CF-003", categoryId: "cat-coffee", price: 3.6, cost: 1.2, stock: 24, minStock: 10, description: "میکروفوم لطیف و ریسترتو" },
  { id: "vanilla-latte", name: "لاته وانیلی", sku: "CF-004", categoryId: "cat-coffee", price: 4.1, cost: 1.42, stock: 7, minStock: 10, description: "اسپرسو با وانیل دست‌ساز" },
  { id: "caramel-latte", name: "لاته کارامل", sku: "CF-005", categoryId: "cat-coffee", price: 4.4, cost: 1.55, stock: 19, minStock: 10, description: "لاته با کارامل شیرین" },
  { id: "cold-brew", name: "کولد برو", sku: "CL-001", categoryId: "cat-cold", price: 3.9, cost: 1.1, stock: 5, minStock: 10, description: "قهوه سرددم ۱۸ ساعته" },
  { id: "iced-mocha", name: "آیس موکا", sku: "CL-002", categoryId: "cat-cold", price: 4.6, cost: 1.65, stock: 17, minStock: 8, description: "اسپرسو سرد با شکلات و شیر" },
  { id: "matcha", name: "ماچا لاته", sku: "TE-001", categoryId: "cat-tea", price: 4.3, cost: 1.58, stock: 13, minStock: 8, description: "ماچای تشریفاتی تازه‌دم" },
  { id: "chai", name: "چای ماسالا", sku: "TE-002", categoryId: "cat-tea", price: 3.8, cost: 1.22, stock: 6, minStock: 9, description: "چای سیاه با ادویه‌های گرم" },
  { id: "croissant", name: "کروسان کره‌ای", sku: "BK-001", categoryId: "cat-bakery", price: 3.2, cost: 1.05, stock: 18, minStock: 8, description: "لایه‌ای و تازه پخته‌شده" },
  { id: "blueberry-muffin", name: "مافین بلوبری", sku: "BK-002", categoryId: "cat-bakery", price: 3.5, cost: 1.18, stock: 4, minStock: 8, description: "مافین نرم با بلوبری تازه" },
  { id: "banana-bread", name: "نان موزی", sku: "BK-003", categoryId: "cat-bakery", price: 3.7, cost: 1.24, stock: 11, minStock: 6, description: "نان موزی با گردوی برشته" },
]

const salePattern = [
  ["espresso", 18], ["vanilla-latte", 14], ["croissant", 11], ["cold-brew", 10],
  ["cappuccino", 9], ["caramel-latte", 8], ["matcha", 7], ["blueberry-muffin", 6],
  ["flat-white", 6], ["chai", 5], ["iced-mocha", 5], ["banana-bread", 4],
]

function readStored(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Could not load ${key} from local storage.`, error)
    return fallback
  }
}

function saveStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error)
    return false
  }
}

function makeSampleSales() {
  const today = new Date()
  return Array.from({ length: 30 }, (_, dayIndex) => {
    const date = new Date(today)
    date.setDate(today.getDate() - dayIndex)
    const variation = dayIndex % 6
    return salePattern.map(([productId, baseQuantity], itemIndex) => ({
      id: `${dayIndex}-${productId}`,
      productId,
      quantity: Math.max(1, Math.round(baseQuantity * (0.62 + variation * 0.1) - (itemIndex % 3))),
      date: date.toISOString().slice(0, 10),
    }))
  }).flat()
}

const sampleSales = makeSampleSales()
const initialPurchases = [
  { id: "purchase-1", productId: "espresso", quantity: 24, unitCost: 0.78, supplier: "Roastery Co.", date: sampleSales[0].date },
  { id: "purchase-2", productId: "croissant", quantity: 18, unitCost: 1.05, supplier: "Daily Bake", date: sampleSales[22].date },
  { id: "purchase-3", productId: "matcha", quantity: 12, unitCost: 1.5, supplier: "Green Leaf", date: sampleSales[44].date },
  { id: "purchase-4", productId: "cold-brew", quantity: 16, unitCost: 1.08, supplier: "Roastery Co.", date: sampleSales[66].date },
]

const initialExpenses = [
  { id: "expense-1", title: "قبض برق و آب", category: "قبوض", amount: 38, date: sampleSales[0].date },
  { id: "expense-2", title: "بسته‌بندی بیرون‌بر", category: "ملزومات", amount: 24.5, date: sampleSales[17].date },
  { id: "expense-3", title: "تعمیر دستگاه اسپرسو", category: "تعمیرات", amount: 65, date: sampleSales[35].date },
]

const ranges = [
  { label: "۷ روز اخیر", days: 7 },
  { label: "۳۰ روز اخیر", days: 30 },
  { label: "۹۰ روز اخیر", days: 90 },
]

const navigation = [
  { id: "overview", label: "نمای کلی", icon: FiGrid },
  { id: "products", label: "محصولات و موجودی", icon: FiBox },
  { id: "categories", label: "دسته‌بندی‌ها", icon: FiTag },
  { id: "sales", label: "فروش‌ها", icon: FiArrowUpRight },
  { id: "purchases", label: "خریدها", icon: FiArrowDownLeft },
  { id: "expenses", label: "هزینه‌ها", icon: FiCreditCard },
]

const money = (amount) => `$${Number(amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const dateLabel = (value) => new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`))

function Dashboard() {
  const [products, setProducts] = useState(() => readStored(STORAGE_KEYS.products, seedProducts))
  const [categories, setCategories] = useState(() => readStored(STORAGE_KEYS.categories, seedCategories))
  const [purchases, setPurchases] = useState(() => readStored(STORAGE_KEYS.purchases, initialPurchases))
  const [expenses, setExpenses] = useState(() => readStored(STORAGE_KEYS.expenses, initialExpenses))
  const [range, setRange] = useState(7)
  const [activeView, setActiveView] = useState("overview")
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState("")
  const [search, setSearch] = useState("")
  const [productForm, setProductForm] = useState(null)
  const [categoryForm, setCategoryForm] = useState(null)
  const [purchaseForm, setPurchaseForm] = useState({ productId: "", quantity: 1, unitCost: "", supplier: "" })
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "قبوض", amount: "", date: new Date().toISOString().slice(0, 10) })

  const rangeStart = useMemo(() => {
    const date = new Date()
    date.setDate(date.getDate() - range + 1)
    return date.toISOString().slice(0, 10)
  }, [range])
  const filteredSales = useMemo(() => sampleSales.filter((sale) => sale.date >= rangeStart), [rangeStart])
  const filteredPurchases = useMemo(() => purchases.filter((purchase) => purchase.date >= rangeStart), [purchases, rangeStart])
  const filteredExpenses = useMemo(() => expenses.filter((expense) => expense.date >= rangeStart), [expenses, rangeStart])
  const salesByProduct = useMemo(() => filteredSales.reduce((totals, sale) => {
    totals[sale.productId] = (totals[sale.productId] || 0) + sale.quantity
    return totals
  }, {}), [filteredSales])
  const soldProducts = useMemo(() => products.map((product) => ({
    ...product,
    sold: salesByProduct[product.id] || 0,
  })).sort((a, b) => b.sold - a.sold), [products, salesByProduct])
  const totalSales = filteredSales.reduce((sum, sale) => {
    const product = products.find((item) => item.id === sale.productId)
    return sum + sale.quantity * (product?.price || 0)
  }, 0)
  const costOfGoods = filteredSales.reduce((sum, sale) => {
    const product = products.find((item) => item.id === sale.productId)
    return sum + sale.quantity * (product?.cost || 0)
  }, 0)
  const totalPurchases = filteredPurchases.reduce((sum, purchase) => sum + purchase.quantity * purchase.unitCost, 0)
  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const grossProfit = totalSales - costOfGoods
  const netProfit = grossProfit - totalExpenses
  const lowStock = products.filter((product) => product.stock <= product.minStock)
  const filteredProducts = soldProducts.filter((product) =>
    `${product.name} ${product.sku}`.toLowerCase().includes(search.trim().toLowerCase())
  )

  const chartPoints = useMemo(() => {
    const days = Array.from({ length: range }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (range - index - 1))
      const key = date.toISOString().slice(0, 10)
      const amount = filteredSales.reduce((sum, sale) => {
        if (sale.date !== key) return sum
        const product = products.find((item) => item.id === sale.productId)
        return sum + sale.quantity * (product?.price || 0)
      }, 0)
      return { date: key, amount }
    })
    const maximum = Math.max(...days.map((day) => day.amount), 1)
    return days.map((day, index) => ({
      ...day,
      x: days.length === 1 ? 50 : 8 + (index / (days.length - 1)) * 84,
      y: 88 - (day.amount / maximum) * 70,
    }))
  }, [filteredSales, products, range])
  const chartPath = chartPoints.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ")

  function persist(key, value, setter, message) {
    setter(value)
    if (!saveStored(key, value)) {
      setNotice("ذخیره در این مرورگر انجام نشد. فضای ذخیره‌سازی را بررسی کنید.")
      return
    }
    setNotice(message)
  }

  function openProductForm(product = null) {
    setProductForm(product
      ? { ...product }
      : { id: "", name: "", sku: "", categoryId: categories[0]?.id || "", price: "", cost: "", stock: 0, minStock: 5, description: "" })
    setModal({ type: "product" })
  }

  function saveProduct(event) {
    event.preventDefault()
    const next = productForm.id
      ? products.map((product) => product.id === productForm.id ? { ...productForm, price: Number(productForm.price), cost: Number(productForm.cost), stock: Number(productForm.stock), minStock: Number(productForm.minStock) } : product)
      : [...products, { ...productForm, id: `product-${Date.now()}`, price: Number(productForm.price), cost: Number(productForm.cost), stock: Number(productForm.stock), minStock: Number(productForm.minStock) }]
    persist(STORAGE_KEYS.products, next, setProducts, productForm.id ? "تغییرات محصول ذخیره شد." : "محصول جدید اضافه شد.")
    setModal(null)
  }

  function removeProduct(product) {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return
    persist(STORAGE_KEYS.products, products.filter((item) => item.id !== product.id), setProducts, "محصول حذف شد.")
  }

  function openCategoryForm(category = null) {
    setCategoryForm(category ? { ...category } : { id: "", name: "", description: "" })
    setModal({ type: "category" })
  }

  function saveCategory(event) {
    event.preventDefault()
    const next = categoryForm.id
      ? categories.map((category) => category.id === categoryForm.id ? categoryForm : category)
      : [...categories, { ...categoryForm, id: `category-${Date.now()}` }]
    persist(STORAGE_KEYS.categories, next, setCategories, categoryForm.id ? "دسته‌بندی ویرایش شد." : "دسته‌بندی اضافه شد.")
    setModal(null)
  }

  function removeCategory(category) {
    if (products.some((product) => product.categoryId === category.id)) {
      setNotice("برای حذف این دسته‌بندی، ابتدا محصولات وابسته را به دستهٔ دیگری منتقل کنید.")
      return
    }
    if (!window.confirm(`دسته‌بندی «${category.name}» حذف شود؟`)) return
    persist(STORAGE_KEYS.categories, categories.filter((item) => item.id !== category.id), setCategories, "دسته‌بندی حذف شد.")
  }

  function openPurchaseForm() {
    const product = products.find((item) => item.id === purchaseForm.productId) || products[0]
    setPurchaseForm({ productId: product?.id || "", quantity: 1, unitCost: product?.cost || "", supplier: "" })
    setModal({ type: "purchase" })
  }

  function savePurchase(event) {
    event.preventDefault()
    const purchase = {
      ...purchaseForm,
      id: `purchase-${Date.now()}`,
      quantity: Number(purchaseForm.quantity),
      unitCost: Number(purchaseForm.unitCost),
      supplier: purchaseForm.supplier.trim() || "بدون نام",
      date: new Date().toISOString().slice(0, 10),
    }
    const nextPurchases = [purchase, ...purchases]
    const nextProducts = products.map((product) => product.id === purchase.productId
      ? { ...product, stock: Number(product.stock) + purchase.quantity, cost: purchase.unitCost }
      : product)
    const savedPurchases = saveStored(STORAGE_KEYS.purchases, nextPurchases)
    const savedProducts = saveStored(STORAGE_KEYS.products, nextProducts)
    setPurchases(nextPurchases)
    setProducts(nextProducts)
    setModal(null)
    setNotice(savedPurchases && savedProducts
      ? "خرید ثبت شد و موجودی محصول به‌روزرسانی شد."
      : "خرید در صفحه ثبت شد، اما ذخیره‌سازی مرورگر کامل نشد.")
  }

  function openExpenseForm() {
    setExpenseForm({ title: "", category: "قبوض", amount: "", date: new Date().toISOString().slice(0, 10) })
    setModal({ type: "expense" })
  }

  function saveExpense(event) {
    event.preventDefault()
    const expense = { ...expenseForm, id: `expense-${Date.now()}`, amount: Number(expenseForm.amount) }
    persist(STORAGE_KEYS.expenses, [expense, ...expenses], setExpenses, "هزینه ثبت شد و در سود خالص لحاظ شد.")
    setModal(null)
  }

  function changeView(view) {
    setActiveView(view)
    setSearch("")
  }

  const selectedNavigation = navigation.find((item) => item.id === activeView)

  return (
    <div className="accounting-app" dir="rtl">
      <aside className="accounting-sidebar">
        <Link className="accounting-brand" to="/" aria-label="بازگشت به صندوق کافه">
          <span className="accounting-brand__mark"><FiCoffee /></span>
          <span>clover<span>&</span>co.<small>مدیریت کافه</small></span>
        </Link>
        <p className="accounting-sidebar__caption">مدیریت کسب‌وکار</p>
        <nav className="accounting-nav" aria-label="بخش‌های حسابداری">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={activeView === id ? "is-active" : ""} onClick={() => changeView(id)}>
              <Icon aria-hidden="true" /><span>{label}</span>
              {id === "products" && lowStock.length > 0 && <small>{lowStock.length}</small>}
            </button>
          ))}
        </nav>
        <div className="accounting-sidebar__footer">
          <span className="accounting-open-indicator" />
          <span>صندوق فعال است</span>
          <Link to="/" aria-label="بازگشت به صندوق"><FiArrowLeft /></Link>
        </div>
      </aside>

      <main className="accounting-main">
        <header className="accounting-topbar">
          <div className="accounting-topbar__crumb"><span>clover&co.</span><b>/</b>{selectedNavigation?.label}</div>
          <div className="accounting-topbar__actions">
            <span className="accounting-demo-badge">حالت نمایشی · اطلاعات نمونه</span>
            <Link className="accounting-back-link" to="/"><FiCoffee /> بازگشت به صندوق</Link>
            <span className="accounting-avatar">A</span>
          </div>
        </header>

        <div className="accounting-content">
          <div className="accounting-heading">
            <div>
              <p className="accounting-eyebrow">مدیریت مالی و انبار</p>
              <h1>{selectedNavigation?.label || "داشبورد حسابداری"}</h1>
              <p className="accounting-heading__sub">نمایی روشن از فروش، سود و وضعیت موجودی کافه</p>
            </div>
            <div className="accounting-heading__actions">
              <label className="accounting-range">
                <span>بازه گزارش</span>
                <select value={range} onChange={(event) => setRange(Number(event.target.value))} aria-label="بازه گزارش">
                  {ranges.map((item) => <option value={item.days} key={item.days}>{item.label}</option>)}
                </select>
              </label>
              {activeView === "products" && <button className="accounting-button accounting-button--primary" onClick={() => openProductForm()}><FiPlus /> افزودن محصول</button>}
              {activeView === "categories" && <button className="accounting-button accounting-button--primary" onClick={() => openCategoryForm()}><FiPlus /> افزودن دسته</button>}
              {activeView === "purchases" && <button className="accounting-button accounting-button--primary" onClick={openPurchaseForm}><FiPlus /> ثبت خرید</button>}
              {activeView === "overview" && <button className="accounting-button accounting-button--primary" onClick={openPurchaseForm}><FiPlus /> ثبت خرید جدید</button>}
              {(activeView === "expenses" || activeView === "overview") && <button className="accounting-button accounting-button--light" onClick={openExpenseForm}><FiPlus /> ثبت هزینه</button>}
            </div>
          </div>

          <div className="accounting-demo-note"><FiAlertCircle /> این صفحه با داده‌های نمونه و ذخیره‌سازی همین مرورگر کار می‌کند؛ هنوز به سفارش‌ها و پایگاه‌دادهٔ اصلی متصل نیست.</div>
          {notice && <div className="accounting-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="بستن پیام"><FiX /></button></div>}

          {activeView === "overview" && (
            <>
              <section className="accounting-metrics" aria-label="خلاصه عملکرد">
                <MetricCard title="فروش خالص" value={money(totalSales)} detail={`${filteredSales.length} قلم فروش در این بازه`} icon={FiTrendingUp} tone="orange" />
                <MetricCard title="سود خالص تخمینی" value={money(netProfit)} detail={`${totalSales ? Math.round((netProfit / totalSales) * 100) : 0}٪ پس از هزینه‌ها`} icon={FiBarChart2} tone={netProfit < 0 ? "orange" : "green"} />
                <MetricCard title="خرید و هزینه کالا" value={money(totalPurchases)} detail={`${filteredPurchases.length} خرید ثبت‌شده`} icon={FiArrowDownLeft} tone="brown" />
                <MetricCard title="ارزش موجودی" value={money(products.reduce((sum, product) => sum + product.stock * product.cost, 0))} detail={`${products.reduce((sum, product) => sum + product.stock, 0)} واحد کالا`} icon={FiBox} tone="gold" />
              </section>

              <section className="accounting-overview-grid">
                <article className="accounting-card accounting-chart-card">
                  <div className="accounting-card__header">
                    <div><h2>روند فروش</h2><p>مبلغ فروش روزانه در بازه انتخابی</p></div>
                    <span className="accounting-chart-total">{money(totalSales)}</span>
                  </div>
                  <div className="accounting-chart">
                    <div className="accounting-chart__axis"><span>{money(Math.max(...chartPoints.map((point) => point.amount), 0))}</span><span>۰</span></div>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="نمودار روند فروش">
                      <defs><linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#e58b48" stopOpacity=".24" /><stop offset="100%" stopColor="#e58b48" stopOpacity="0" /></linearGradient></defs>
                      {[20, 43, 66, 89].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#f0ece7" strokeWidth=".5" />)}
                      <path d={`${chartPath} L 92 100 L 8 100 Z`} fill="url(#sales-area)" />
                      <path d={chartPath} fill="none" stroke="#d98543" strokeWidth="1.7" vectorEffect="non-scaling-stroke" />
                      {chartPoints.filter((_, index) => index % Math.ceil(chartPoints.length / 7) === 0 || index === chartPoints.length - 1).map((point) => (
                        <circle key={point.date} cx={point.x} cy={point.y} r="1.5" fill="#fffdfa" stroke="#d98543" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
                      ))}
                    </svg>
                  </div>
                  <div className="accounting-chart__labels">
                    {[chartPoints[0], chartPoints[Math.floor(chartPoints.length / 3)], chartPoints[Math.floor(chartPoints.length * 2 / 3)], chartPoints.at(-1)].filter(Boolean).map((point) => <span key={point.date}>{dateLabel(point.date)}</span>)}
                  </div>
                </article>

                <article className="accounting-card accounting-best-card">
                  <div className="accounting-card__header"><div><h2>عملکرد محصولات</h2><p>بر اساس تعداد فروش</p></div><FiTrendingUp className="accounting-card__header-icon" /></div>
                  <div className="accounting-ranking">
                    {soldProducts.slice(0, 4).map((product, index) => (
                      <div className="accounting-ranking__item" key={product.id}>
                        <span className={`accounting-ranking__number accounting-ranking__number--${index + 1}`}>{index + 1}</span>
                        <span className="accounting-ranking__name">{product.name}<small>{categoryName(categories, product.categoryId)}</small></span>
                        <strong>{product.sold}<small> عدد</small></strong>
                      </div>
                    ))}
                  </div>
                  <button className="accounting-text-button" onClick={() => changeView("sales")}>مشاهده گزارش فروش <FiArrowLeft /></button>
                </article>
              </section>

              <section className="accounting-lower-grid">
                <article className="accounting-card">
                  <div className="accounting-card__header"><div><h2>نیازمند شارژ فوری</h2><p>محصولاتی که موجودی‌شان به حداقل رسیده</p></div><span className="accounting-alert-count">{lowStock.length}</span></div>
                  {lowStock.length ? (
                    <div className="accounting-stock-list">
                      {lowStock.slice(0, 4).map((product) => (
                        <div className="accounting-stock-list__item" key={product.id}>
                          <span className="accounting-stock-list__icon"><FiBox /></span>
                          <span>{product.name}<small>حداقل موجودی: {product.minStock}</small></span>
                          <strong className="accounting-stock-list__qty">{product.stock} عدد</strong>
                          <button type="button" aria-label={`ویرایش ${product.name}`} onClick={() => openProductForm(product)}><FiEdit2 /></button>
                        </div>
                      ))}
                    </div>
                  ) : <p className="accounting-empty">همه محصولات موجودی کافی دارند.</p>}
                  <button className="accounting-text-button" onClick={() => changeView("products")}>مدیریت موجودی <FiArrowLeft /></button>
                </article>
                <article className="accounting-card accounting-profit-card">
                  <div className="accounting-card__header"><div><h2>خلاصه سود و زیان</h2><p>گزارش بازه انتخابی</p></div><FiBarChart2 className="accounting-card__header-icon" /></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--sales" />درآمد فروش</span><strong>{money(totalSales)}</strong></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--cost" />بهای تمام‌شده کالای فروش‌رفته</span><strong>− {money(costOfGoods)}</strong></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--expense" />هزینه‌های عملیاتی</span><strong>− {money(totalExpenses)}</strong></div>
                  <div className="accounting-profit-row accounting-profit-row--subtotal"><span>سود ناخالص</span><strong>{money(grossProfit)}</strong></div>
                  <div className="accounting-profit-row accounting-profit-row--total"><span>{netProfit < 0 ? "زیان خالص" : "سود خالص تخمینی"}</span><strong className={netProfit < 0 ? "is-loss" : ""}>{money(netProfit)}</strong></div>
                  <p className="accounting-profit-footnote">هزینه خرید موجودی در جریان نقدی ثبت می‌شود؛ سود با بهای تمام‌شدهٔ کالای فروش‌رفته محاسبه شده است.</p>
                </article>
              </section>
            </>
          )}

          {activeView === "products" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header accounting-table-heading">
                <div><h2>فهرست محصولات</h2><p>قیمت، بهای خرید و موجودی هر محصول</p></div>
                <input className="accounting-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجوی نام یا کد کالا" aria-label="جست‌وجوی محصول" />
              </div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>محصول</th><th>دسته‌بندی</th><th>قیمت فروش</th><th>بهای خرید</th><th>موجودی</th><th>فروش این بازه</th><th>عملیات</th></tr></thead>
                <tbody>{filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td><strong>{product.name}</strong><small>{product.sku || "بدون کد"}</small></td>
                    <td>{categoryName(categories, product.categoryId)}</td>
                    <td>{money(product.price)}</td><td>{money(product.cost)}</td>
                    <td><span className={product.stock <= product.minStock ? "accounting-stock-pill is-low" : "accounting-stock-pill"}>{product.stock} عدد{product.stock <= product.minStock && " · شارژ"}</span></td>
                    <td>{product.sold} عدد</td>
                    <td><span className="accounting-row-actions"><button title="ویرایش و جزئیات" onClick={() => openProductForm(product)}><FiEdit2 /></button><button title="حذف محصول" onClick={() => removeProduct(product)}><FiTrash2 /></button></span></td>
                  </tr>
                ))}</tbody>
              </table></div>
              {!filteredProducts.length && <p className="accounting-empty">محصولی با این مشخصات پیدا نشد.</p>}
            </section>
          )}

          {activeView === "categories" && (
            <section className="accounting-category-grid">
              {categories.map((category) => {
                const count = products.filter((product) => product.categoryId === category.id).length
                return <article className="accounting-card accounting-category-card" key={category.id}>
                  <span className="accounting-category-card__icon"><FiTag /></span>
                  <div><h2>{category.name}</h2><p>{category.description || "بدون توضیحات"}</p><small>{count} محصول</small></div>
                  <span className="accounting-row-actions"><button aria-label={`ویرایش ${category.name}`} onClick={() => openCategoryForm(category)}><FiEdit2 /></button><button aria-label={`حذف ${category.name}`} onClick={() => removeCategory(category)}><FiTrash2 /></button></span>
                </article>
              })}
              {!categories.length && <article className="accounting-card accounting-empty">هنوز دسته‌بندی ثبت نشده است.</article>}
            </section>
          )}

          {activeView === "sales" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>محصولات فروخته‌شده</h2><p>مقایسه پرفروش‌ترین و کم‌فروش‌ترین محصولات در {ranges.find((item) => item.days === range)?.label}</p></div></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>رتبه</th><th>محصول</th><th>تعداد فروش</th><th>درآمد</th><th>سود ناخالص</th><th>سهم از فروش</th></tr></thead>
                <tbody>{soldProducts.map((product, index) => {
                  const revenue = product.sold * product.price
                  return <tr key={product.id}><td><span className={`accounting-ranking__number accounting-ranking__number--${index + 1}`}>{index + 1}</span></td><td><strong>{product.name}</strong><small>{categoryName(categories, product.categoryId)}</small></td><td>{product.sold} عدد</td><td>{money(revenue)}</td><td>{money(product.sold * (product.price - product.cost))}</td><td>{totalSales ? Math.round(revenue / totalSales * 100) : 0}٪</td></tr>
                })}</tbody>
              </table></div>
            </section>
          )}

          {activeView === "purchases" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>سوابق خرید و تأمین کالا</h2><p>ثبت خرید، افزایش خودکار موجودی و به‌روزرسانی بهای خرید</p></div><strong className="accounting-chart-total">{money(totalPurchases)}</strong></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>تاریخ</th><th>محصول</th><th>تأمین‌کننده</th><th>تعداد</th><th>قیمت واحد</th><th>جمع خرید</th></tr></thead>
                <tbody>{filteredPurchases.map((purchase) => <tr key={purchase.id}><td>{dateLabel(purchase.date)}</td><td><strong>{products.find((item) => item.id === purchase.productId)?.name || "محصول حذف‌شده"}</strong></td><td>{purchase.supplier}</td><td>{purchase.quantity}</td><td>{money(purchase.unitCost)}</td><td>{money(purchase.quantity * purchase.unitCost)}</td></tr>)}</tbody>
              </table></div>
              {!filteredPurchases.length && <p className="accounting-empty">در این بازه خریدی ثبت نشده است.</p>}
            </section>
          )}
          {activeView === "expenses" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>هزینه‌های عملیاتی</h2><p>ثبت هزینه‌های جاری و اثر آن‌ها بر سود خالص</p></div><strong className="accounting-chart-total">{money(totalExpenses)}</strong></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>تاریخ</th><th>عنوان هزینه</th><th>دسته هزینه</th><th>مبلغ</th></tr></thead>
                <tbody>{filteredExpenses.map((expense) => <tr key={expense.id}><td>{dateLabel(expense.date)}</td><td><strong>{expense.title}</strong></td><td>{expense.category}</td><td>{money(expense.amount)}</td></tr>)}</tbody>
              </table></div>
              {!filteredExpenses.length && <p className="accounting-empty">در این بازه هزینه‌ای ثبت نشده است.</p>}
            </section>
          )}
          <footer className="accounting-footer"><span>گزارش‌ها براساس {ranges.find((item) => item.days === range)?.label} نمایش داده می‌شوند.</span><span>نسخه نمایشی · clover&co.</span></footer>
        </div>
      </main>

      {modal?.type === "product" && <Modal title={productForm.id ? "ویرایش و جزئیات محصول" : "افزودن محصول"} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveProduct}>
          <label>نام محصول<input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
          <div className="accounting-form__row">
            <label>کد کالا / SKU<input value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} /></label>
            <label>دسته‌بندی<select required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}><option value="">انتخاب دسته</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          </div>
          <div className="accounting-form__row accounting-form__row--three">
            <label>قیمت فروش ($)<input required type="number" min="0" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
            <label>بهای خرید ($)<input required type="number" min="0" step="0.01" value={productForm.cost} onChange={(event) => setProductForm({ ...productForm, cost: event.target.value })} /></label>
            <label>موجودی فعلی<input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} /></label>
          </div>
          <label>حداقل موجودی برای هشدار<input required type="number" min="0" step="1" value={productForm.minStock} onChange={(event) => setProductForm({ ...productForm, minStock: event.target.value })} /></label>
          <label>توضیحات<textarea rows="2" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
          {!categories.length && <p className="accounting-form__error">برای ثبت محصول ابتدا یک دسته‌بندی بسازید.</p>}
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>انصراف</button><button disabled={!categories.length} className="accounting-button accounting-button--primary" type="submit">ذخیره محصول</button></div>
        </form>
      </Modal>}

      {modal?.type === "category" && <Modal title={categoryForm.id ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveCategory}>
          <label>نام دسته‌بندی<input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
          <label>توضیحات<textarea rows="3" value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>انصراف</button><button className="accounting-button accounting-button--primary" type="submit">ذخیره دسته‌بندی</button></div>
        </form>
      </Modal>}

      {modal?.type === "purchase" && <Modal title="ثبت خرید جدید" onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={savePurchase}>
          <label>محصول<select required value={purchaseForm.productId} onChange={(event) => {
            const product = products.find((item) => item.id === event.target.value)
            setPurchaseForm({ ...purchaseForm, productId: event.target.value, unitCost: product?.cost || "" })
          }}>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
          <div className="accounting-form__row">
            <label>تعداد<input required type="number" min="1" step="1" value={purchaseForm.quantity} onChange={(event) => setPurchaseForm({ ...purchaseForm, quantity: event.target.value })} /></label>
            <label>قیمت خرید واحد ($)<input required type="number" min="0" step="0.01" value={purchaseForm.unitCost} onChange={(event) => setPurchaseForm({ ...purchaseForm, unitCost: event.target.value })} /></label>
          </div>
          <label>نام تأمین‌کننده<input value={purchaseForm.supplier} onChange={(event) => setPurchaseForm({ ...purchaseForm, supplier: event.target.value })} placeholder="مثلاً Roastery Co." /></label>
          <p className="accounting-purchase-total">مبلغ کل خرید <strong>{money(Number(purchaseForm.quantity) * Number(purchaseForm.unitCost))}</strong></p>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>انصراف</button><button disabled={!products.length} className="accounting-button accounting-button--primary" type="submit">ثبت خرید و افزایش موجودی</button></div>
        </form>
      </Modal>}

      {modal?.type === "expense" && <Modal title="ثبت هزینه عملیاتی" onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveExpense}>
          <label>عنوان هزینه<input required value={expenseForm.title} onChange={(event) => setExpenseForm({ ...expenseForm, title: event.target.value })} placeholder="مثلاً قبض برق" /></label>
          <div className="accounting-form__row">
            <label>دسته هزینه<select value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}><option>قبوض</option><option>ملزومات</option><option>اجاره</option><option>حقوق و دستمزد</option><option>تعمیرات</option><option>سایر هزینه‌ها</option></select></label>
            <label>مبلغ ($)<input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} /></label>
          </div>
          <label>تاریخ ثبت<input required type="date" value={expenseForm.date} onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })} /></label>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>انصراف</button><button className="accounting-button accounting-button--primary" type="submit">ثبت هزینه</button></div>
        </form>
      </Modal>}
    </div>
  )
}

function categoryName(categories, categoryId) {
  return categories.find((category) => category.id === categoryId)?.name || "بدون دسته"
}

function MetricCard({ title, value, detail, icon: Icon, tone }) {
  return <article className="accounting-metric-card"><span className={`accounting-metric-card__icon accounting-metric-card__icon--${tone}`}><Icon /></span><div><span>{title}</span><strong>{value}</strong><small>{detail}</small></div></article>
}

function Modal({ title, onClose, children }) {
  return <div className="accounting-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="accounting-modal" role="dialog" aria-modal="true" aria-labelledby="accounting-modal-title">
      <header><h2 id="accounting-modal-title">{title}</h2><button type="button" onClick={onClose} aria-label="بستن"><FiX /></button></header>
      {children}
    </section>
  </div>
}

export default Dashboard
