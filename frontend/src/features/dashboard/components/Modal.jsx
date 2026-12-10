function Modal({ title, onClose, children }) {
  const { t } = useTranslation()

  return <div className="accounting-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="accounting-modal" role="dialog" aria-modal="true" aria-labelledby="accounting-modal-title">
      <header><h2 id="accounting-modal-title">{title}</h2><button type="button" onClick={onClose} aria-label={t("بستن")}><FiX /></button></header>
      {children}
    </section>
  </div>
}
export default Modal