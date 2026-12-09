import { useState } from "react"
import ranges from "../utils/ranges"
import MainHeader from "./MainHeader"
import AccountingHeading from "./AccountingHeading"
import { FiAlertCircle } from "react-icons/fi"
import {openCategoryForm, removeCategory} from '../utils/categoryForm'

function Main({products, purchases, expenses, sales, activeView, tables, openOrders, dashboardLoading, notice, search, setCategoryForm, setModal}) {
    const [range, setRange] = useState(7)
    const rangeStart = useMemo(() => {
        const date = new Date()
        date.setDate(date.getDate() - range + 1)
        return date.toISOString().slice(0, 10)
    }, [range])

    const filteredSales = useMemo(() => sales.filter((sale) => sale.date >= rangeStart), [rangeStart, sales])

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
    const lowStock = products.filter((product) => product.stock <= product.minStock)
    const filteredProducts = soldProducts.filter((product) =>
        `${product.name} ${t(String(product.name || "").trim())} ${product.sku}`.toLowerCase().includes(search.trim().toLowerCase())
    )
    const chartPath = chartPoints.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ")

    const totalPurchases = filteredPurchases.reduce((sum, purchase) => sum + purchase.quantity * purchase.unitCost, 0)
    const netProfit = grossProfit - totalExpenses
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const grossProfit = totalSales - costOfGoods
    const selectedNavigation = navigation.find((item) => item.id === activeView)
    const dateLabel = (value) => new Intl.DateTimeFormat(i18n.language === "fa" ? "fa-IR" : "en-US", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`))
    return (
        <main className="accounting-main">
            <MainHeader 
                    activeView={activeView}
                    selectedNavigation={selectedNavigation}
                    />
            <div className="accounting-content">
                <AccountingHeading 
                        activeView={activeView}
                        selectedNavigation={selectedNavigation}
                        range={range}
                        setRange={setRange}
                        />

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
                                <span className="accounting-row-actions"><button aria-label={t("ویرایش {{name}}", { name: t(category.name) })} onClick={() => openCategoryForm(category, setCategoryForm, setModal)}><FiEdit2 /></button><button aria-label={t("حذف {{name}}", { name: t(category.name) })} onClick={() => removeCategory(category)}><FiTrash2 /></button></span>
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
    )
}

export default Main