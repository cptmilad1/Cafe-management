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
export default toUiSale