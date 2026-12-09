function toUiProduct(product) {
  return {
    ...product,
    id: String(product.id),
    categoryId: product.category_id == null ? "" : String(product.category_id),
    price: Number(product.price),
    cost: Number(product.cost),
    stock: Number(product.stock),
    minStock: Number(product.min_stock),
  }
}
export default toUiProduct