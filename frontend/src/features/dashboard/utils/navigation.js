import { FiArrowDownLeft, FiArrowUpRight, FiBox, FiCreditCard, FiGrid, FiShoppingBag, FiTag } from "react-icons/fi"

const navigation = [
  { id: "overview", label: "نمای کلی", icon: FiGrid },
  { id: "products", label: "محصولات و موجودی", icon: FiBox },
  { id: "categories", label: "دسته‌بندی‌ها", icon: FiTag },
  { id: "sales", label: "فروش‌ها", icon: FiArrowUpRight },
  { id: "purchases", label: "خریدها", icon: FiArrowDownLeft },
  { id: "expenses", label: "هزینه‌ها", icon: FiCreditCard },
  { id: "tables", label: "مدیریت میزها", icon: FiGrid },
  { id: "orders", label: "سفارش‌های حساب‌نشده", icon: FiShoppingBag },
]
export default navigation