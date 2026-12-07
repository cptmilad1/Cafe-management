import { FiCheck, FiPlus, FiShoppingBag } from "react-icons/fi"
import { useTranslation } from "react-i18next"
import Button from "../../shared/components/masterComponents/Button"
import Card from "../../shared/components/masterComponents/Card"
import { drinkSizes, getItemPrice } from "../data/menu"

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim()
}

function ProductCard({
  item,
  size,
  withPlantMilk,
  onSizeChange,
  onMilkChange,
  onAdd,
}) {
  const { t } = useTranslation()
  const productName = t(normalizeText(item.name))

  return (
    <Card as="article" className="product-card">
      <div className={`product-art product-art--${item.art}`} aria-hidden="true">
        <span className="product-art__glow" />
        {item.isDrink ? (
          <span className="product-art__cup">
            <span className="product-art__foam" />
            <span className="product-art__sleeve" />
          </span>
        ) : (
          <span className="product-art__pastry">
            {item.art === "croissant" ? "🥐" : item.art === "muffin" ? "🫐" : "🍞"}
          </span>
        )}
        <span className="product-art__tag">{t(normalizeText(item.category))}</span>
        <Button
          variant="icon"
          size="small"
          className="product-art__add"
          aria-label={t("Add {{name}} to order", { name: productName })}
          onClick={onAdd}
        >
          <FiPlus />
        </Button>
      </div>

      <div className="product-card__body">
        <div className="product-card__heading">
          <div>
            <h3>{productName}</h3>
            <p>{t(normalizeText(item.description))}</p>
          </div>
          <strong>${item.price.toFixed(2)}</strong>
        </div>

        {item.isDrink ? (
          <div className="product-card__options">
            <div className="size-picker" aria-label={t("{{name}} size", { name: productName })}>
              {drinkSizes.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={size === option.id ? "size-picker__option is-selected" : "size-picker__option"}
                  onClick={() => onSizeChange(option.id)}
                  aria-pressed={size === option.id}
                  title={t(option.label)}
                >
                  {option.shortLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`milk-toggle${withPlantMilk ? " is-selected" : ""}`}
              onClick={onMilkChange}
              aria-pressed={withPlantMilk}
            >
              <span>{withPlantMilk ? <FiCheck /> : <FiPlus />}</span>
              {t("Oat milk")} <small>+$0.60</small>
            </button>
          </div>
        ) : (
          <div className="product-card__options product-card__options--bakery">
            <span className="fresh-label"><span /> {t("Baked fresh today")}</span>
            <Button variant="subtle" size="small" onClick={onAdd}>
              <FiShoppingBag /> {t("Add")}
            </Button>
          </div>
        )}
        {item.isDrink && (
          <Button
            variant="subtle"
            size="small"
            className="product-card__quick-add"
            onClick={onAdd}
          >
            {t("Add to order")} <span>${getItemPrice(item, size, withPlantMilk).toFixed(2)}</span>
          </Button>
        )}
      </div>
    </Card>
  )
}

export default ProductCard
