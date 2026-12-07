function getOptions(productOptions, productId) {
    return productOptions[productId] ?? { size: "regular", milk: false }
  }
export default getOptions