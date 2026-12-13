import { useState } from "react"
import { Save, Settings, Trophy, BarChart2 } from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts"
import StatCard   from "./Card"
import Achievements from "./Achievements"
import { apiPut } from "../api"

const CATEGORIES   = ["Frontend", "Backend", "Database", "Programming", "Tools"]
const CHART_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"]

function DashboardView({
  skills, goals, placements,
  dsaProblems,   setDsaProblems,
  projectsBuilt, setProjectsBuilt,
  currentFocus,  setCurrentFocus,
  showToast
}) {
  const [saving, setSaving] = useState(false)

  // ── Derived stats ──────────────────────────────────────────────────────────
  const totalSkills       = skills.length
  const avgProgress       = totalSkills > 0
    ? Math.round(skills.reduce((a, s) => a + (s.progress || 0), 0) / totalSkills)
    : 0
  const completedGoals    = goals.filter(g => g.completed).length
  const activeApplications= placements.filter(p =>
    p.status === "Applied" || p.status === "OA" || p.status === "Interview"
  ).length

  // Placement readiness score
  const readiness = Math.min(
    (Math.min(dsaProblems,   300) / 300) * 40 +
    (Math.min(projectsBuilt,   5) /   5) * 30 +
    (Math.min(totalSkills,    15) /  15) * 30,
    100
  )
  const readinessLabel =
    readiness >= 85 ? "🔥 Placement Ready!"  :
    readiness >= 60 ? "📈 Getting There"     :
    readiness >= 30 ? "📚 Early Stage"       :
                      "🌱 Just Starting"

  // Chart data — only categories with at least one skill
  const chartData = CATEGORIES
    .map(name => ({ name, count: skills.filter(s => s.category === name).length }))
    .filter(d => d.count > 0)

  // ── Save dashboard ─────────────────────────────────────────────────────────
  async function saveDashboard() {
    setSaving(true)
    try {
      const res  = await apiPut("/dashboard", { dsaProblems, projectsBuilt, currentFocus })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to save", "error"); return }
      showToast("✅ Dashboard saved!", "success")
    } catch {
      showToast("Failed to save dashboard", "error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-section">
      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard title="DSA Problems"    value={dsaProblems}                          icon="🧠" color="blue"   />
        <StatCard title="Projects Built"  value={projectsBuilt}                        icon="💻" color="purple" />
        <StatCard title="Skills Learned"  value={totalSkills}                          icon="📚" color="green"  />
        <StatCard title="Current Focus"   value={currentFocus || "—"}                  icon="🎯" color="amber"  />
        <StatCard title="Avg Progress"    value={`${avgProgress}%`}                    icon="📈" color="teal"   />
        <StatCard title="Goals Completed" value={`${completedGoals}/${goals.length}`}  icon="✅" color="pink"   />
        <StatCard title="Active Apps"     value={activeApplications}                   icon="💼" color="blue"   />
        <StatCard title="Placement Ready" value={`${readiness.toFixed(0)}%`}           icon="🏆" color="purple" />
      </div>

      {/* Placement readiness bar */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Trophy size={20} /> Placement Readiness</h2>
          <span className="section-header__meta">{readinessLabel}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${readiness}%` }} />
        </div>
        <p className="progress-text">{readiness.toFixed(0)}% complete — keep going!</p>
      </div>

      {/* Two column: Chart + Settings */}
      <div className="dashboard-two-col">
        <div className="panel">
          <div className="section-header">
            <h2 className="section-header__title"><BarChart2 size={20} /> Skill Distribution</h2>
          </div>
          {chartData.length === 0 ? (
            <div className="empty-state empty-state--sm">
              <p>Add skills to see the chart.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="panel">
          <div className="section-header">
            <h2 className="section-header__title"><Settings size={20} /> Dashboard Settings</h2>
          </div>
          <div className="dashboard-form">
            <div className="form-group">
              <label className="form-label">DSA Problems Solved</label>
              <input
                type="number" min="0"
                value={dsaProblems}
                onChange={e => setDsaProblems(Math.max(0, Number(e.target.value)))}
                placeholder="e.g. 150"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Projects Built</label>
              <input
                type="number" min="0"
                value={projectsBuilt}
                onChange={e => setProjectsBuilt(Math.max(0, Number(e.target.value)))}
                placeholder="e.g. 3"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Current Focus Area</label>
              <input
                type="text"
                value={currentFocus}
                onChange={e => setCurrentFocus(e.target.value)}
                placeholder="e.g. React, DSA"
              />
            </div>
            <button className="btn btn-primary" onClick={saveDashboard} disabled={saving}>
              <Save size={16} /> {saving ? "Saving…" : "Save Dashboard"}
            </button>
          </div>
        </div>
      </div>

      {/* Skill summary chips */}
      <div className="panel">
        <h2 className="section-header__title" style={{ marginBottom: "1.25rem" }}>📊 Skill Summary</h2>
        <div className="summary-row">
          {CATEGORIES.map((cat, i) => {
            const count = skills.filter(s => s.category === cat).length
            return (
              <div key={cat} className="summary-chip" style={{ "--chip-color": CHART_COLORS[i] }}>
                <span className="summary-chip__count">{count}</span>
                <span className="summary-chip__label">{cat}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Achievements */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title">🏅 Achievements</h2>
        </div>
        <Achievements
          skills={skills}
          dsaProblems={dsaProblems}
          projectsBuilt={projectsBuilt}
          goals={goals}
          placements={placements}
        />
      </div>
    </div>
  )
}

export default DashboardView
