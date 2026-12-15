import { useEffect, useRef, useState } from "react"
import { FiBell, FiCoffee, FiSearch, FiTrendingUp } from "react-icons/fi"
import { useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import Button from "../shared/components/masterComponents/Button"
import LanguageSwitcher from "../locales/LanguageSwitcher"
import Profile from "./components/profile"
import request from "../shared/api/createRequest"
import { useLogin } from "../shared/store/useLogin"

function NavBar({ searchValue, onSearchChange, completedOrders, shiftSales }) {
  const { t } = useTranslation()
  const [activePopover, setActivePopover] = useState(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountError, setAccountError] = useState("")
  const searchRef = useRef(null)
  const navigate = useNavigate()
  const { user, loading, clearSession } = useLogin()

  useEffect(() => {
    function focusSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }

    window.addEventListener("keydown", focusSearch)
    return () => window.removeEventListener("keydown", focusSearch)
  }, [])

  function togglePopover(name) {
    setActivePopover((current) => current === name ? null : name)
  }
  async function logout() {
    setAccountError("")
    try {
      await request("auth/signout", { method: "POST" })
      clearSession()
      setAccountOpen(false)
      navigate("/")
    } catch (error) {
      setAccountError(t(error.message))
    }
  }

  return (
    <header className="topbar ">
      <a className="brand" href="/" aria-label={t("Clover and Co. point of sale")}>
        <span className="brand__mark"><FiCoffee /></span>
        <span className="brand__name">clover<span>&</span>co.</span>
      </a>

      <label className="search-field">
        <FiSearch aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("Search coffee, tea, pastries...")}
          aria-label={t("Search menu")}
        />
        <kbd>Ctrl K</kbd>
      </label>

      <div className="topbar__actions">
        <Button
          variant="icon"
          aria-label={t("Open accounting dashboard")}
          title={t("Today's shift: ${{amount}} from {{count}} orders", {
            amount: shiftSales.toFixed(2),
            count: completedOrders,
          })}
          onClick={() => navigate("/dashboard")}
        >
          <FiTrendingUp />
        </Button>
        <div className="topbar-popover-wrap">
          <Button
            variant="icon"
            className={activePopover === "notifications" ? "is-active" : ""}
            aria-label={t("Notifications")}
            aria-expanded={activePopover === "notifications"}
            onClick={() => togglePopover("notifications")}
          >
            <FiBell />
            <span className="notification-dot" />
          </Button>
          {activePopover === "notifications" && (
            <div className="topbar-popover topbar-popover--right">
              <span className="eyebrow">{t("Notifications")}</span>
              <strong>{t("All caught up")}</strong>
              <p>{t("There are no new updates for this shift.")}</p>
            </div>
          )}
        </div>
        <LanguageSwitcher />
        <div className="staff-profile">
          <button
            aria-expanded={accountOpen}
            aria-label={t("Account menu")}
            className="staff-profile__trigger"
            disabled={loading}
            onClick={() => setAccountOpen((open) => !open)}
            type="button"
          >
            <span className="staff-profile__avatar">
              {user?.full_name?.trim()?.charAt(0)?.toLocaleUpperCase() || "?"}
            </span>
            <span className="staff-profile__details">
              <strong>{user?.full_name || t("Guest")}</strong>
              <small>{user ? t(user.role) : t("Not signed in")}</small>
            </span>
          </button>
          {accountOpen && (
            <Profile
              error={accountError}
              loading={loading}
              onLogout={logout}
              user={user}
            />
          )}
        </div>
      </div>
    </header>
  )
}

export default NavBar
