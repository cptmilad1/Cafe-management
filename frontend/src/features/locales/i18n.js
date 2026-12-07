import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import en from "./en.json"
import fa from "./fa.json"

const savedLanguage = window.localStorage.getItem("cafe-language")
const initialLanguage = savedLanguage === "fa" ? "fa" : "en"

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fa: { translation: fa },
  },
  lng: initialLanguage,
  fallbackLng: "en",
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
})

function updateDocumentLanguage(language) {
  const isPersian = language === "fa"
  document.documentElement.lang = language
  document.documentElement.dir = isPersian ? "rtl" : "ltr"
  document.title = `Clover & Co. | ${i18n.t("Cafe POS")}`
}

updateDocumentLanguage(initialLanguage)
i18n.on("languageChanged", (language) => {
  updateDocumentLanguage(language)
  window.localStorage.setItem("cafe-language", language)
})

export default i18n