import { useTranslation } from 'react-i18next'
import { menuCategories } from '../data/menu'

function MenuToolbar({category, setCategory, filteredItems}) {
    const {t} = useTranslation()
    return (
        <div className="menu-toolbar">
            <div className="category-tabs" role="tablist" aria-label={t("Filter menu by category")}>
                {menuCategories.map((item) => (
                    <button
                        type="button"
                        role="tab"
                        aria-selected={category === item}
                        className={category === item ? "category-tab is-active" : "category-tab"}
                        key={item}
                        onClick={() => setCategory(item)}>
                        {t(item)}
                    </button>
                ))}
            </div>
            <span className="menu-toolbar__count">{t(filteredItems.length === 1 ? "{{count}} item" : "{{count}} items", { count: filteredItems.length })}</span>
        </div>
    )
}

export default MenuToolbar