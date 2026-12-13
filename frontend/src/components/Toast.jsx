import { CheckCircle, Clock, X } from "lucide-react"

const TOAST_ICONS = {
  success: <CheckCircle size={18} />,
  info:    <Clock size={18} />,
  error:   <X size={18} />
}

function Toast({ toasts, onRemove }) {
  if (!toasts.length) return null

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast--${t.type || "success"}`}>
          <span className="toast__icon">{TOAST_ICONS[t.type || "success"]}</span>
          <span className="toast__msg">{t.message}</span>
          <button className="toast__close" onClick={() => onRemove(t.id)}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

export default Toast
