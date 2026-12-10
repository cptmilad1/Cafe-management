function categoryName(categories, categoryId) {
  return categories.find((category) => category.id === categoryId)?.name || "بدون دسته"
}
export default categoryName