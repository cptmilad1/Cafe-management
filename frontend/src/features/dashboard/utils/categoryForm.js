import request from "../../shared/api/createRequest"

function openCategoryForm(category = null, setCategoryForm, setModal) {
    setCategoryForm(category ? { ...category } : { id: "", name: "", description: "" })
    setModal({ type: "category" })
  }

async function removeCategory(category, products, setNotice, setDashboardReload, t) {
    if (products.some((product) => product.categoryId === category.id)) {
      setNotice(t("برای حذف این دسته‌بندی، ابتدا محصولات وابسته را به دستهٔ دیگری منتقل کنید."))
      return
    }
    if (!window.confirm(t("دسته‌بندی «{{name}}» حذف شود؟", { name: t(category.name) }))) return
    try {
      await request(`dashboard/categories/${category.id}`, { method: "DELETE" })
      setNotice(t("دسته‌بندی حذف شد."))
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "حذف دسته‌بندی انجام نشد."))
    }
  }

export {openCategoryForm, removeCategory}