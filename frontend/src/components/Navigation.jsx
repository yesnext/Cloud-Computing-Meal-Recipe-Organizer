import { Link, useLocation, useNavigate } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

function Navigation() {
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    { path: '/dashboard', label: 'Home' },
    { path: '/recipes', label: 'Recipes' },
    { path: '/events', label: 'Events' },
    { path: '/guests', label: 'Guest Invites' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-background-light dark:bg-background-dark border-b border-secondary-light dark:border-secondary-dark px-6 py-4 transition-colors">
      <div className="mx-auto max-w-7xl flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-semibold text-text-light dark:text-text-dark">
          Meal Planner
        </Link>
        <div className="flex gap-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                isActive(item.path)
                  ? 'bg-primary-light dark:bg-primary-dark text-text-light dark:text-text-dark'
                  : 'bg-secondary-light dark:bg-secondary-dark text-text-light dark:text-text-dark hover:opacity-80'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('user')
              navigate('/login')
            }}
            className="px-4 py-2 rounded-full text-sm font-medium bg-accent-light dark:bg-accent-dark text-text-light dark:text-text-dark hover:opacity-80 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navigation