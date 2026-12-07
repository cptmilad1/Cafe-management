import { useTranslation } from "react-i18next"

function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  return (
    <div className="language-switcher" role="group" aria-label={t("Change language")}>
      <button
        type="button"
        aria-label="English"
        aria-pressed={i18n.language === "en"}
        className={i18n.language === "en" ? "is-active" : ""}
        onClick={() => i18n.changeLanguage("en")}
      >
        EN
      </button>
      <button
        type="button"
        aria-label="فارسی"
        aria-pressed={i18n.language === "fa"}
        className={i18n.language === "fa" ? "is-active" : ""}
        onClick={() => i18n.changeLanguage("fa")}
      >
        فا
      </button>
    </div>
  )
}

export default LanguageSwitcher
