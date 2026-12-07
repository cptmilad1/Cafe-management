import { useTranslation } from 'react-i18next'
import Card from '../../shared/components/masterComponents/Card'
import startNewOrder from '../utils/startNewOrder'
import selectOpenOrder from '../utils/selectOpenOrder'
import { FiPlus, FiShoppingBag } from 'react-icons/fi'

function WelcomeSection({setOrder, setOrderNumber, setActiveOrderId, setSelectedTableId, openOrders, openOrdersVisible, setOpenOrdersVisible}) {
    const {t, i18n} = useTranslation()
    const today = new Intl.DateTimeFormat(i18n.language === "fa" ? "fa-IR" : "en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    }).format(new Date())
    
    return (
        <div className="welcome-row">
            <div>
                <p className="welcome-row__date">{today} <span className="welcome-row__dot">·</span> {t("Counter {{number}}", { number: "01" })}</p>
                <h1 id="menu-heading">{t("Good coffee,")} <em>{t("good day.")}</em></h1>
                <p className="welcome-row__subtitle">{t("Make someone's day a little better.")}</p>
            </div>
            <Card className="shift-card shift-card--actions">
                <button type="button" className="shift-card__action" onClick={()=>startNewOrder(setOrder, setActiveOrderId, setSelectedTableId, setOpenOrdersVisible, setOrderNumber)}>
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
                                onClick={() => selectOpenOrder(openOrder, setActiveOrderId, setSelectedTableId, setOrder, setOrderNumber, setOpenOrdersVisible)}>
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
    )
}

export default WelcomeSection