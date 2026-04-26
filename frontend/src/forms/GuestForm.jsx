import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

const FormField = ({ label, children, error }) => (
  <label className="block text-sm font-medium text-text-light dark:text-text-dark">
    {label}
    <div className="mt-2">{children}</div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </label>
)

const inputClass =
  'w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors text-sm'

function GuestForm() {
  const [eventID, setEventID] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [events, setEvents] = useState([])
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  // Load user's events so they can pick from a dropdown
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/events', { headers: authHeader })
        setEvents(res.data)
      } catch (err) {
        console.error('Failed to load events:', err)
      } finally {
        setLoadingEvents(false)
      }
    }
    fetchEvents()
  }, [])

  const validate = () => {
    const errs = {}
    if (!eventID) errs.eventID = 'Please select an event'
    if (!guestEmail) errs.guestEmail = 'Guest email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) errs.guestEmail = 'Enter a valid email'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      await axios.post(
        'http://localhost:5000/api/invites',
        { eventID, guestEmail },
        { headers: authHeader }
      )
      navigate('/guests')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send invite')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Send Invite</h1>
          <p className="mt-2 text-secondary-light dark:text-secondary-dark">
            Invite a user to one of your events by their email address.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)] space-y-5">

            <FormField label="Select Event" error={fieldErrors.eventID}>
              {loadingEvents ? (
                <p className="text-sm text-secondary-light dark:text-secondary-dark py-3">Loading events...</p>
              ) : (
                <select
                  value={eventID}
                  onChange={(e) => setEventID(e.target.value)}
                  className={inputClass}
                >
                  <option value="">-- Pick an event --</option>
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.title} — {new Date(ev.dateTime).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            <FormField label="Guest Email" error={fieldErrors.guestEmail}>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="guest@example.com"
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 disabled:opacity-50 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition"
            >
              {submitting ? 'Sending...' : 'Send Invite'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/guests')}
              className="inline-flex rounded-full border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition hover:opacity-80"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GuestForm