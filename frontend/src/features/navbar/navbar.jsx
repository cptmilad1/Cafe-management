import { useEffect, useRef, useState } from "react"
import { FiBell, FiCoffee, FiSearch, FiTrendingUp } from "react-icons/fi"
import Button from "../shared/components/masterComponents/Button"

function NavBar({ searchValue, onSearchChange, completedOrders, shiftSales }) {
  const [activePopover, setActivePopover] = useState(null)
  const searchRef = useRef(null)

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

  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label="Clover and Co. point of sale">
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
          placeholder="Search coffee, tea, pastries..."
          aria-label="Search menu"
        />
        <kbd>Ctrl K</kbd>
      </label>

      <div className="topbar__actions">
        <div className="topbar-popover-wrap">
          <Button
            variant="icon"
            className={activePopover === "summary" ? "is-active" : ""}
            aria-label="Shift summary"
            aria-expanded={activePopover === "summary"}
            onClick={() => togglePopover("summary")}
          >
            <FiTrendingUp />
          </Button>
          {activePopover === "summary" && (
            <div className="topbar-popover">
              <span className="eyebrow">TODAY'S SHIFT</span>
              <strong>${shiftSales.toFixed(2)}</strong>
              <p>Collected from {completedOrders} paid {completedOrders === 1 ? "order" : "orders"}.</p>
            </div>
          )}
        </div>
        <div className="topbar-popover-wrap">
          <Button
            variant="icon"
            className={activePopover === "notifications" ? "is-active" : ""}
            aria-label="Notifications"
            aria-expanded={activePopover === "notifications"}
            onClick={() => togglePopover("notifications")}
          >
            <FiBell />
            <span className="notification-dot" />
          </Button>
          {activePopover === "notifications" && (
            <div className="topbar-popover topbar-popover--right">
              <span className="eyebrow">NOTIFICATIONS</span>
              <strong>All caught up</strong>
              <p>There are no new updates for this shift.</p>
            </div>
          )}
        </div>
        <div className="staff-profile">
          <span className="staff-profile__avatar">A</span>
          <span className="staff-profile__details"><strong>Alex Morgan</strong><small>Barista</small></span>
        </div>
      </div>
    </header>
  )
}

export default NavBar
