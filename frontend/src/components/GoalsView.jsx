import { useState } from "react"
import { Plus, Trash2, CheckCircle, Circle, Target, Calendar } from "lucide-react"
import { apiPost, apiPut, apiDel } from "../api"

// GoalItem defined OUTSIDE GoalsView to prevent re-mounting on parent re-render
function GoalItem({ goal, onToggle, onDelete }) {
  return (
    <div className={`goal-item ${goal.completed ? "goal-item--done" : ""}`}>
      <button
        className="goal-item__check"
        onClick={() => onToggle(goal)}
        title={goal.completed ? "Mark as pending" : "Mark as complete"}
      >
        {goal.completed
          ? <CheckCircle size={20} className="goal-check--done" />
          : <Circle size={20} className="goal-check--pending" />
        }
      </button>
      <div className="goal-item__body">
        <p className="goal-item__title">{goal.title}</p>
        {goal.description && <p className="goal-item__desc">{goal.description}</p>}
        {goal.dueDate && (
          <span className="goal-item__due">
            <Calendar size={12} /> Due: {goal.dueDate}
          </span>
        )}
      </div>
      <button className="goal-item__delete" onClick={() => onDelete(goal._id)} title="Delete goal">
        <Trash2 size={15} />
      </button>
    </div>
  )
}

function GoalsView({ goals, onGoalsChange, showToast }) {
  const [title,       setTitle]       = useState("")
  const [description, setDescription] = useState("")
  const [dueDate,     setDueDate]     = useState("")
  const [loading,     setLoading]     = useState(false)
  const [titleError,  setTitleError]  = useState("")

  const pendingGoals   = goals.filter(g => !g.completed)
  const completedGoals = goals.filter(g => g.completed)

  async function addGoal() {
    if (!title.trim()) { setTitleError("Goal title is required."); return }
    setTitleError("")
    setLoading(true)
    try {
      const res  = await apiPost("/addGoal", { title: title.trim(), description: description.trim(), dueDate })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to add goal", "error"); return }
      onGoalsChange([data, ...goals])
      setTitle(""); setDescription(""); setDueDate("")
      showToast("🎯 Goal added!", "success")
    } catch {
      showToast("Failed to add goal", "error")
    } finally {
      setLoading(false)
    }
  }

  async function toggleGoal(goal) {
    try {
      const res  = await apiPut(`/updateGoal/${goal._id}`, { ...goal, completed: !goal.completed })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to update goal", "error"); return }
      onGoalsChange(goals.map(g => g._id === data._id ? data : g))
      if (!goal.completed) showToast("🏆 Goal completed!", "success")
    } catch {
      showToast("Failed to update goal", "error")
    }
  }

  async function deleteGoal(id) {
    try {
      const res = await apiDel(`/deleteGoal/${id}`)
      if (!res.ok) { showToast("Failed to delete goal", "error"); return }
      onGoalsChange(goals.filter(g => g._id !== id))
      showToast("Goal removed", "info")
    } catch {
      showToast("Failed to delete goal", "error")
    }
  }

  return (
    <div className="page-section">
      {/* Add Goal */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Target size={20} /> Study Goals</h2>
          <span className="section-header__meta">{pendingGoals.length} pending</span>
        </div>
        <div className="goal-form">
          <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <input
              type="text"
              placeholder="e.g. Learn React hooks in 2 weeks"
              value={title}
              onChange={e => { setTitle(e.target.value); setTitleError("") }}
              onKeyDown={e => e.key === "Enter" && addGoal()}
              className={`goal-form__input ${titleError ? "auth-input--error" : ""}`}
            />
            {titleError && <p style={{ fontSize: "0.75rem", color: "var(--red)", margin: 0 }}>{titleError}</p>}
          </div>
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="goal-form__input"
          />
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="goal-form__input goal-form__input--date"
          />
          <button
            className="btn btn-primary"
            onClick={addGoal}
            disabled={loading}
          >
            <Plus size={16} /> Add Goal
          </button>
        </div>
      </div>

      {/* Pending Goals */}
      {pendingGoals.length > 0 && (
        <div className="panel">
          <h3 className="goals-section-title">📌 In Progress ({pendingGoals.length})</h3>
          <div className="goals-list">
            {pendingGoals.map(g => (
              <GoalItem key={g._id} goal={g} onToggle={toggleGoal} onDelete={deleteGoal} />
            ))}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div className="panel">
          <h3 className="goals-section-title">✅ Completed ({completedGoals.length})</h3>
          <div className="goals-list">
            {completedGoals.map(g => (
              <GoalItem key={g._id} goal={g} onToggle={toggleGoal} onDelete={deleteGoal} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {goals.length === 0 && (
        <div className="empty-state">
          <div className="empty-state__icon">🎯</div>
          <h3>No Goals Yet</h3>
          <p>Set your first study goal to stay focused and motivated.</p>
        </div>
      )}
    </div>
  )
}

export default GoalsView
