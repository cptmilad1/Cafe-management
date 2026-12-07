import { FiCoffee, FiGrid } from "react-icons/fi"
import getCategoryIcon from "../utils/getCategoryIcon"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"


function SideBarMenu({ setCategory, category, menuItems }) {
  const { t } = useTranslation()
  const menuCategories = useMemo(
    () => ["All", ...new Set(menuItems.map((item) => item.category))],
    [menuItems]
  )
  const sidebarCategories = useMemo(
    () => [
      { label: "All items", value: "All", icon: FiGrid },
      ...menuCategories.slice(1).map((value) => ({
        label: value,
        value,
        icon: getCategoryIcon(value),
      })),
    ],
    [menuCategories]
  )


  return (
    <aside className="side-nav" aria-label={t("Menu sections")}>
      <div className="side-nav__logo"><FiCoffee /></div>
      <div className="side-nav__divider" />
      <nav className="side-nav__links">
        {sidebarCategories.map(({ label, value, icon: Icon }) => (
          <button
            type="button"
            key={value}
            className={`side-nav__item${category === value ? " is-active" : ""}`}
            onClick={() => setCategory(value)}
            aria-current={category === value ? "page" : undefined}
          >
            <span className="side-nav__icon"><Icon /></span>
            <span>{t(label)}</span>
          </button>
        ))}
      </nav>
      <div className="side-nav__bottom">
        <span className="side-nav__open-dot" />
        <span>{t("OPEN")}</span>
      </div>
    </aside>
  )
}

export default SideBarMenu