import request from "../../shared/api/createRequest"
import normalizedItems from "./normlizedItem"

async function completeOrder(total, order, activeOrderId, selectedTableId, paymentMethod, setShiftSales, setCompletedOrders, setToast, setOrder, setActiveOrderId, setOrderNumber, setPosReload, setSelectedTableId, t) {
    if (order.length === 0) return
    try {
      let orderId = activeOrderId
      const body = {
        table_id: selectedTableId || null,
        items: normalizedItems(order),
      }
      if (!orderId) {
        const payload = await request("pos/orders", { method: "POST", body })
        orderId = String(payload.data.id)
      } else {
        await request(`pos/orders/${orderId}`, { method: "PATCH", body })
      }

      await request(`pos/orders/${orderId}/pay`, {
        method: "PATCH",
        body: { method: paymentMethod.toLowerCase() },
      })
      setShiftSales((amount) => Number((amount + total).toFixed(2)))
      setCompletedOrders((count) => count + 1)
      setToast({
        title: t("Sale completed"),
        message: t("Order #{{id}} was paid with {{method}}.", {
          id: orderId,
          method: t(paymentMethod),
        }),
      })
      setOrder([])
      setActiveOrderId(null)
      setSelectedTableId("")
      setOrderNumber((number) => number + 1)
      setPosReload((current) => current + 1)
    } catch (error) {
      setToast({ title: t("Could not complete sale"), message: t(error.message) })
    }
  }
export default completeOrder