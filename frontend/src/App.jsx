import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Home from './pages/Home'
import RecipesList from './pages/RecipesList'
import RecipeDetail from './pages/RecipeDetail'
import RecipeForm from './forms/RecipeForm'
import EventsList from './pages/EventsList'
import EventForm from './forms/EventForm'
import EventDetail from './pages/EventDetail'
import GuestsList from './pages/GuestsList'
import GuestForm from './forms/GuestForm'
import PaymentSuccess from './pages/PaymentSuccess'
import CheckIn from './pages/CheckIn'

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'))
  const location = useLocation()

  useEffect(() => {
    const checkLogin = () => {
      const isTokenPresent = !!localStorage.getItem('token')
      setIsLoggedIn((prev) => (prev !== isTokenPresent ? isTokenPresent : prev))
    }

    checkLogin()
    window.addEventListener('storage', checkLogin)

    return () => {
      window.removeEventListener('storage', checkLogin)
    }
  }, [])

  useEffect(() => {
    const isTokenPresent = !!localStorage.getItem('token')
    setIsLoggedIn((prev) => (prev !== isTokenPresent ? isTokenPresent : prev))
  }, [location.pathname])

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
      <Route path="/login" element={<Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={<Home />} />
      <Route path="/recipes" element={<RecipesList />} />
      <Route path="/recipes/new" element={<RecipeForm />} />
      <Route path="/recipes/:id/edit" element={<RecipeForm />} />
      <Route path="/recipes/:id" element={<RecipeDetail />} />
      <Route path="/events" element={<EventsList />} />
      <Route path="/events/new" element={<EventForm />} />
      <Route path="/events/:id/edit" element={<EventForm />} />
      <Route path="/events/:id" element={<EventDetail />} />
      <Route path="/events/:id/checkin" element={<CheckIn />} />
      <Route path="/guests" element={<GuestsList />} />

      <Route path="/guests/new" element={<GuestForm />} />
      <Route path="/checkout/success" element={<PaymentSuccess />} />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  )
}

export default App;
