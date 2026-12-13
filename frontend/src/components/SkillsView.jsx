import { useState } from "react"
import {
  Plus, Trash2, Pencil, Check, X, Search,
  BookOpen, SlidersHorizontal
} from "lucide-react"
import { apiPost, apiPut, apiDel } from "../api"

const CATEGORIES = ["Frontend", "Backend", "Database", "Programming", "Tools"]
const LEVELS     = ["Beginner", "Intermediate", "Advanced", "Expert"]

const LEVEL_CONFIG = {
  Beginner:     { color: "blue",   emoji: "🌱" },
  Intermediate: { color: "green",  emoji: "📗" },
  Advanced:     { color: "amber",  emoji: "🔥" },
  Expert:       { color: "purple", emoji: "⭐" }
}

const CATEGORY_ICONS = {
  Frontend:    "📘",
  Backend:     "📗",
  Database:    "🗄️",
  Programming: "💻",
  Tools:       "🛠️"
}

const SORT_OPTIONS = [
  { value: "newest",       label: "Newest First" },
  { value: "oldest",       label: "Oldest First" },
  { value: "alphabetical", label: "A → Z" },
  { value: "progress",     label: "Progress ↓" },
  { value: "level",        label: "Level ↓" }
]

const LEVEL_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2, Expert: 3 }

// Extracted outside component — prevents remount on every render
function MiniProgressBar({ value }) {
  return (
    <div className="mini-progress">
      <div className="mini-progress__fill" style={{ width: `${value}%` }} />
    </div>
  )
}

