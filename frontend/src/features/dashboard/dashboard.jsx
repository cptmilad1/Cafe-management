import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import toUiProduct from "./utils/functions/toUIProduct"
import toUiCategory from './utils/functions/toUICategory'
import toUiSale from "./utils/functions/toUISale"
import toUiPurchase from "./utils/functions/toUIPurchase"
import toUiExpense from "./utils/functions/toUIExpense"
import navigation from './utils/navigation'









import {FiArrowLeft, FiCoffee, FiX} from "react-icons/fi"
import request from "../shared/api/createRequest"
import "./dashboard.css"
import Main from "./components/Main"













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

  

  function changeView(view) {
    setActiveView(view)
    setSearch("")
  }

  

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

      <Main 
          products={products}
          purchases={purchases}
          expenses={expenses}
          sales={sales}
          tables={tables}
          openOrders={openOrders}
          dashboardLoading={dashboardLoading}
          notice={notice}
          search={search}
          activeView={activeView}
          setCategoryForm={setCategoryForm}
          setModal={setModal}
          />

      {modal?.type === "product" && <FormModal title={t(productForm.id ? "ویرایش و جزئیات محصول" : "افزودن محصول")} onClose={() => setModal(null)} onSubmit={saveProduct} submitLabel={t("ذخیره محصول")} submitDisabled={!categories.length}>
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
      </FormModal>}

      {modal?.type === "table" && <FormModal title={t(tableForm.id ? "ویرایش میز" : "افزودن میز")} onClose={() => setModal(null)} onSubmit={saveTable} submitLabel={t("ذخیره میز")}>
          <label>{t("نام یا شماره میز")}<input required value={tableForm.name} onChange={(event) => setTableForm({ ...tableForm, name: event.target.value })} /></label>
          <div className="accounting-form__row">
            <label>{t("ظرفیت")}<input required type="number" min="1" step="1" value={tableForm.capacity} onChange={(event) => setTableForm({ ...tableForm, capacity: event.target.value })} /></label>
            <label>{t("وضعیت")}<select value={tableForm.status} onChange={(event) => setTableForm({ ...tableForm, status: event.target.value })}><option value="available">{t("آزاد")}</option><option value="occupied">{t("اشغال‌شده")}</option><option value="reserved">{t("رزرو شده")}</option><option value="inactive">{t("غیرفعال")}</option></select></label>
          </div>
      </FormModal>}

      {modal?.type === "category" && <FormModal title={t(categoryForm.id ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی")} onClose={() => setModal(null)} onSubmit={saveCategory} submitLabel={t("ذخیره دسته‌بندی")}>
        <label>{t("نام دسته‌بندی")}<input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
        <label>{t("توضیحات")}<textarea rows="3" value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
      </FormModal>}

      {modal?.type === "purchase" && <FormModal title={t("ثبت خرید جدید")} onClose={() => setModal(null)} onSubmit={savePurchase} submitLabel={t("ثبت خرید و افزایش موجودی")} submitDisabled={!products.length}>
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
      </FormModal>}

      {modal?.type === "expense" && <FormModal title={t("ثبت هزینه عملیاتی")} onClose={() => setModal(null)} onSubmit={saveExpense} submitLabel={t("ثبت هزینه")}>
          <label>{t("عنوان هزینه")}<input required value={expenseForm.title} onChange={(event) => setExpenseForm({ ...expenseForm, title: event.target.value })} placeholder={t("مثلاً قبض برق")} /></label>
          <div className="accounting-form__row">
            <label>{t("دسته هزینه")}<select value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}><option value="قبوض">{t("قبوض")}</option><option value="ملزومات">{t("ملزومات")}</option><option value="اجاره">{t("اجاره")}</option><option value="حقوق و دستمزد">{t("حقوق و دستمزد")}</option><option value="تعمیرات">{t("تعمیرات")}</option><option value="سایر هزینه‌ها">{t("سایر هزینه‌ها")}</option></select></label>
            <label>{t("مبلغ ($)")}<input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} /></label>
          </div>
          <label>{t("تاریخ ثبت")}<input required type="date" value={expenseForm.date} onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })} /></label>
      </FormModal>}
    </div>
  )
}

function categoryName(categories, categoryId) {
  return categories.find((category) => category.id === categoryId)?.name || "بدون دسته"
}

function MetricCard({ title, value, detail, icon: Icon, tone }) {
  return <article className="accounting-metric-card"><span className={`accounting-metric-card__icon accounting-metric-card__icon--${tone}`}><Icon /></span><div><span>{title}</span><strong>{value}</strong><small>{detail}</small></div></article>
}

function FormModal({ title, onClose, onSubmit, submitLabel, submitDisabled = false, children }) {
  const { t } = useTranslation()

  return <Modal title={title} onClose={onClose}>
    <form className="accounting-form" onSubmit={onSubmit}>
      {children}
      <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={onClose}>{t("انصراف")}</button><button disabled={submitDisabled} className="accounting-button accounting-button--primary" type="submit">{submitLabel}</button></div>
    </form>
  </Modal>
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
