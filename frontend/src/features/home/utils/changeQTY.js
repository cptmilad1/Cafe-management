function changeQuantity(targetLine, change, setOrder) {
    setOrder((current) => current
      .map((line) => line.productId === targetLine.productId &&
        line.size === targetLine.size && line.milk === targetLine.milk
        ? { ...line, quantity: line.quantity + change }
        : line)
      .filter((line) => line.quantity > 0)
    )
  }
export default changeQuantity