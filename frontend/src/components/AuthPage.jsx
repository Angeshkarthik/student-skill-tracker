import { useState } from "react"
import { GraduationCap, Eye, EyeOff, Loader2 } from "lucide-react"
import { apiPost } from "../api"

function AuthPage({ onAuth }) {
  const [mode, setMode]           = useState("login") // "login" | "signup"
  const [name, setName]           = useState("")
  const [email, setEmail]         = useState("")
  const [password, setPassword]   = useState("")
  const [confirm, setConfirm]     = useState("")
  const [showPw, setShowPw]       = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState("")
  const [fieldErrors, setFieldErrors] = useState({})

  function resetForm() {
    setName(""); setEmail(""); setPassword(""); setConfirm("")
    setError(""); setFieldErrors({})
  }

  function switchMode(m) {
    setMode(m)
    resetForm()
  }

  // Client-side validation
  function validate() {
    const errs = {}
    if (mode === "signup" && name.trim().length < 2)
      errs.name = "Name must be at least 2 characters."
    if (!email.trim())
      errs.email = "Email is required."
    else if (!/^\S+@\S+\.\S+$/.test(email))
      errs.email = "Enter a valid email address."
    if (!password)
      errs.password = "Password is required."
    else if (password.length < 6)
      errs.password = "Password must be at least 6 characters."
    if (mode === "signup" && password !== confirm)
      errs.confirm = "Passwords do not match."
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")

    const errs = validate()
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})

    setLoading(true)
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register"
      const body = mode === "login"
        ? { email, password }
        : { name, email, password, confirmPassword: confirm }

      const res  = await apiPost(endpoint, body)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.")
        return
      }

      // Persist token + user, notify parent
      localStorage.setItem("skilltrack-token", data.token)
      localStorage.setItem("skilltrack-user",  JSON.stringify(data.user))
      onAuth(data.user)
    } catch {
      setError("Cannot connect to server. Make sure the backend is running.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo__icon">
            <GraduationCap size={26} />
          </div>
          <div>
            <h1 className="auth-logo__title">SkillTrack</h1>
            <p className="auth-logo__sub">Student Edition</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
            onClick={() => switchMode("login")}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`auth-tab ${mode === "signup" ? "auth-tab--active" : ""}`}
            onClick={() => switchMode("signup")}
            type="button"
          >
            Create Account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Name (signup only) */}
          {mode === "signup" && (
            <div className="auth-field">
              <label className="auth-label">Full Name</label>
              <input
                type="text"
                className={`auth-input ${fieldErrors.name ? "auth-input--error" : ""}`}
                placeholder="e.g. Angesh Kumar"
                value={name}
                onChange={e => { setName(e.target.value); setFieldErrors(p => ({ ...p, name: "" })) }}
                autoComplete="name"
                disabled={loading}
              />
              {fieldErrors.name && <p className="auth-field-error">{fieldErrors.name}</p>}
            </div>
          )}

          {/* Email */}
          <div className="auth-field">
            <label className="auth-label">Email Address</label>
            <input
              type="email"
              className={`auth-input ${fieldErrors.email ? "auth-input--error" : ""}`}
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: "" })) }}
              autoComplete="email"
              disabled={loading}
            />
            {fieldErrors.email && <p className="auth-field-error">{fieldErrors.email}</p>}
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-pw-wrap">
              <input
                type={showPw ? "text" : "password"}
                className={`auth-input auth-input--pw ${fieldErrors.password ? "auth-input--error" : ""}`}
                placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: "" })) }}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                disabled={loading}
              />
              <button
                type="button"
                className="auth-pw-toggle"
                onClick={() => setShowPw(v => !v)}
                tabIndex={-1}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && <p className="auth-field-error">{fieldErrors.password}</p>}
          </div>

          {/* Confirm Password (signup only) */}
          {mode === "signup" && (
            <div className="auth-field">
              <label className="auth-label">Confirm Password</label>
              <input
                type={showPw ? "text" : "password"}
                className={`auth-input ${fieldErrors.confirm ? "auth-input--error" : ""}`}
                placeholder="Repeat your password"
                value={confirm}
                onChange={e => { setConfirm(e.target.value); setFieldErrors(p => ({ ...p, confirm: "" })) }}
                autoComplete="new-password"
                disabled={loading}
              />
              {fieldErrors.confirm && <p className="auth-field-error">{fieldErrors.confirm}</p>}
            </div>
          )}

          {/* Server error */}
          {error && (
            <div className="auth-error-box">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading
              ? <><Loader2 size={16} className="spin" /> {mode === "login" ? "Signing in…" : "Creating account…"}</>
              : mode === "login" ? "Sign In" : "Create Account"
            }
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login"
            ? <>Don't have an account? <button className="auth-switch__link" onClick={() => switchMode("signup")}>Sign up free</button></>
            : <>Already have an account? <button className="auth-switch__link" onClick={() => switchMode("login")}>Sign in</button></>
          }
        </p>
      </div>
    </div>
  )
}

export default AuthPage
