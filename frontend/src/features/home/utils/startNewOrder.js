function startNewOrder(setOrder, setActiveOrderId, setSelectedTableId, setOpenOrdersVisible, setOrderNumber) {
    setOrder([])
    setActiveOrderId(null)
    setSelectedTableId("")
    setOpenOrdersVisible(false)
    setOrderNumber((number) => number + 1)
  }
export default startNewOrder