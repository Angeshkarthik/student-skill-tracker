// Centralised fetch wrapper — injects JWT on every request
// All components import from here instead of using fetch() directly

export const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "")

function getToken() {
  return localStorage.getItem("skilltrack-token") || ""
}

export async function apiFetch(path, options = {}) {
  const token = getToken()

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  // Let callers handle non-2xx via the returned response
  return res
}

// Convenience wrappers
export const apiGet  = (path)         => apiFetch(path)
export const apiPost = (path, body)   => apiFetch(path, { method: "POST", body: JSON.stringify(body) })
export const apiPut  = (path, body)   => apiFetch(path, { method: "PUT",  body: JSON.stringify(body) })
export const apiDel  = (path)         => apiFetch(path, { method: "DELETE" })
