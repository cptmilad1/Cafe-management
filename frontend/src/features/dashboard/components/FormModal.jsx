function FormModal({ title, onClose, onSubmit, submitLabel, submitDisabled = false, children }) {
  const { t } = useTranslation()

  return <Modal title={title} onClose={onClose}>
    <form className="accounting-form" onSubmit={onSubmit}>
      {children}
      <div className="accounting-form__actions"><button type="button" className="accounting-button accounting-button--light" onClick={onClose}>{t("انصراف")}</button><button disabled={submitDisabled} className="accounting-button accounting-button--primary" type="submit">{submitLabel}</button></div>
    </form>
  </Modal>
}
export default FormModal