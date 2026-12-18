import { useEffect, useState } from "react"
import { Link, Navigate } from "react-router"
import { useTranslation } from "react-i18next"
import Button from "../shared/components/masterComponents/Button"
import LanguageSwitcher from "../locales/LanguageSwitcher"
import request from "../shared/api/createRequest"
import { useLogin } from "../shared/store/useLogin"

function AccountPage() {
  const { t } = useTranslation()
  const { user, loading, authError } = useLogin()
  const [pendingAccounts, setPendingAccounts] = useState([])
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const isManager = user?.role === "manager"

  useEffect(() => {
    if (!isManager) return
    let active = true
    request("auth/pending-accounts", { method: "GET" })
      .then(({ data }) => {
        if (active) setPendingAccounts(data)
      })
      .catch((requestError) => {
        if (active) setError(t(requestError.message))
      })
    return () => { active = false }
  }, [isManager, t])

  async function approveAccount(id) {
    setError("")
    setNotice("")
    try {
      await request(`auth/pending-accounts/${id}/approve`, { method: "PATCH" })
      setPendingAccounts((accounts) => accounts.filter((account) => account.id !== id))
      setNotice(t("Account approved"))
    } catch (requestError) {
      setError(t(requestError.message))
    }
  }

  if (loading) return <div className="loading-state"><span className="loading-spinner" />{t("Loading account...")}</div>
  if (!user) return <Navigate to="/login" replace state={{ from: { pathname: "/account" } }} />

  return (
    <main className="auth-page">
      <section className="auth-card account-card" aria-labelledby="account-title">
        <div className="auth-card__topbar">
          <Link className="auth-home-link" to="/">{t("Return to cafe POS")}</Link>
          <LanguageSwitcher />
        </div>
        <p className="eyebrow">{t("Manage account")}</p>
        <h1 id="account-title">{user.full_name}</h1>
        <dl className="account-details">
          <div><dt>{t("Email")}</dt><dd>{user.email}</dd></div>
          <div><dt>{t("Role")}</dt><dd>{t(user.role)}</dd></div>
        </dl>
        {!user.has_pin && (
          <p className="auth-message">{t("Set your dashboard PIN the next time you open the dashboard.")}</p>
        )}
        {authError && <div className="auth-error" role="alert">{t(authError)}</div>}
        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-message" role="status">{notice}</div>}

        {isManager && (
          <section className="approval-section" aria-labelledby="approval-title">
            <h2 id="approval-title">{t("Pending account requests")}</h2>
            {pendingAccounts.length === 0
              ? <p>{t("No pending account requests.")}</p>
              : pendingAccounts.map((account) => (
                <article className="approval-item" key={account.id}>
                  <div><strong>{account.full_name}</strong><span>{account.email}</span></div>
                  <Button onClick={() => approveAccount(account.id)} size="small">
                    {t("Approve")}
                  </Button>
                </article>
              ))}
          </section>
        )}
      </section>
    </main>
  )
}

export default AccountPage
