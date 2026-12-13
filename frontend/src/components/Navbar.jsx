import {
  Moon, Sun, GraduationCap, LayoutDashboard, BookOpen, Target,
  Briefcase, BarChart3, LogOut, UserRound, Sparkles
} from "lucide-react"

const NAV_LINKS = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "skills", label: "My skills", icon: BookOpen },
  { id: "goals", label: "Study goals", icon: Target },
  { id: "placement", label: "Placement", icon: Briefcase },
  { id: "analytics", label: "Analytics", icon: BarChart3 }
]

function Navbar({ activeTab, onTabChange, darkMode, onToggleDark, user, onLogout }) {
  const initials = (user?.name || "Student")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase()

  return (
    <aside className="navbar" aria-label="Main navigation">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <span className="navbar__logo-icon"><GraduationCap size={23} strokeWidth={2.2} /></span>
          <span className="navbar__brand-copy">
            <span className="navbar__title">SkillTrack</span>
            <span className="navbar__badge">STUDENT EDITION</span>
          </span>
        </div>

        <div className="navbar__section-label">WORKSPACE</div>
        <nav className="navbar__nav">
          {NAV_LINKS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={activeTab === id ? "page" : undefined}
              className={`navbar__link ${activeTab === id ? "navbar__link--active" : ""}`}
              onClick={() => onTabChange(id)}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {activeTab === id && <span className="navbar__active-dot" aria-hidden="true" />}
            </button>
          ))}
        </nav>

        <div className="navbar__sidebar-spacer" />

        <div className="navbar__mentor-card">
          <div className="navbar__mentor-icon"><Sparkles size={17} /></div>
          <div>
            <strong>Keep your streak alive</strong>
            <span>Small steps. Real progress.</span>
          </div>
        </div>

        <div className="navbar__sidebar-bottom">
          <button
            type="button"
            className="navbar__theme-toggle"
            onClick={onToggleDark}
            title={darkMode ? "Switch content to light mode" : "Switch content to dark mode"}
            aria-label={darkMode ? "Switch content to light mode" : "Switch content to dark mode"}
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            <span>{darkMode ? "Light appearance" : "Dark appearance"}</span>
          </button>

          {user && (
            <div className="navbar__user">
              <div className="navbar__user-avatar" aria-hidden="true">{initials || <UserRound size={16} />}</div>
              <div className="navbar__user-copy">
                <span className="navbar__user-name">{user.name}</span>
                <span className="navbar__user-role">Student account</span>
              </div>
              <button type="button" className="navbar__logout" onClick={onLogout} title="Sign out" aria-label="Sign out">
                <LogOut size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default Navbar
