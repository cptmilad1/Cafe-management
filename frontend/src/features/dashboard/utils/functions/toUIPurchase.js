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
export default toUiPurchase