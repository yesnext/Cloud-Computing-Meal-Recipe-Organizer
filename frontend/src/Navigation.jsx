import { Link, useLocation } from 'react-router-dom'

function Navigation() {
  const location = useLocation()

  const navItems = [
    { path: '/recipes', label: 'Recipes' },
    { path: '/events', label: 'Events' },
    { path: '/guests', label: 'Guest Invites' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-slate-200/80 px-6 py-4">
      <div className="mx-auto max-w-7xl flex items-center justify-between">
        <Link to="/recipes" className="text-xl font-semibold text-slate-900">
          Meal Planner
        </Link>
        <div className="flex gap-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                isActive(item.path)
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('loggedIn')
            window.location.href = '/login'
          }}
          className="px-4 py-2 rounded-full text-sm font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navigation