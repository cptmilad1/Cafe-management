import getSavedOptions from "./getSavedOptions"

function selectOpenOrder(openOrder, setActiveOrderId, setSelectedTableId, setOrder, setOrderNumber, setOpenOrdersVisible) {
    setActiveOrderId(String(openOrder.id))
    setSelectedTableId(openOrder.table_id ? String(openOrder.table_id) : "")
    setOrder((openOrder.items || []).map((item) => ({
      productId: String(item.product_id),
      ...getSavedOptions(item.notes),
      quantity: Number(item.quantity),
    })))
    setOrderNumber(Number(openOrder.id))
    setOpenOrdersVisible(false)
  }
export default selectOpenOrder