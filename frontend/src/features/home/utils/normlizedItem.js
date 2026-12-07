function normalizedItems(order) {
    return order.map((line) => {
      return {
        product_id: Number(line.productId),
        quantity: line.quantity,
        size: line.size,
        milk: line.milk,
      }
    })
  }
export default normalizedItems