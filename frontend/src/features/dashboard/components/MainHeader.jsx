import navigation from '../utils/navigation'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from "../../locales/LanguageSwitcher"
import { FiCoffee } from 'react-icons/fi'
import { Link } from 'react-router'


function MainHeader({selectedNavigation}) {
    const {t} = useTranslation()
    return (
        <header className="accounting-topbar">
            <div className="accounting-topbar__crumb"><span>clover&co.</span><b>/</b>{t(selectedNavigation?.label || "داشبورد حسابداری")}</div>
            <div className="accounting-topbar__actions">
                <span className="accounting-demo-badge">{t("داده‌های پایگاه‌داده")}</span>
                <LanguageSwitcher />
                <Link className="accounting-back-link" to="/"><FiCoffee /> {t("بازگشت به صندوق")}</Link>
                <span className="accounting-avatar">A</span>
            </div>
        </header>
    )
}

export default MainHeader