function toUiCategory(category) {
  return { ...category, id: String(category.id) }
}
export default toUiCategory