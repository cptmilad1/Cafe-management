function updateProductOption(setProductOptions, productId, key, value) {
    setProductOptions((current) => ({
      ...current,
      [productId]: {
        ...(current[productId] ?? { size: "regular", milk: false }),
        [key]: value,
      },
    }))
  }
  
export default updateProductOption