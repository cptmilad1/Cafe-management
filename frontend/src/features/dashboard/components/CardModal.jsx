function MetricCard({ title, value, detail, icon: Icon, tone }) {
  return <article className="accounting-metric-card"><span className={`accounting-metric-card__icon accounting-metric-card__icon--${tone}`}><Icon /></span><div><span>{title}</span><strong>{value}</strong><small>{detail}</small></div></article>
}
export default MetricCard