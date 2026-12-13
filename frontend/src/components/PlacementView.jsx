import { useState } from "react"
import { Plus, Trash2, Pencil, Check, X, Briefcase, Building2 } from "lucide-react"
import { apiPost, apiPut, apiDel } from "../api"

const STATUS_CONFIG = {
  Applied:   { color: "blue",   emoji: "📝" },
  OA:        { color: "purple", emoji: "💻" },
  Interview: { color: "amber",  emoji: "🎤" },
  Offer:     { color: "green",  emoji: "🎉" },
  Rejected:  { color: "red",    emoji: "❌" }
}
const STATUSES = Object.keys(STATUS_CONFIG)

const EMPTY_FORM = { company: "", role: "", status: "Applied", notes: "", appliedDate: "", interviewDate: "" }

function PlacementView({ placements, onPlacementsChange, showToast }) {
  const [form,     setForm]     = useState(EMPTY_FORM)
  const [editId,   setEditId]   = useState(null)
  const [editForm, setEditForm] = useState({})
  const [loading,  setLoading]  = useState(false)
  const [formErr,  setFormErr]  = useState("")

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = placements.filter(p => p.status === s).length
    return acc
  }, {})

  async function addPlacement() {
    if (!form.company.trim()) { setFormErr("Company name is required."); return }
    setFormErr("")
    setLoading(true)
    try {
      const res  = await apiPost("/addPlacement", form)
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to add application", "error"); return }
      onPlacementsChange([data, ...placements])
      setForm(EMPTY_FORM)
      showToast(`📝 Applied to ${data.company}!`, "success")
    } catch {
      showToast("Failed to add application", "error")
    } finally {
      setLoading(false)
    }
  }

  async function updatePlacement() {
    if (!editForm.company?.trim()) { showToast("Company name is required", "error"); return }
    try {
      const res  = await apiPut(`/updatePlacement/${editId}`, editForm)
      const data = await res.json()
      if (!res.ok) { showToast(data.error || "Failed to update", "error"); return }
      onPlacementsChange(placements.map(p => p._id === data._id ? data : p))
      setEditId(null)
      showToast("✅ Application updated", "success")
    } catch {
      showToast("Failed to update", "error")
    }
  }

  async function deletePlacement(id, company) {
    try {
      const res = await apiDel(`/deletePlacement/${id}`)
      if (!res.ok) { showToast("Failed to delete", "error"); return }
      onPlacementsChange(placements.filter(p => p._id !== id))
      showToast(`Removed ${company}`, "info")
    } catch {
      showToast("Failed to delete", "error")
    }
  }

  return (
    <div className="page-section">
      {/* Status summary tiles */}
      <div className="placement-summary">
        {STATUSES.map(s => (
          <div key={s} className={`placement-tile placement-tile--${STATUS_CONFIG[s].color}`}>
            <span className="placement-tile__emoji">{STATUS_CONFIG[s].emoji}</span>
            <span className="placement-tile__count">{counts[s]}</span>
            <span className="placement-tile__label">{s}</span>
          </div>
        ))}
      </div>

      {/* Add Application */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Briefcase size={20} /> Add Application</h2>
        </div>
        <div className="placement-form">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "1 1 160px" }}>
            <input
              placeholder="Company name *"
              value={form.company}
              onChange={e => { setForm({ ...form, company: e.target.value }); setFormErr("") }}
              className={formErr ? "auth-input--error" : ""}
            />
            {formErr && <p style={{ fontSize: "0.75rem", color: "var(--red)", margin: 0 }}>{formErr}</p>}
          </div>
          <input
            placeholder="Role / Position"
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
          />
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <input
            type="date" title="Applied Date"
            value={form.appliedDate}
            onChange={e => setForm({ ...form, appliedDate: e.target.value })}
          />
          <input
            type="date" title="Interview Date"
            value={form.interviewDate}
            onChange={e => setForm({ ...form, interviewDate: e.target.value })}
          />
          <input
            placeholder="Notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
          />
          <button
            className="btn btn-primary"
            onClick={addPlacement}
            disabled={loading || !form.company.trim()}
          >
            <Plus size={16} /> Add Application
          </button>
        </div>
      </div>

      {/* Applications table */}
      <div className="panel">
        <div className="section-header">
          <h2 className="section-header__title"><Building2 size={20} /> Applications ({placements.length})</h2>
        </div>
        {placements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">💼</div>
            <h3>No Applications Yet</h3>
            <p>Start tracking your job applications above.</p>
          </div>
        ) : (
          <div className="placement-table-wrap">
            <table className="placement-table">
              <thead>
                <tr>
                  <th>Company</th><th>Role</th><th>Status</th>
                  <th>Applied</th><th>Interview</th><th>Notes</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {placements.map(p => (
                  <tr key={p._id}>
                    {editId === p._id ? (
                      <>
                        <td><input value={editForm.company}       onChange={e => setEditForm({ ...editForm, company: e.target.value })} /></td>
                        <td><input value={editForm.role}          onChange={e => setEditForm({ ...editForm, role: e.target.value })} /></td>
                        <td>
                          <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                            {STATUSES.map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                        <td><input type="date" value={editForm.appliedDate}   onChange={e => setEditForm({ ...editForm, appliedDate: e.target.value })} /></td>
                        <td><input type="date" value={editForm.interviewDate} onChange={e => setEditForm({ ...editForm, interviewDate: e.target.value })} /></td>
                        <td><input value={editForm.notes}         onChange={e => setEditForm({ ...editForm, notes: e.target.value })} /></td>
                        <td className="placement-table__actions">
                          <button className="icon-btn icon-btn--success" onClick={updatePlacement}><Check size={15} /></button>
                          <button className="icon-btn icon-btn--neutral" onClick={() => setEditId(null)}><X size={15} /></button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="placement-table__company">{p.company}</td>
                        <td>{p.role || "—"}</td>
                        <td>
                          <span className={`status-badge status-badge--${STATUS_CONFIG[p.status]?.color}`}>
                            {STATUS_CONFIG[p.status]?.emoji} {p.status}
                          </span>
                        </td>
                        <td>{p.appliedDate || "—"}</td>
                        <td>{p.interviewDate || "—"}</td>
                        <td className="placement-table__notes">{p.notes || "—"}</td>
                        <td className="placement-table__actions">
                          <button className="icon-btn icon-btn--warning" onClick={() => { setEditId(p._id); setEditForm({ ...p }) }}><Pencil size={15} /></button>
                          <button className="icon-btn icon-btn--danger"  onClick={() => deletePlacement(p._id, p.company)}><Trash2 size={15} /></button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PlacementView