function SkillsView({ skills, onSkillsChange, showToast }) {
  // Add form
  const [newSkill,    setNewSkill]    = useState("")
  const [newCategory, setNewCategory] = useState("Frontend")
  const [newLevel,    setNewLevel]    = useState("Beginner")
  const [newProgress, setNewProgress] = useState(0)
  const [newNotes,    setNewNotes]    = useState("")
  const [loading,     setLoading]     = useState(false)
  const [showAdvanced,setShowAdvanced]= useState(false)

  // Filters & sort
  const [search,      setSearch]      = useState("")
  const [filterCat,   setFilterCat]   = useState("All")
  const [filterLevel, setFilterLevel] = useState("All")
  const [sortBy,      setSortBy]      = useState("newest")

  // Edit
  const [editId,   setEditId]   = useState(null)
  const [editForm, setEditForm] = useState({})

  // ── Derived list ──────────────────────────────────────────────────────────
  const visible = skills
    .filter(s => {
      const matchCat    = filterCat   === "All" || s.category === filterCat
      const matchLevel  = filterLevel === "All" || s.level    === filterLevel
      const matchSearch = s.skill.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchLevel && matchSearch
    })
    .sort((a, b) => {
      if (sortBy === "newest")       return new Date(b.createdAt) - new Date(a.createdAt)
      if (sortBy === "oldest")       return new Date(a.createdAt) - new Date(b.createdAt)
      if (sortBy === "alphabetical") return a.skill.localeCompare(b.skill)
      if (sortBy === "progress")     return b.progress - a.progress
      if (sortBy === "level")        return LEVEL_ORDER[b.level] - LEVEL_ORDER[a.level]
      return 0
    })

  const catCounts = CATEGORIES.reduce((acc, c) => {
    acc[c] = skills.filter(s => s.category === c).length
    return acc
  }, {})

  // ── CRUD ──────────────────────────────────────────────────────────────────
  async function addSkill() {
    if (!newSkill.trim()) return
    setLoading(true)
    try {
      const res = await apiPost("/addSkill", {
        skill: newSkill.trim(),
        category: newCategory,
        level: newLevel,
        progress: Number(newProgress),
        notes: newNotes.trim()
      })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to add skill", "error"); return }
      onSkillsChange([data, ...skills])
      setNewSkill(""); setNewNotes(""); setNewProgress(0)
      showToast(`✅ "${data.skill}" added!`, "success")
    } catch {
      showToast("Failed to add skill", "error")
    } finally {
      setLoading(false)
    }
  }

  async function saveEdit() {
    if (!editForm.skill?.trim()) { showToast("Skill name is required", "error"); return }
    try {
      const res = await apiPut(`/updateSkill/${editId}`, {
        skill:    editForm.skill.trim(),
        level:    editForm.level,
        progress: Number(editForm.progress),
        notes:    editForm.notes || ""
      })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to update skill", "error"); return }
      onSkillsChange(skills.map(s => s._id === data._id ? data : s))
      setEditId(null)
      showToast("Skill updated", "success")
    } catch {
      showToast("Failed to update skill", "error")
    }
  }

  async function deleteSkill(id, name) {
    if (!window.confirm(`Delete "${name}"?`)) return
    try {
      const res = await apiDel(`/deleteSkill/${id}`)
      if (!res.ok) { showToast("Failed to delete skill", "error"); return }
      onSkillsChange(skills.filter(s => s._id !== id))
      showToast(`"${name}" removed`, "info")
    } catch {
      showToast("Failed to delete skill", "error")
    }
  }

  function startEdit(s) {
    setEditId(s._id)
    setEditForm({ skill: s.skill, level: s.level, progress: s.progress, notes: s.notes || "" })
  }

  return (
    <div className="page-section">
      {/* Category filter chips */}
      <div className="category-summary-row">
        {CATEGORIES.map(c => (
          <button
            key={c}
            className={`cat-chip ${filterCat === c ? "cat-chip--active" : ""}`}
            onClick={() => setFilterCat(filterCat === c ? "All" : c)}
          >
            {CATEGORY_ICONS[c]} {c} <span className="cat-chip__count">{catCounts[c]}</span>
          </button>
        ))}
        {filterCat !== "All" && (
          <button className="cat-chip cat-chip--clear" onClick={() => setFilterCat("All")}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Add Skill */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Plus size={20} /> Add New Skill</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowAdvanced(v => !v)}>
            <SlidersHorizontal size={14} />
            {showAdvanced ? "Simple" : "Advanced"}
          </button>
        </div>
        <div className="add-skill-form">
          <input
            type="text"
            placeholder="Skill name (e.g. React, MongoDB)"
            value={newSkill}
            onChange={e => setNewSkill(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addSkill()}
            className="add-skill-form__name"
          />
          <select value={newCategory} onChange={e => setNewCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {showAdvanced && (
            <>
              <select value={newLevel} onChange={e => setNewLevel(e.target.value)}>
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
              <div className="progress-input-wrap">
                <label>Progress: {newProgress}%</label>
                <input
                  type="range" min="0" max="100"
                  value={newProgress}
                  onChange={e => setNewProgress(e.target.value)}
                  className="range-input"
                />
              </div>
              <input
                type="text"
                placeholder="Notes (optional)"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
              />
            </>
          )}
          <button className="btn btn-primary" onClick={addSkill} disabled={loading || !newSkill.trim()}>
            <Plus size={16} /> Add Skill
          </button>
        </div>
      </div>

      {/* Search & Sort toolbar */}
      <div className="skills-toolbar">
        <div className="skills-toolbar__search">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="skills-toolbar__sort" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="skills-toolbar__level" value={filterLevel} onChange={e => setFilterLevel(e.target.value)}>
          <option value="All">All Levels</option>
          {LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>

      {/* Skills list */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><BookOpen size={20} /> My Skills</h2>
          <span className="section-header__meta">{visible.length} of {skills.length}</span>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📚</div>
            <h3>{skills.length === 0 ? "No Skills Yet" : "No Matching Skills"}</h3>
            <p>{skills.length === 0
              ? "Add your first skill above to get started."
              : "Try changing your search or filters."
            }</p>
          </div>
        ) : (
          <div className="skills-list">
            {visible.map(s => (
              <div className="skill-card" key={s._id}>
                {editId === s._id ? (
                  <div className="skill-card__edit">
                    <input
                      value={editForm.skill}
                      onChange={e => setEditForm({ ...editForm, skill: e.target.value })}
                      className="skill-edit-input"
                    />
                    <select
                      value={editForm.level}
                      onChange={e => setEditForm({ ...editForm, level: e.target.value })}
                    >
                      {LEVELS.map(l => <option key={l}>{l}</option>)}
                    </select>
                    <div className="progress-input-wrap">
                      <label>Progress: {editForm.progress}%</label>
                      <input
                        type="range" min="0" max="100"
                        value={editForm.progress}
                        onChange={e => setEditForm({ ...editForm, progress: Number(e.target.value) })}
                        className="range-input"
                      />
                    </div>
                    <input
                      value={editForm.notes}
                      onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                      placeholder="Notes"
                    />
                    <div className="skill-card__edit-actions">
                      <button className="btn btn-success btn-sm" onClick={saveEdit}><Check size={14} /> Save</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditId(null)}><X size={14} /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="skill-card__view">
                    <div className="skill-card__left">
                      <div className="skill-card__meta">
                        <span className={`category-badge category-badge--${s.category.toLowerCase()}`}>
                          {CATEGORY_ICONS[s.category]} {s.category}
                        </span>
                        <span className={`level-badge level-badge--${LEVEL_CONFIG[s.level]?.color}`}>
                          {LEVEL_CONFIG[s.level]?.emoji} {s.level}
                        </span>
                      </div>
                      <p className="skill-card__name">{s.skill}</p>
                      {s.notes && <p className="skill-card__notes">{s.notes}</p>}
                      <div className="skill-card__progress">
                        <MiniProgressBar value={s.progress} />
                        <span className="skill-card__progress-pct">{s.progress}%</span>
                      </div>
                    </div>
                    <div className="skill-card__actions">
                      <button className="icon-btn icon-btn--warning" onClick={() => startEdit(s)} title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button className="icon-btn icon-btn--danger" onClick={() => deleteSkill(s._id, s.skill)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SkillsView
