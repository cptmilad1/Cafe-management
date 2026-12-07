import request from "../../shared/api/createRequest"
import normalizedItems from "./normlizedItem"

async function saveOpenOrder(selectedTableId, order, activeOrderId, setOrder, 
  setActiveOrderId, setSelectedTableId, setOrderNumber, setToast, setOpenOrdersVisible, setPosReload, t) {
    if (order.length === 0) return
    try {
      const body = {
        table_id: selectedTableId || null,
        items: normalizedItems(order),
      }
      if (activeOrderId) {
        await request(`pos/orders/${activeOrderId}`, { method: "PATCH", body })
      } else {
        await request("pos/orders", { method: "POST", body })
      }
      setOrder([])
      setActiveOrderId(null)
      setSelectedTableId("")
      setOrderNumber((number) => number + 1)
      setToast({ title: t("Order saved"), message: t("The unpaid order was saved to the database.") })
      setOpenOrdersVisible(false)
      setPosReload((current) => current + 1)
    } catch (error) {
      setToast({ title: t("Could not save order"), message: t(error.message) })
    }
  }
  export default saveOpenOrder