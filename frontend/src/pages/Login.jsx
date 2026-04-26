import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = (e) => {
    e.preventDefault()
    // Mock login - in real app, call API
    if (email && password) {
      localStorage.setItem('loggedIn', 'true')
      navigate('/recipes')
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center px-4 transition-colors">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="bg-background-light dark:bg-background-dark rounded-[2rem] border border-secondary-light dark:border-secondary-dark shadow-[0_16px_40px_rgba(15,23,42,0.08)] p-8">
          <h1 className="text-2xl font-semibold text-text-light dark:text-text-dark text-center mb-6">Sign in to your account</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                required
              />
            </div>
            <button type="submit" className="w-full rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition">
              Sign in
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-secondary-light dark:text-secondary-dark">Don't have an account? </span>
            <Link to="/signup" className="text-primary-light dark:text-primary-dark font-semibold hover:opacity-80">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login