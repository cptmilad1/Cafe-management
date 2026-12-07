import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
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
  FiShoppingBag,
  FiTag,
  FiTrash2,
  FiTrendingUp,
  FiX,
} from "react-icons/fi"
import request from "../shared/api/createRequest"
import LanguageSwitcher from "../locales/LanguageSwitcher"
import "./dashboard.css"

function toUiProduct(product) {
  return {
    ...product,
    id: String(product.id),
    categoryId: product.category_id == null ? "" : String(product.category_id),
    price: Number(product.price),
    cost: Number(product.cost),
    stock: Number(product.stock),
    minStock: Number(product.min_stock),
  }
}

function toUiCategory(category) {
  return { ...category, id: String(category.id) }
}

function toUiSale(sale) {
  return {
    ...sale,
    id: String(sale.id),
    productId: sale.product_id == null ? "" : String(sale.product_id),
    orderId: String(sale.order_id),
    quantity: Number(sale.quantity),
    unitPrice: Number(sale.unit_price),
    total: Number(sale.line_total),
    date: new Date(sale.created_at).toISOString().slice(0, 10),
  }
}

function toUiPurchase(purchase) {
  return {
    ...purchase,
    id: String(purchase.id),
    productId: purchase.product_id == null ? "" : String(purchase.product_id),
    quantity: Number(purchase.quantity),
    unitCost: Number(purchase.unit_cost),
    date: String(purchase.purchase_date).slice(0, 10),
  }
}

function toUiExpense(expense) {
  return {
    ...expense,
    id: String(expense.id),
    amount: Number(expense.amount),
    date: String(expense.expense_date).slice(0, 10),
  }
}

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
  { id: "tables", label: "مدیریت میزها", icon: FiGrid },
  { id: "orders", label: "سفارش‌های حساب‌نشده", icon: FiShoppingBag },
]

