import { Link } from "react-router"
import { useTranslation } from "react-i18next"

function Profile({ user, loading, onLogout, error }) {
  const { t } = useTranslation()

  return (
    <div className="popOverAccount">
      {loading ? (
        <span className="profile-menu__notice">{t("Loading account...")}</span>
      ) : user ? (
        <>
          <div className="profile-menu__identity">
            <strong>{user.full_name}</strong>
            <small>{user.email}</small>
          </div>
          <Link className="childs" to="/account">{t("Manage account")}</Link>
          {error && <span className="profile-menu__error" role="alert">{error}</span>}
          <button className="childs" onClick={onLogout} type="button">{t("Log out")}</button>
        </>
      ) : (
        <>
          <Link className="childs" to="/signup">{t("Sign up")}</Link>
          <Link className="childs" to="/login">{t("Sign in")}</Link>
        </>
      )}
    </div>
  )
}

export default Profile
