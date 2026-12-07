function addToOrder(item, getOptions, productOptions, options, setOrder, setToast, orderNumber) {
    const options = getOptions(productOptions, item.id)
    const size = item.isDrink ? options.size : "regular"
    const milk = item.isDrink && options.milk
    setOrder((current) => {
      const existing = current.find((line) =>
        line.productId === item.id && line.size === size && line.milk === milk
      )
      if (existing) {
        return current.map((line) =>
          line === existing ? { ...line, quantity: line.quantity + 1 } : line
        )
      }
      return [...current, { productId: item.id, size, milk, quantity: 1 }]
    })
    setToast({
      title: t("Added to order"),
      message: t("{{name}} is in order #{{id}}.", { name: t(item.name), id: orderNumber }),
    })
  }
export default addToOrder