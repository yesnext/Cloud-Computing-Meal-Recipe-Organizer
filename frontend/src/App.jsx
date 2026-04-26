import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './Login'
import SignUp from './SignUp'
import RecipesList from './RecipesList'
import RecipeForm from './RecipeForm'
import EventsList from './EventsList'
import EventForm from './EventForm'
import GuestsList from './GuestsList'
import GuestForm from './GuestForm'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('loggedIn') === 'true')

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(localStorage.getItem('loggedIn') === 'true')
    }

    // Check login status on storage changes
    window.addEventListener('storage', checkLogin)

    // Also check periodically in case localStorage changes in same tab
    const interval = setInterval(checkLogin, 1000)

    return () => {
      window.removeEventListener('storage', checkLogin)
      clearInterval(interval)
    }
  }, [])

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/recipes" />} />
      <Route path="/recipes" element={<RecipesList />} />
      <Route path="/recipes/new" element={<RecipeForm />} />
      <Route path="/events" element={<EventsList />} />
      <Route path="/events/new" element={<EventForm />} />
      <Route path="/guests" element={<GuestsList />} />
      <Route path="/guests/new" element={<GuestForm />} />
      <Route path="/" element={<Navigate to="/recipes" />} />
    </Routes>
  )
}

export default App;
