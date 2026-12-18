import { useState } from "react"
import { Navigate, useLocation } from "react-router"
import { useTranslation } from "react-i18next"
import Button from "../shared/components/masterComponents/Button"
import LanguageSwitcher from "../locales/LanguageSwitcher"
import request from "../shared/api/createRequest"
import { useLogin } from "../shared/store/useLogin"
import Dashboard from "./dashboard"

function DashboardGate() {
  const { t } = useTranslation()
  const location = useLocation()
  const { user, loading, pinVerified, authError, setSession } = useLogin()
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const needsPinSetup = user && !user.has_pin

  async function submitPin(event) {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const { data } = await request(needsPinSetup ? "auth/set-pin" : "auth/verify-pin", {
        method: "POST",
        body: { pin },
      })
      setSession(data.user, true)
    } catch (requestError) {
      setError(t(requestError.message))
      setPin("")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="loading-state"><span className="loading-spinner" />{t("Loading account...")}</div>
  if (authError) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-card__topbar"><LanguageSwitcher /></div>
          <div className="auth-error" role="alert">{t(authError)}</div>
          <Button onClick={() => window.location.reload()}>{t("Try again")}</Button>
        </section>
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (pinVerified) return <Dashboard />

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="pin-title">
        <div className="auth-card__topbar"><LanguageSwitcher /></div>
        <p className="eyebrow">{t("Dashboard security")}</p>
        <h1 id="pin-title">{t(needsPinSetup ? "Set dashboard PIN" : "Enter dashboard PIN")}</h1>
        <p className="auth-description">
          {t(needsPinSetup ? "Choose a six-digit PIN for dashboard access." : "Enter your six-digit PIN to unlock the dashboard.")}
        </p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={submitPin}>
          <label>
            <span>{t("Six-digit dashboard PIN")}</span>
            <input
              autoComplete="off"
              autoFocus
              inputMode="numeric"
              maxLength={6}
              minLength={6}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
              pattern="\d{6}"
              required
              type="password"
              value={pin}
            />
          </label>
          <Button disabled={submitting} type="submit">
            {t(submitting ? "Please wait..." : needsPinSetup ? "Save PIN" : "Unlock dashboard")}
          </Button>
        </form>
        <p className="auth-switch"><a href="/">{t("Return to cafe POS")}</a></p>
      </section>
    </main>
  )
}

export default DashboardGate
