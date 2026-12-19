import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import Button from "../shared/components/masterComponents/Button"
import LanguageSwitcher from "../locales/LanguageSwitcher"
import request from "../shared/api/createRequest"
import { useLogin } from "../shared/store/useLogin"

function AuthPage({ mode }) {
  const isSignup = mode === "signup"
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const { setSession, authError } = useLogin()
  const [form, setForm] = useState({ full_name: "", email: "", password: "", pin: "" })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      if (isSignup) {
        await request("auth/signup", {method: 'POST', body: form })
        navigate("/login", { replace: true, state: { notice: t("Signup pending approval") } })
        return
      }

      const { data } = await request("auth/signin", {
        method : "POST",
        body: { email: form.email, password: form.password }
      })
      setSession(data.user, false)
      const destination = location.state?.from?.pathname || "/dashboard"
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(t(requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-card__topbar">
          <Link className="auth-home-link" to="/">{t("Return to cafe POS")}</Link>
          <LanguageSwitcher />
        </div>
        <p className="eyebrow">{t("Cafe management")}</p>
        <h1 id="auth-title">{t(isSignup ? "Create your account" : "Sign in")}</h1>
        <p className="auth-description">
          {t(isSignup ? "Signup approval notice" : "Sign in to access your account and dashboard.")}
        </p>

        {location.state?.notice && !isSignup && (
          <div className="auth-message" role="status">{location.state.notice}</div>
        )}
        {(error || authError) && <div className="auth-error" role="alert">{error || t(authError)}</div>}

        <form className="auth-form" onSubmit={submit}>
          {isSignup && (
            <label>
              <span>{t("Full name")}</span>
              <input
                autoComplete="name"
                maxLength={150}
                minLength={2}
                name="full_name"
                onChange={updateField}
                required
                value={form.full_name}
              />
            </label>
          )}
          <label>
            <span>{t("Email")}</span>
            <input
              autoComplete="email"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            <span>{t("Password")}</span>
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              maxLength={72}
              minLength={8}
              name="password"
              onChange={updateField}
              required
              type="password"
              value={form.password}
            />
          </label>
          {isSignup && (
            <label>
              <span>{t("Six-digit dashboard PIN")}</span>
              <input
                autoComplete="off"
                inputMode="numeric"
                maxLength={6}
                minLength={6}
                name="pin"
                onChange={(event) => {
                  const pin = event.target.value.replace(/\D/g, "").slice(0, 6)
                  setForm((current) => ({ ...current, pin }))
                }}
                pattern="\d{6}"
                required
                type="password"
                value={form.pin}
              />
              <small>{t("PIN setup help")}</small>
            </label>
          )}
          <Button disabled={submitting} type="submit">
            {t(submitting ? "Please wait..." : isSignup ? "Request account" : "Sign in")}
          </Button>
        </form>

        <p className="auth-switch">
          {t(isSignup ? "Already have an account?" : "Need an account?")}
          {" "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {t(isSignup ? "Sign in" : "Sign up")}
          </Link>
        </p>
      </section>
    </main>
  )
}

export default AuthPage
