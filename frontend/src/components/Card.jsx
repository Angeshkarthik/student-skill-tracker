function StatCard({ title, value, icon, color = "blue", trend }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-card__header">
        <span className="stat-card__icon">{icon}</span>
        {trend != null && (
          <span className={`stat-card__trend ${trend >= 0 ? "stat-card__trend--up" : "stat-card__trend--down"}`}>
            {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}
          </span>
        )}
      </div>
      <p className="stat-card__value">{value}</p>
      <p className="stat-card__title">{title}</p>
    </div>
  )
}

export default StatCard