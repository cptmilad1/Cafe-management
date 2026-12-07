import { FiMinus, FiPlus, FiPrinter, FiTrash2 } from "react-icons/fi"
import { useTranslation } from "react-i18next"
import Button from "../../shared/components/masterComponents/Button"
import Card from "../../shared/components/masterComponents/Card"
import { drinkSizes, getItemPrice } from "../data/menu"

const TAX_RATE = 0.085

function OrderPanel({
  order,
  products,
  orderNumber,
  paymentMethod,
  onPaymentMethodChange,
  onQuantityChange,
  onClear,
  onCheckout,
  onSave,
  tables = [],
  selectedTableId,
  onTableChange,
}) {
  const { t, i18n } = useTranslation()
  const lines = order.map((line) => {
    const item = products.find((product) => product.id === line.productId)
    const size = drinkSizes.find((option) => option.id === line.size)
    const unitPrice = getItemPrice(item, line.size, line.milk)
    return {
      ...line,
      item,
      sizeLabel: item.isDrink ? size?.label : null,
      unitPrice,
      total: unitPrice * line.quantity,
    }
  }).filter((line) => line.item)

  const subtotal = lines.reduce((sum, line) => sum + line.total, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax
  const money = (amount) => `$${amount.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  return (
    <Card as="aside" className="order-panel" aria-label={t("Current order")}>
      <header className="order-panel__header">
        <div>
          <span className="eyebrow">{t("CURRENT ORDER")}</span>
          <h2>{t("Order #{{id}}", { id: orderNumber })}</h2>
        </div>
        <Button
          variant="text"
          size="small"
          onClick={onClear}
          disabled={order.length === 0}
          aria-label={t("Clear all order items")}
        >
          <FiTrash2 /> {t("Clear")}
        </Button>
      </header>

      <div className="order-panel__meta">
        <label className="order-table-select">
          <span><span className="order-panel__live-dot" /> {t("Table")}</span>
          <select value={selectedTableId || ""} onChange={(event) => onTableChange?.(event.target.value)}>
            <option value="">{t("No table")}</option>
            {tables.map((table) => (
              <option key={table.id} value={table.id}>{table.name}</option>
            ))}
          </select>
        </label>
        <span>{t(lines.reduce((sum, line) => sum + line.quantity, 0) === 1 ? "{{count}} item" : "{{count}} items", { count: lines.reduce((sum, line) => sum + line.quantity, 0) })}</span>
      </div>

      <div className="order-lines">
        {lines.length === 0 ? (
          <div className="order-empty">
            <span className="order-empty__icon">☕</span>
            <strong>{t("Your order is empty")}</strong>
            <p>{t("Add something delicious from the menu.")}</p>
          </div>
        ) : (
          lines.map((line) => (
            <div className="order-line" key={`${line.productId}-${line.size}-${line.milk}`}>
              <div className={`order-line__thumb product-art--${line.item.art}`} aria-hidden="true">
                {line.item.isDrink ? <span className="mini-cup" /> : <span>{line.item.art === "croissant" ? "🥐" : "🍰"}</span>}
              </div>
              <div className="order-line__details">
                <strong>                {t(String(line.item.name || "").trim())}</strong>
                <span>
                  {line.sizeLabel ? `${t(line.sizeLabel)}${line.milk ? ` · ${t("Oat milk")}` : ""}` : t("Bakery")}
                </span>
                <b>{money(line.unitPrice)}</b>
              </div>
              <div className="quantity-control" aria-label={`${t(line.item.name)} ${t("Quantity")}`}>
                <button
                  type="button"
                  onClick={() => onQuantityChange(line, -1)}
                  aria-label={t("Remove one {{name}}", { name: t(line.item.name) })}
                >
                  <FiMinus />
                </button>
                <span>{line.quantity}</span>
                <button
                  type="button"
                  onClick={() => onQuantityChange(line, 1)}
                  aria-label={t("Add one {{name}}", { name: t(line.item.name) })}
                >
                  <FiPlus />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="order-panel__footer">
        <div className="payment-method">
          <span className="eyebrow">{t("PAYMENT")}</span>
          <div className="payment-method__choices">
            {["Card", "Cash"].map((method) => (
              <button
                type="button"
                key={method}
                className={paymentMethod === method ? "is-selected" : ""}
                onClick={() => onPaymentMethodChange(method)}
                aria-pressed={paymentMethod === method}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        <div className="order-totals">
          <div><span>{t("Subtotal")}</span><strong>{money(subtotal)}</strong></div>
          <div><span>{t("Discount")}</span><strong>{money(0)}</strong></div>
          <div><span>{t("Tax")} <small>(8.5%)</small></span><strong>{money(tax)}</strong></div>
          <div className="order-totals__grand"><span>{t("Total")}</span><strong>{money(total)}</strong></div>
        </div>

        <div className="order-panel__actions">
          <Button variant="outline" onClick={onSave} disabled={!lines.length}>
            {t("Save as unpaid")}
          </Button>
          <Button variant="primary" className="checkout-button" onClick={() => onCheckout(total)} disabled={!lines.length}>
            {t("Charge {{amount}}", { amount: money(total) })}
          </Button>
          <Button
            variant="outline"
            className="print-button"
            onClick={() => window.print()}
            disabled={!lines.length}
          >
            <FiPrinter /> {t("Print receipt")}
          </Button>
        </div>
        <p className="order-panel__secure">{t("A receipt will be ready after payment.")}</p>
      </div>
    </Card>
  )
}

export default OrderPanel
