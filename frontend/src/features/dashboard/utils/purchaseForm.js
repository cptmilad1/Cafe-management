function openPurchaseForm(products, purchaseForm, setPurchaseForm, setModal) {
    const product = products.find((item) => item.id === purchaseForm.productId) || products[0]
    setPurchaseForm({ productId: product?.id || "", quantity: 1, unitCost: product?.cost || "", supplier: "" })
    setModal({ type: "purchase" })
  }

export default openPurchaseForm