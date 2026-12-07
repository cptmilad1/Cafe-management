function toMenuItem(product, categoriesById) {
  const category = categoriesById.get(String(product.category_id)) || "Other"
  const nameAndCategory = `${product.name} ${category}`
  const isDrink = /(coffee|espresso|latte|cold|ice|tea|قهوه|چای|نوشیدنی|دمنوش|ماچا|آیس|لاته)/i.test(nameAndCategory)
  const price = Number(product.price)

  if (!product.id || !product.name || !Number.isFinite(price)) {
    throw new Error("The products response contains an invalid menu item.")
}
  return {
    id: String(product.id),
    name: product.name,
    description: product.description || "",
    category,
    price,
    art: isDrink ? "espresso" : "croissant",
    isDrink,
  }
}

export default toMenuItem