const ACHIEVEMENTS = [
  {
    id: "first_skill",
    title: "First Step",
    desc: "Added your first skill",
    icon: "🌱",
    check: ({ skills }) => skills.length >= 1
  },
  {
    id: "five_skills",
    title: "Getting Started",
    desc: "Added 5 skills",
    icon: "📚",
    check: ({ skills }) => skills.length >= 5
  },
  {
    id: "ten_skills",
    title: "Skill Collector",
    desc: "Added 10 skills",
    icon: "🏅",
    check: ({ skills }) => skills.length >= 10
  },
  {
    id: "frontend_master",
    title: "Frontend Master",
    desc: "5+ Frontend skills",
    icon: "🎨",
    check: ({ skills }) => skills.filter(s => s.category === "Frontend").length >= 5
  },
  {
    id: "backend_beginner",
    title: "Backend Beginner",
    desc: "Added a Backend skill",
    icon: "⚙️",
    check: ({ skills }) => skills.some(s => s.category === "Backend")
  },
  {
    id: "database_explorer",
    title: "Database Explorer",
    desc: "Added a Database skill",
    icon: "🗄️",
    check: ({ skills }) => skills.some(s => s.category === "Database")
  },
  {
    id: "dsa_50",
    title: "DSA Hustler",
    desc: "Solved 50 DSA problems",
    icon: "🧠",
    check: ({ dsaProblems }) => dsaProblems >= 50
  },
  {
    id: "dsa_100",
    title: "DSA Champion",
    desc: "Solved 100 DSA problems",
    icon: "🏆",
    check: ({ dsaProblems }) => dsaProblems >= 100
  },
  {
    id: "dsa_300",
    title: "DSA Legend",
    desc: "Solved 300 DSA problems",
    icon: "🔥",
    check: ({ dsaProblems }) => dsaProblems >= 300
  },
  {
    id: "project_builder",
    title: "Project Builder",
    desc: "Built 3+ projects",
    icon: "💻",
    check: ({ projectsBuilt }) => projectsBuilt >= 3
  },
  {
    id: "full_stack",
    title: "Full Stack Dev",
    desc: "Frontend + Backend + Database skills",
    icon: "🚀",
    check: ({ skills }) =>
      skills.some(s => s.category === "Frontend") &&
      skills.some(s => s.category === "Backend") &&
      skills.some(s => s.category === "Database")
  },
  {
    id: "expert_achieved",
    title: "Expert Unlocked",
    desc: "Reached Expert level in a skill",
    icon: "⭐",
    check: ({ skills }) => skills.some(s => s.level === "Expert")
  },
  {
    id: "goal_setter",
    title: "Goal Setter",
    desc: "Set your first goal",
    icon: "🎯",
    check: ({ goals }) => goals.length >= 1
  },
  {
    id: "goal_achiever",
    title: "Goal Achiever",
    desc: "Completed your first goal",
    icon: "✅",
    check: ({ goals }) => goals.some(g => g.completed)
  },
  {
    id: "job_hunter",
    title: "Job Hunter",
    desc: "Tracked 5+ job applications",
    icon: "💼",
    check: ({ placements }) => placements.length >= 5
  },
  {
    id: "interview_ready",
    title: "Interview Ready",
    desc: "Got an interview or offer",
    icon: "🎤",
    check: ({ placements }) => placements.some(p => p.status === "Interview" || p.status === "Offer")
  }
]

function Achievements({ skills, dsaProblems, projectsBuilt, goals, placements }) {
  const context = { skills, dsaProblems, projectsBuilt, goals, placements }

  const unlocked = ACHIEVEMENTS.filter(a => a.check(context))
  const locked   = ACHIEVEMENTS.filter(a => !a.check(context))

  return (
    <div className="achievements-section">
      <div className="achievements-header">
        <span className="achievements-header__count">
          {unlocked.length}/{ACHIEVEMENTS.length} Unlocked
        </span>
      </div>

      {/* Unlocked */}
      {unlocked.length > 0 && (
        <div className="achievements-grid">
          {unlocked.map(a => (
            <div key={a.id} className="achievement-card achievement-card--unlocked">
              <div className="achievement-card__icon">{a.icon}</div>
              <div className="achievement-card__body">
                <p className="achievement-card__title">{a.title}</p>
                <p className="achievement-card__desc">{a.desc}</p>
              </div>
              <span className="achievement-card__check">✓</span>
            </div>
          ))}
        </div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <>
          <h4 className="achievements-subhead">🔒 Locked</h4>
          <div className="achievements-grid achievements-grid--locked">
            {locked.map(a => (
              <div key={a.id} className="achievement-card achievement-card--locked">
                <div className="achievement-card__icon achievement-card__icon--locked">{a.icon}</div>
                <div className="achievement-card__body">
                  <p className="achievement-card__title">{a.title}</p>
                  <p className="achievement-card__desc">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export { ACHIEVEMENTS }
export default Achievements
