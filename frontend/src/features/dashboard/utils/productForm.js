function openProductForm(product = null) {
    setProductForm(product
        ? { ...product }
        : { id: "", name: "", sku: "", categoryId: categories[0]?.id || "", price: "", cost: "", stock: 0, minStock: 5, description: "" })
    setModal({ type: "product" })
}

async function removeProduct(product) {
    if (!window.confirm(t("محصول «{{name}}» حذف شود؟", { name: t(product.name) }))) return
    try {
        await request(`dashboard/products/${product.id}`, { method: "DELETE" })
        setNotice(t("محصول حذف شد."))
        setDashboardReload((current) => current + 1)
    } catch (error) {
        setNotice(t(error.message || "حذف محصول انجام نشد."))
    }
}