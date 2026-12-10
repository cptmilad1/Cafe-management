import { useTranslation } from "react-i18next"
import { FiPlus } from "react-icons/fi"
import ranges from "../utils/ranges"
import openExpenseForm from '../utils/openExpenseForm'
import openPurchaseForm from '../utils/purchaseForm'

function AccountingHeading({selectedNavigation, range, setRange, activeView, products, purchaseForm, setPurchaseForm, setModal, setExpenseForm}) {
    const {t} = useTranslation()
  return (
    <div className="accounting-heading">
                    <div>
                        <p className="accounting-eyebrow">{t("مدیریت مالی و انبار")}</p>
                        <h1>{t(selectedNavigation?.label || "داشبورد حسابداری")}</h1>
                        <p className="accounting-heading__sub">{t("نمایی روشن از فروش، سود و وضعیت موجودی کافه")}</p>
                    </div>
                    <div className="accounting-heading__actions">
                        <label className="accounting-range">
                            <span>{t("بازه گزارش")}</span>
                            <select value={range} onChange={(event) => setRange(Number(event.target.value))} aria-label={t("بازه گزارش")}>
                                {ranges.map((item) => <option value={item.days} key={item.days}>{t(item.label)}</option>)}
                            </select>
                        </label>
                        {activeView === "products" && <button className="accounting-button accounting-button--primary" onClick={() => openProductForm()}><FiPlus /> {t("افزودن محصول")}</button>}
                        {activeView === "categories" && <button className="accounting-button accounting-button--primary" onClick={() => openCategoryForm()}><FiPlus /> {t("افزودن دسته")}</button>}
                        {activeView === "tables" && <button className="accounting-button accounting-button--primary" onClick={() => openTableForm()}><FiPlus /> {t("افزودن میز")}</button>}
                        {activeView === "purchases" && <button className="accounting-button accounting-button--primary" onClick={()=>openPurchaseForm(products, purchaseForm, setPurchaseForm, setModal)}><FiPlus /> {t("ثبت خرید")}</button>}
                        {activeView === "overview" && <button className="accounting-button accounting-button--primary" onClick={()=>openPurchaseForm(products, purchaseForm, setPurchaseForm, setModal)}><FiPlus /> {t("ثبت خرید جدید")}</button>}
                        {(activeView === "expenses" || activeView === "overview") && <button className="accounting-button accounting-button--light" onClick={()=>openExpenseForm(setExpenseForm, setModal)}><FiPlus /> {t("ثبت هزینه")}</button>}
                    </div>
                </div>
  )
}

export default AccountingHeading