function Dashboard() {
  const { t, i18n } = useTranslation()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [purchases, setPurchases] = useState([])
  const [expenses, setExpenses] = useState([])
  const [sales, setSales] = useState([])
  const [tables, setTables] = useState([])
  const [openOrders, setOpenOrders] = useState([])
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardReload, setDashboardReload] = useState(0)
  const [range, setRange] = useState(7)
  const [activeView, setActiveView] = useState("overview")
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState("")
  const [search, setSearch] = useState("")
  const [productForm, setProductForm] = useState(null)
  const [categoryForm, setCategoryForm] = useState(null)
  const [tableForm, setTableForm] = useState(null)
  const [purchaseForm, setPurchaseForm] = useState({ productId: "", quantity: 1, unitCost: "", supplier: "" })
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "قبوض", amount: "", date: new Date().toISOString().slice(0, 10) })
  const money = (amount) => `$${Number(amount || 0).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const dateLabel = (value) => new Intl.DateTimeFormat(i18n.language === "fa" ? "fa-IR" : "en-US", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`))

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setDashboardLoading(true)
      setNotice("")
      try {
        const payload = await request("dashboard", { method: "GET" })
        const data = payload.data
        if (!active) return
        setCategories((data.categories || []).map(toUiCategory))
        setProducts((data.products || []).map(toUiProduct))
        setSales((data.sales || []).map(toUiSale))
        setPurchases((data.purchases || []).map(toUiPurchase))
        setExpenses((data.expenses || []).map(toUiExpense))
        setTables((data.tables || []).map((table) => ({ ...table, id: String(table.id) })))
        setOpenOrders(data.openOrders || [])
      } catch (error) {
        if (active) setNotice(i18n.t(error.message || "داده‌های داشبورد از پایگاه‌داده دریافت نشد."))
      } finally {
        if (active) setDashboardLoading(false)
      }
    }

    loadDashboard()
    return () => { active = false }
  }, [dashboardReload, i18n])

  const rangeStart = useMemo(() => {
    const date = new Date()
    date.setDate(date.getDate() - range + 1)
    return date.toISOString().slice(0, 10)
  }, [range])
  const filteredSales = useMemo(() => sales.filter((sale) => sale.date >= rangeStart), [rangeStart, sales])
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
    `${product.name} ${t(String(product.name || "").trim())} ${product.sku}`.toLowerCase().includes(search.trim().toLowerCase())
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

  function openProductForm(product = null) {
    setProductForm(product
      ? { ...product }
      : { id: "", name: "", sku: "", categoryId: categories[0]?.id || "", price: "", cost: "", stock: 0, minStock: 5, description: "" })
    setModal({ type: "product" })
  }

  async function saveProduct(event) {
    event.preventDefault()
    const body = {
      category_id: Number(productForm.categoryId),
      name: productForm.name,
      description: productForm.description,
      sku: productForm.sku || null,
      price: Number(productForm.price),
      cost: Number(productForm.cost),
      stock: Number(productForm.stock),
      min_stock: Number(productForm.minStock),
      is_available: true,
    }

    try {
      await request(
        productForm.id ? `dashboard/products/${productForm.id}` : "dashboard/products",
        { method: productForm.id ? "PUT" : "POST", body }
      )
      setNotice(t(productForm.id ? "تغییرات محصول ذخیره شد." : "محصول جدید اضافه شد."))
      setModal(null)
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "ذخیره محصول انجام نشد."))
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(t("محصول «{{name}}» حذف شود؟", { name: t(product.name) }))) return
    try {
      await request(`dashboard/products/${product.id}`, { method: "DELETE" })
      setNotice(t("محصول حذف شد."))
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "حذف محصول انجام نشد."))
    }
  }

  function openCategoryForm(category = null) {
    setCategoryForm(category ? { ...category } : { id: "", name: "", description: "" })
    setModal({ type: "category" })
  }

  async function saveCategory(event) {
    event.preventDefault()
    const body = {
      name: categoryForm.name,
      description: categoryForm.description,
      is_active: true,
    }

    try {
      await request(
        categoryForm.id ? `dashboard/categories/${categoryForm.id}` : "dashboard/categories",
        { method: categoryForm.id ? "PUT" : "POST", body }
      )
      setNotice(t(categoryForm.id ? "دسته‌بندی ویرایش شد." : "دسته‌بندی اضافه شد."))
      setModal(null)
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "ذخیره دسته‌بندی انجام نشد."))
    }
  }

  async function removeCategory(category) {
    if (products.some((product) => product.categoryId === category.id)) {
      setNotice(t("برای حذف این دسته‌بندی، ابتدا محصولات وابسته را به دستهٔ دیگری منتقل کنید."))
      return
    }
    if (!window.confirm(t("دسته‌بندی «{{name}}» حذف شود؟", { name: t(category.name) }))) return
    try {
      await request(`dashboard/categories/${category.id}`, { method: "DELETE" })
      setNotice(t("دسته‌بندی حذف شد."))
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "حذف دسته‌بندی انجام نشد."))
    }
  }

  function openPurchaseForm() {
    const product = products.find((item) => item.id === purchaseForm.productId) || products[0]
    setPurchaseForm({ productId: product?.id || "", quantity: 1, unitCost: product?.cost || "", supplier: "" })
    setModal({ type: "purchase" })
  }

  async function savePurchase(event) {
    event.preventDefault()
    try {
      await request("dashboard/purchases", {
        method: "POST",
        body: {
          product_id: Number(purchaseForm.productId),
          quantity: Number(purchaseForm.quantity),
          unit_cost: Number(purchaseForm.unitCost),
          supplier: purchaseForm.supplier,
          purchase_date: new Date().toISOString().slice(0, 10),
        },
      })
      setNotice(t("خرید ثبت شد و موجودی محصول به‌روزرسانی شد."))
      setModal(null)
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "ثبت خرید انجام نشد."))
    }
  }

  function openExpenseForm() {
    setExpenseForm({ title: "", category: "قبوض", amount: "", date: new Date().toISOString().slice(0, 10) })
    setModal({ type: "expense" })
  }

  async function saveExpense(event) {
    event.preventDefault()
    try {
      await request("dashboard/expenses", {
        method: "POST",
        body: {
          title: expenseForm.title,
          category: expenseForm.category,
          amount: Number(expenseForm.amount),
          expense_date: expenseForm.date,
        },
      })
      setNotice(t("هزینه ثبت شد و در سود خالص لحاظ شد."))
      setModal(null)
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "ثبت هزینه انجام نشد."))
    }
  }

  function openTableForm(table = null) {
    setTableForm(table
      ? { ...table }
      : { id: "", name: "", capacity: 2, status: "available" })
    setModal({ type: "table" })
  }

  async function saveTable(event) {
    event.preventDefault()
    try {
      await request(
        tableForm.id ? `dashboard/tables/${tableForm.id}` : "dashboard/tables",
        {
          method: tableForm.id ? "PUT" : "POST",
          body: {
            name: tableForm.name,
            capacity: Number(tableForm.capacity),
            status: tableForm.status,
          },
        }
      )
      setNotice(t(tableForm.id ? "اطلاعات میز به‌روزرسانی شد." : "میز جدید اضافه شد."))
      setModal(null)
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "ذخیره میز انجام نشد."))
    }
  }

  async function removeTable(table) {
    if (!window.confirm(t("میز «{{name}}» حذف شود؟", { name: t(table.name) }))) return
    try {
      await request(`dashboard/tables/${table.id}`, { method: "DELETE" })
      setNotice(t("میز حذف شد."))
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "حذف میز انجام نشد."))
    }
  }

  function changeView(view) {
    setActiveView(view)
    setSearch("")
  }

  const selectedNavigation = navigation.find((item) => item.id === activeView)

  return (
    <div className="accounting-app" dir={i18n.dir()}>
      <aside className="accounting-sidebar">
        <Link className="accounting-brand" to="/" aria-label={t("بازگشت به صندوق کافه")}>
          <span className="accounting-brand__mark"><FiCoffee /></span>
          <span>clover<span>&</span>co.<small>{t("مدیریت کافه")}</small></span>
        </Link>
        <p className="accounting-sidebar__caption">{t("مدیریت کسب‌وکار")}</p>
        <nav className="accounting-nav" aria-label={t("بخش‌های حسابداری")}>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={activeView === id ? "is-active" : ""} onClick={() => changeView(id)}>
              <Icon aria-hidden="true" /><span>{t(label)}</span>
              {id === "products" && lowStock.length > 0 && <small>{lowStock.length}</small>}
            </button>
          ))}
        </nav>
        <div className="accounting-sidebar__footer">
          <span className="accounting-open-indicator" />
          <span>{t("صندوق فعال است")}</span>
          <Link to="/" aria-label={t("بازگشت به صندوق")}><FiArrowLeft /></Link>
        </div>
      </aside>

      <main className="accounting-main">
        <header className="accounting-topbar">
          <div className="accounting-topbar__crumb"><span>clover&co.</span><b>/</b>{t(selectedNavigation?.label || "داشبورد حسابداری")}</div>
          <div className="accounting-topbar__actions">
            <span className="accounting-demo-badge">{t("داده‌های پایگاه‌داده")}</span>
            <LanguageSwitcher />
            <Link className="accounting-back-link" to="/"><FiCoffee /> {t("بازگشت به صندوق")}</Link>
            <span className="accounting-avatar">A</span>
          </div>
        </header>

        <div className="accounting-content">
          <div className="accounting-heading">
            <div>
              <p className="accounting-eyebrow">{t("مدیریت مالی و انبار")}</p>
              <h1>{t(selectedNavigation?.label || "داشبورد حسابداری")}</h1>
              <p className="accounting-heading__sub">{t("نمایی روشن از فروش، سود و وضعیت موجودی کافه")}</p>
            </div>
            <div className="accounting-heading__actions">
              <label className="accounting-range">
                <span>{t("بازه گزارش")}</span>
                <select value={range} onChange={(event) => setRange(Number(event.target.value))} aria-label={t("بازه گزارش")}>
                  {ranges.map((item) => <option value={item.days} key={item.days}>{t(item.label)}</option>)}
                </select>
              </label>
              {activeView === "products" && <button className="accounting-button accounting-button--primary" onClick={() => openProductForm()}><FiPlus /> {t("افزودن محصول")}</button>}
              {activeView === "categories" && <button className="accounting-button accounting-button--primary" onClick={() => openCategoryForm()}><FiPlus /> {t("افزودن دسته")}</button>}
              {activeView === "tables" && <button className="accounting-button accounting-button--primary" onClick={() => openTableForm()}><FiPlus /> {t("افزودن میز")}</button>}
              {activeView === "purchases" && <button className="accounting-button accounting-button--primary" onClick={openPurchaseForm}><FiPlus /> {t("ثبت خرید")}</button>}
              {activeView === "overview" && <button className="accounting-button accounting-button--primary" onClick={openPurchaseForm}><FiPlus /> {t("ثبت خرید جدید")}</button>}
              {(activeView === "expenses" || activeView === "overview") && <button className="accounting-button accounting-button--light" onClick={openExpenseForm}><FiPlus /> {t("ثبت هزینه")}</button>}
            </div>
          </div>

          {dashboardLoading && <div className="accounting-demo-note"><FiAlertCircle /> {t("در حال دریافت داده‌های واقعی از پایگاه‌داده...")}</div>}
          {notice && <div className="accounting-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label={t("بستن پیام")}><FiX /></button></div>}

          {activeView === "overview" && (
            <>
              <section className="accounting-metrics" aria-label={t("خلاصه عملکرد")}>
                <MetricCard title={t("فروش خالص")} value={money(totalSales)} detail={t(filteredSales.length === 1 ? "{{count}} sale in this period" : "{{count}} sales in this period", { count: filteredSales.length })} icon={FiTrendingUp} tone="orange" />
                <MetricCard title={t("سود خالص تخمینی")} value={money(netProfit)} detail={t("{{percent}}٪ پس از هزینه‌ها", { percent: totalSales ? Math.round((netProfit / totalSales) * 100) : 0 })} icon={FiBarChart2} tone={netProfit < 0 ? "orange" : "green"} />
                <MetricCard title={t("خرید و هزینه کالا")} value={money(totalPurchases)} detail={t(filteredPurchases.length === 1 ? "{{count}} purchase recorded" : "{{count}} purchases recorded", { count: filteredPurchases.length })} icon={FiArrowDownLeft} tone="brown" />
                <MetricCard title={t("ارزش موجودی")} value={money(products.reduce((sum, product) => sum + product.stock * product.cost, 0))} detail={t(products.reduce((sum, product) => sum + product.stock, 0) === 1 ? "{{count}} unit in stock" : "{{count}} units in stock", { count: products.reduce((sum, product) => sum + product.stock, 0) })} icon={FiBox} tone="gold" />
              </section>

              <section className="accounting-overview-grid">
                <article className="accounting-card accounting-chart-card">
                  <div className="accounting-card__header">
                    <div><h2>{t("روند فروش")}</h2><p>{t("مبلغ فروش روزانه در بازه انتخابی")}</p></div>
                    <span className="accounting-chart-total">{money(totalSales)}</span>
                  </div>
                  <div className="accounting-chart">
                    <div className="accounting-chart__axis"><span>{money(Math.max(...chartPoints.map((point) => point.amount), 0))}</span><span>{new Intl.NumberFormat(i18n.language === "fa" ? "fa-IR" : "en-US").format(0)}</span></div>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={t("نمودار روند فروش")}>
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
                  <div className="accounting-card__header"><div><h2>{t("عملکرد محصولات")}</h2><p>{t("بر اساس تعداد فروش")}</p></div><FiTrendingUp className="accounting-card__header-icon" /></div>
                  <div className="accounting-ranking">
                    {soldProducts.slice(0, 4).map((product, index) => (
                      <div className="accounting-ranking__item" key={product.id}>
                        <span className={`accounting-ranking__number accounting-ranking__number--${index + 1}`}>{index + 1}</span>
                        <span className="accounting-ranking__name">{t(String(product.name || "").trim())}<small>{t(categoryName(categories, product.categoryId))}</small></span>
                        <strong>{t(product.sold === 1 ? "{{count}} unit" : "{{count}} units", { count: product.sold })}</strong>
                      </div>
                    ))}
                  </div>
                  <button className="accounting-text-button" onClick={() => changeView("sales")}>{t("مشاهده گزارش فروش")} <FiArrowLeft /></button>
                </article>
              </section>

              <section className="accounting-lower-grid">
                <article className="accounting-card">
                  <div className="accounting-card__header"><div><h2>{t("نیازمند شارژ فوری")}</h2><p>{t("محصولاتی که موجودی‌شان به حداقل رسیده")}</p></div><span className="accounting-alert-count">{lowStock.length}</span></div>
                  {lowStock.length ? (
                    <div className="accounting-stock-list">
                      {lowStock.slice(0, 4).map((product) => (
                        <div className="accounting-stock-list__item" key={product.id}>
                          <span className="accounting-stock-list__icon"><FiBox /></span>
                          <span>{t(String(product.name || "").trim())}<small>{t("حداقل موجودی: {{count}}", { count: product.minStock })}</small></span>
                          <strong className="accounting-stock-list__qty">{t(product.stock === 1 ? "{{count}} unit" : "{{count}} units", { count: product.stock })}</strong>
                          <button type="button" aria-label={t("ویرایش {{name}}", { name: t(product.name) })} onClick={() => openProductForm(product)}><FiEdit2 /></button>
                        </div>
                      ))}
                    </div>
                  ) : <p className="accounting-empty">{t("همه محصولات موجودی کافی دارند.")}</p>}
                  <button className="accounting-text-button" onClick={() => changeView("products")}>{t("مدیریت موجودی")} <FiArrowLeft /></button>
                </article>
                <article className="accounting-card accounting-profit-card">
                  <div className="accounting-card__header"><div><h2>{t("خلاصه سود و زیان")}</h2><p>{t("گزارش بازه انتخابی")}</p></div><FiBarChart2 className="accounting-card__header-icon" /></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--sales" />{t("درآمد فروش")}</span><strong>{money(totalSales)}</strong></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--cost" />{t("بهای تمام‌شده کالای فروش‌رفته")}</span><strong>− {money(costOfGoods)}</strong></div>
                  <div className="accounting-profit-row"><span><i className="accounting-dot accounting-dot--expense" />{t("هزینه‌های عملیاتی")}</span><strong>− {money(totalExpenses)}</strong></div>
                  <div className="accounting-profit-row accounting-profit-row--subtotal"><span>{t("سود ناخالص")}</span><strong>{money(grossProfit)}</strong></div>
                  <div className="accounting-profit-row accounting-profit-row--total"><span>{t(netProfit < 0 ? "زیان خالص" : "سود خالص تخمینی")}</span><strong className={netProfit < 0 ? "is-loss" : ""}>{money(netProfit)}</strong></div>
                  <p className="accounting-profit-footnote">{t("هزینه خرید موجودی در جریان نقدی ثبت می‌شود؛ سود با بهای تمام‌شدهٔ کالای فروش‌رفته محاسبه شده است.")}</p>
                </article>
              </section>
            </>
          )}

          {activeView === "products" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header accounting-table-heading">
                <div><h2>{t("فهرست محصولات")}</h2><p>{t("قیمت، بهای خرید و موجودی هر محصول")}</p></div>
                <input className="accounting-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("جست‌وجوی نام یا کد کالا")} aria-label={t("جست‌وجوی محصول")} />
              </div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>{t("محصول")}</th><th>{t("دسته‌بندی")}</th><th>{t("قیمت فروش")}</th><th>{t("بهای خرید")}</th><th>{t("موجودی")}</th><th>{t("فروش این بازه")}</th><th>{t("عملیات")}</th></tr></thead>
                <tbody>{filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td><strong>{t(String(product.name || "").trim())}</strong><small>{product.sku || t("بدون کد")}</small></td>
                    <td>{t(categoryName(categories, product.categoryId))}</td>
                    <td>{money(product.price)}</td><td>{money(product.cost)}</td>
                    <td><span className={product.stock <= product.minStock ? "accounting-stock-pill is-low" : "accounting-stock-pill"}>{t(product.stock === 1 ? "{{count}} unit" : "{{count}} units", { count: product.stock })}{product.stock <= product.minStock && ` · ${t("شارژ")}`}</span></td>
                    <td>{t(product.sold === 1 ? "{{count}} unit" : "{{count}} units", { count: product.sold })}</td>
                    <td><span className="accounting-row-actions"><button title={t("ویرایش و جزئیات")} onClick={() => openProductForm(product)}><FiEdit2 /></button><button title={t("حذف محصول")} onClick={() => removeProduct(product)}><FiTrash2 /></button></span></td>
                  </tr>
                ))}</tbody>
              </table></div>
              {!filteredProducts.length && <p className="accounting-empty">{t("محصولی با این مشخصات پیدا نشد.")}</p>}
            </section>
          )}

          {activeView === "categories" && (
            <section className="accounting-category-grid">
              {categories.map((category) => {
                const count = products.filter((product) => product.categoryId === category.id).length
                return <article className="accounting-card accounting-category-card" key={category.id}>
                  <span className="accounting-category-card__icon"><FiTag /></span>
                  <div><h2>{t(String(category.name || "").trim())}</h2><p>{t(String(category.description || "بدون توضیحات").trim())}</p><small>{t(count === 1 ? "{{count}} product" : "{{count}} products", { count })}</small></div>
                  <span className="accounting-row-actions"><button aria-label={t("ویرایش {{name}}", { name: t(category.name) })} onClick={() => openCategoryForm(category)}><FiEdit2 /></button><button aria-label={t("حذف {{name}}", { name: t(category.name) })} onClick={() => removeCategory(category)}><FiTrash2 /></button></span>
                </article>
              })}
              {!categories.length && <article className="accounting-card accounting-empty">{t("هنوز دسته‌بندی ثبت نشده است.")}</article>}
            </section>
          )}

          {activeView === "sales" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>{t("محصولات فروخته‌شده")}</h2><p>{t("مقایسه پرفروش‌ترین و کم‌فروش‌ترین محصولات در {{range}}", { range: t(ranges.find((item) => item.days === range)?.label) })}</p></div></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>{t("رتبه")}</th><th>{t("محصول")}</th><th>{t("تعداد فروش")}</th><th>{t("درآمد")}</th><th>{t("سود ناخالص")}</th><th>{t("سهم از فروش")}</th></tr></thead>
                <tbody>{soldProducts.map((product, index) => {
                  const revenue = product.sold * product.price
                  return <tr key={product.id}><td><span className={`accounting-ranking__number accounting-ranking__number--${index + 1}`}>{index + 1}</span></td><td><strong>{t(String(product.name || "").trim())}</strong><small>{t(categoryName(categories, product.categoryId))}</small></td><td>{t("{{count}} عدد", { count: product.sold })}</td><td>{money(revenue)}</td><td>{money(product.sold * (product.price - product.cost))}</td><td>{t("{{count}}٪", { count: totalSales ? Math.round(revenue / totalSales * 100) : 0 })}</td></tr>
                })}</tbody>
              </table></div>
            </section>
          )}

          {activeView === "purchases" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>{t("سوابق خرید و تأمین کالا")}</h2><p>{t("ثبت خرید، افزایش خودکار موجودی و به‌روزرسانی بهای خرید")}</p></div><strong className="accounting-chart-total">{money(totalPurchases)}</strong></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>{t("تاریخ")}</th><th>{t("محصول")}</th><th>{t("تأمین‌کننده")}</th><th>{t("تعداد")}</th><th>{t("قیمت واحد")}</th><th>{t("جمع خرید")}</th></tr></thead>
                <tbody>{filteredPurchases.map((purchase) => <tr key={purchase.id}><td>{dateLabel(purchase.date)}</td><td><strong>{t(products.find((item) => item.id === purchase.productId)?.name || "محصول حذف‌شده")}</strong></td><td>{purchase.supplier}</td><td>{purchase.quantity}</td><td>{money(purchase.unitCost)}</td><td>{money(purchase.quantity * purchase.unitCost)}</td></tr>)}</tbody>
              </table></div>
              {!filteredPurchases.length && <p className="accounting-empty">{t("در این بازه خریدی ثبت نشده است.")}</p>}
            </section>
          )}
          {activeView === "tables" && (
            <section className="accounting-category-grid">
              {tables.map((table) => (
                <article className="accounting-card accounting-category-card" key={table.id}>
                  <span className="accounting-category-card__icon"><FiGrid /></span>
                  <div>
                    <h2>{table.name}</h2>
                    <p>{t(table.capacity === 1 ? "Capacity: {{count}} person" : "Capacity: {{count}} people", { count: table.capacity })}</p>
                    <small className={`accounting-table-status is-${table.status}`}>{
                      t(table.status === 'available' ? 'آزاد' :
                      table.status === 'occupied' ? 'اشغال‌شده' :
                      table.status === 'reserved' ? 'رزرو شده' : 'غیرفعال')
                    }</small>
                  </div>
                  <span className="accounting-row-actions">
                    <button aria-label={t("ویرایش {{name}}", { name: t(table.name) })} onClick={() => openTableForm(table)}><FiEdit2 /></button>
                    <button aria-label={t("حذف {{name}}", { name: t(table.name) })} onClick={() => removeTable(table)}><FiTrash2 /></button>
                  </span>
                </article>
              ))}
              {!tables.length && <article className="accounting-card accounting-empty">{t("هنوز میزی ثبت نشده است.")}</article>}
            </section>
          )}

          {activeView === "orders" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header">
                <div><h2>{t("سفارش‌های حساب‌نشده امروز")}</h2><p>{t("نمایش بر اساس میز و شناسهٔ سفارش")}</p></div>
                <strong className="accounting-chart-total">{t(openOrders.length === 1 ? "{{count}} order" : "{{count}} orders", { count: openOrders.length })}</strong>
              </div>
              <div className="accounting-open-orders">
                {openOrders.map((order) => (
                  <article className="accounting-open-order" key={order.id}>
                    <header>
                      <div>
                        <small>{t("شماره میز")}</small>
                        <strong>{order.table_name ? t(order.table_name) : t("بدون میز")}</strong>
                      </div>
                      <div>
                        <small>{t("شناسهٔ سفارش")}</small>
                        <strong>#{order.id}</strong>
                      </div>
                    </header>
                    <div className="accounting-open-order__items">
                      {(order.items || []).map((item) => (
                        <div key={item.id || `${order.id}-${item.product_id}`}>
                          <span>{t(item.product_name)}</span>
                          <b>{item.quantity} × {money(item.unit_price)}</b>
                        </div>
                      ))}
                    </div>
                    <footer>
                      <span>{t("جمع امروز")}</span>
                      <strong>{money(order.total)}</strong>
                    </footer>
                  </article>
                ))}
                {!openOrders.length && <p className="accounting-empty">{t("سفارش حساب‌نشده‌ای برای امروز وجود ندارد.")}</p>}
              </div>
            </section>
          )}

          {activeView === "expenses" && (
            <section className="accounting-card accounting-table-card">
              <div className="accounting-card__header"><div><h2>{t("هزینه‌های عملیاتی")}</h2><p>{t("ثبت هزینه‌های جاری و اثر آن‌ها بر سود خالص")}</p></div><strong className="accounting-chart-total">{money(totalExpenses)}</strong></div>
              <div className="accounting-table-wrap"><table className="accounting-table">
                <thead><tr><th>{t("تاریخ")}</th><th>{t("عنوان هزینه")}</th><th>{t("دسته هزینه")}</th><th>{t("مبلغ")}</th></tr></thead>
                <tbody>{filteredExpenses.map((expense) => <tr key={expense.id}><td>{dateLabel(expense.date)}</td><td><strong>{expense.title}</strong></td><td>{t(expense.category)}</td><td>{money(expense.amount)}</td></tr>)}</tbody>
              </table></div>
              {!filteredExpenses.length && <p className="accounting-empty">{t("در این بازه هزینه‌ای ثبت نشده است.")}</p>}
            </section>
          )}
          <footer className="accounting-footer"><span>{t("گزارش‌ها براساس {{range}} نمایش داده می‌شوند.", { range: t(ranges.find((item) => item.days === range)?.label) })}</span><span>{t("داده‌های پایگاه‌داده")} · clover&co.</span></footer>
        </div>
      </main>

      {modal?.type === "product" && <Modal title={t(productForm.id ? "ویرایش و جزئیات محصول" : "افزودن محصول")} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveProduct}>
          <label>{t("نام محصول")}<input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
          <div className="accounting-form__row">
            <label>{t("کد کالا / SKU")}<input value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} /></label>
            <label>{t("دسته‌بندی")}<select required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}><option value="">{t("انتخاب دسته")}</option>{categories.map((category) => <option key={category.id} value={category.id}>{t(category.name)}</option>)}</select></label>
          </div>
          <div className="accounting-form__row accounting-form__row--three">
            <label>{t("قیمت فروش ($)")}<input required type="number" min="0" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
            <label>{t("بهای خرید ($)")}<input required type="number" min="0" step="0.01" value={productForm.cost} onChange={(event) => setProductForm({ ...productForm, cost: event.target.value })} /></label>
            <label>{t("موجودی فعلی")}<input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} /></label>
          </div>
          <label>{t("حداقل موجودی برای هشدار")}<input required type="number" min="0" step="1" value={productForm.minStock} onChange={(event) => setProductForm({ ...productForm, minStock: event.target.value })} /></label>
          <label>{t("توضیحات")}<textarea rows="2" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
          {!categories.length && <p className="accounting-form__error">{t("برای ثبت محصول ابتدا یک دسته‌بندی بسازید.")}</p>}
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>{t("انصراف")}</button><button disabled={!categories.length} className="accounting-button accounting-button--primary" type="submit">{t("ذخیره محصول")}</button></div>
        </form>
      </Modal>}

      {modal?.type === "table" && <Modal title={t(tableForm.id ? "ویرایش میز" : "افزودن میز")} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveTable}>
          <label>{t("نام یا شماره میز")}<input required value={tableForm.name} onChange={(event) => setTableForm({ ...tableForm, name: event.target.value })} /></label>
          <div className="accounting-form__row">
            <label>{t("ظرفیت")}<input required type="number" min="1" step="1" value={tableForm.capacity} onChange={(event) => setTableForm({ ...tableForm, capacity: event.target.value })} /></label>
            <label>{t("وضعیت")}<select value={tableForm.status} onChange={(event) => setTableForm({ ...tableForm, status: event.target.value })}><option value="available">{t("آزاد")}</option><option value="occupied">{t("اشغال‌شده")}</option><option value="reserved">{t("رزرو شده")}</option><option value="inactive">{t("غیرفعال")}</option></select></label>
          </div>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>{t("انصراف")}</button><button className="accounting-button accounting-button--primary" type="submit">{t("ذخیره میز")}</button></div>
        </form>
      </Modal>}

      {modal?.type === "category" && <Modal title={t(categoryForm.id ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی")} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveCategory}>
          <label>{t("نام دسته‌بندی")}<input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
          <label>{t("توضیحات")}<textarea rows="3" value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>{t("انصراف")}</button><button className="accounting-button accounting-button--primary" type="submit">{t("ذخیره دسته‌بندی")}</button></div>
        </form>
      </Modal>}

      {modal?.type === "purchase" && <Modal title={t("ثبت خرید جدید")} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={savePurchase}>
          <label>{t("محصول")}<select required value={purchaseForm.productId} onChange={(event) => {
            const product = products.find((item) => item.id === event.target.value)
            setPurchaseForm({ ...purchaseForm, productId: event.target.value, unitCost: product?.cost || "" })
          }}>{products.map((product) => <option key={product.id} value={product.id}>{t(product.name)}</option>)}</select></label>
          <div className="accounting-form__row">
            <label>{t("تعداد")}<input required type="number" min="1" step="1" value={purchaseForm.quantity} onChange={(event) => setPurchaseForm({ ...purchaseForm, quantity: event.target.value })} /></label>
            <label>{t("قیمت خرید واحد ($)")}<input required type="number" min="0" step="0.01" value={purchaseForm.unitCost} onChange={(event) => setPurchaseForm({ ...purchaseForm, unitCost: event.target.value })} /></label>
          </div>
          <label>{t("نام تأمین‌کننده")}<input value={purchaseForm.supplier} onChange={(event) => setPurchaseForm({ ...purchaseForm, supplier: event.target.value })} placeholder={t("مثلاً Roastery Co.")} /></label>
          <p className="accounting-purchase-total">{t("مبلغ کل خرید")} <strong>{money(Number(purchaseForm.quantity) * Number(purchaseForm.unitCost))}</strong></p>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>{t("انصراف")}</button><button disabled={!products.length} className="accounting-button accounting-button--primary" type="submit">{t("ثبت خرید و افزایش موجودی")}</button></div>
        </form>
      </Modal>}

      {modal?.type === "expense" && <Modal title={t("ثبت هزینه عملیاتی")} onClose={() => setModal(null)}>
        <form className="accounting-form" onSubmit={saveExpense}>
          <label>{t("عنوان هزینه")}<input required value={expenseForm.title} onChange={(event) => setExpenseForm({ ...expenseForm, title: event.target.value })} placeholder={t("مثلاً قبض برق")} /></label>
          <div className="accounting-form__row">
            <label>{t("دسته هزینه")}<select value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}><option value="قبوض">{t("قبوض")}</option><option value="ملزومات">{t("ملزومات")}</option><option value="اجاره">{t("اجاره")}</option><option value="حقوق و دستمزد">{t("حقوق و دستمزد")}</option><option value="تعمیرات">{t("تعمیرات")}</option><option value="سایر هزینه‌ها">{t("سایر هزینه‌ها")}</option></select></label>
            <label>{t("مبلغ ($)")}<input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} /></label>
          </div>
          <label>{t("تاریخ ثبت")}<input required type="date" value={expenseForm.date} onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })} /></label>
          <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={() => setModal(null)}>{t("انصراف")}</button><button className="accounting-button accounting-button--primary" type="submit">{t("ثبت هزینه")}</button></div>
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
  const { t } = useTranslation()

  return <div className="accounting-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="accounting-modal" role="dialog" aria-modal="true" aria-labelledby="accounting-modal-title">
      <header><h2 id="accounting-modal-title">{title}</h2><button type="button" onClick={onClose} aria-label={t("بستن")}><FiX /></button></header>
      {children}
    </section>
  </div>
}

export default Dashboard
