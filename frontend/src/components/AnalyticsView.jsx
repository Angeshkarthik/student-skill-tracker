import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts"
import { BarChart2, TrendingUp, Lightbulb } from "lucide-react"

const CHART_COLORS = ["#159765", "#0e9b91", "#d99a22", "#7b75df", "#d96aa1"]
const CATEGORIES   = ["Frontend", "Backend", "Database", "Programming", "Tools"]

const LEVEL_COLORS = {
  Beginner:     "#159765",
  Intermediate: "#0e9b91",
  Advanced:     "#d99a22",
  Expert:       "#7b75df"
}

function AnalyticsView({ skills, dsaProblems, projectsBuilt }) {
  if (skills.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">📊</div>
        <h3>No Data Yet</h3>
        <p>Add some skills to see your analytics and insights here.</p>
      </div>
    )
  }

  // ── Category distribution
  const categoryData = CATEGORIES
    .map(name => ({ name, count: skills.filter(s => s.category === name).length }))
    .filter(d => d.count > 0)

  // ── Level distribution
  const levelData = ["Beginner", "Intermediate", "Advanced", "Expert"].map(level => ({
    name: level,
    count: skills.filter(s => s.level === level).length
  })).filter(d => d.count > 0)

  // ── Progress distribution (buckets)
  const progressBuckets = [
    { name: "0–25%",   count: skills.filter(s => s.progress <= 25).length },
    { name: "26–50%",  count: skills.filter(s => s.progress > 25 && s.progress <= 50).length },
    { name: "51–75%",  count: skills.filter(s => s.progress > 50 && s.progress <= 75).length },
    { name: "76–100%", count: skills.filter(s => s.progress > 75).length }
  ].filter(d => d.count > 0)

  // ── Avg progress per category
  const avgProgress = CATEGORIES
    .map(name => {
      const cat = skills.filter(s => s.category === name)
      const avg = cat.length > 0 ? Math.round(cat.reduce((a, s) => a + s.progress, 0) / cat.length) : 0
      return { name, avg }
    })
    .filter(d => skills.some(s => s.category === d.name))

  // ── Insights
  const mostSkilled = categoryData.sort((a, b) => b.count - a.count)[0]
  const leastSkilled = [...categoryData].sort((a, b) => a.count - b.count)[0]
  const avgProg = skills.length > 0
    ? Math.round(skills.reduce((a, s) => a + s.progress, 0) / skills.length)
    : 0
  const expertCount = skills.filter(s => s.level === "Expert").length

  return (
    <div className="page-section">
      {/* Insights */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Lightbulb size={20} /> Dashboard Insights</h2>
        </div>
        <div className="insights-grid">
          <div className="insight-card">
            <span className="insight-card__icon">🏆</span>
            <div>
              <p className="insight-card__label">Strongest Category</p>
              <p className="insight-card__value">{mostSkilled?.name || "—"}</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">📈</span>
            <div>
              <p className="insight-card__label">Avg Progress</p>
              <p className="insight-card__value">{avgProg}%</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">🧭</span>
            <div>
              <p className="insight-card__label">Growth Opportunity</p>
              <p className="insight-card__value">{leastSkilled?.name || "—"}</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">🎓</span>
            <div>
              <p className="insight-card__label">Expert Level Skills</p>
              <p className="insight-card__value">{expertCount}</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">🧠</span>
            <div>
              <p className="insight-card__label">DSA Problems</p>
              <p className="insight-card__value">{dsaProblems}</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">💻</span>
            <div>
              <p className="insight-card__label">Projects Built</p>
              <p className="insight-card__value">{projectsBuilt}</p>
            </div>
          </div>
          <div className="insight-card">
            <span className="insight-card__icon">📚</span>
            <div>
              <p className="insight-card__label">Total Skills</p>
              <p className="insight-card__value">{skills.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-row">
        <div className="panel chart-panel">
          <h3 className="chart-title"><BarChart2 size={17} /> Skills by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-panel">
          <h3 className="chart-title">🎯 Skills by Level</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={levelData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, count }) => `${name}: ${count}`}
                labelLine={false}
              >
                {levelData.map((entry, i) => (
                  <Cell key={i} fill={LEVEL_COLORS[entry.name] || CHART_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-row">
        <div className="panel chart-panel">
          <h3 className="chart-title"><TrendingUp size={17} /> Avg Progress by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={avgProgress} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v}%`, "Avg Progress"]} />
              <Bar dataKey="avg" radius={[6, 6, 0, 0]} fill="#159765" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-panel">
          <h3 className="chart-title">📊 Progress Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={progressBuckets}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, count }) => `${name}: ${count}`}
                labelLine={false}
              >
                {progressBuckets.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsView
