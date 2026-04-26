import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

const eventStatusOptions = ['Upcoming', 'Active', 'Ended', 'Cancelled']

const defaultEvent = {
  title: '',
  description: '',
  dateTime: '',
  duration: '',
  capacity: '',
  recipesIncluded: '',
  status: eventStatusOptions[0],
}

const FormField = ({ label, children }) => (
  <label className="block text-sm font-medium text-text-light dark:text-text-dark">
    {label}
    <div className="mt-2">{children}</div>
  </label>
)

function EventForm() {
  const { id } = useParams()
  const [form, setForm] = useState(defaultEvent)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (id) {
      const fetchEvent = async () => {
        try {
          const token = localStorage.getItem('token')
          const response = await axios.get(`http://localhost:5000/api/events/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          const event = response.data
          setForm({
            title: event.title || '',
            description: event.description || '',
            dateTime: event.dateTime ? new Date(event.dateTime).toISOString().slice(0, 16) : '',
            duration: event.duration || '',
            capacity: event.capacity || '',
            recipesIncluded: '', // Skipping complex recipe mapping for now
            status: event.status || eventStatusOptions[0],
          })
        } catch (err) {
          console.error('Error fetching event for edit:', err)
          setError('Failed to load event data for editing.')
        }
      }
      fetchEvent()
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const token = localStorage.getItem('token')
      const eventData = {
        title: form.title,
        description: form.description,
        dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : undefined,
        duration: parseInt(form.duration) || 0,
        capacity: parseInt(form.capacity) || 0,
        status: form.status,
      }

      if (id) {
        await axios.put(`http://localhost:5000/api/events/${id}`, eventData, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      } else {
        await axios.post('http://localhost:5000/api/events', eventData, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      }

      navigate('/events')
    } catch (err) {
      console.error('Error creating event:', err)
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to create event. Please check your inputs.')
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">{id ? 'Edit Event' : 'Add New Event'}</h1>
          <p className="mt-2 text-secondary-light dark:text-secondary-dark">{id ? 'Update your event details below.' : 'Create a new event for your meal planner.'}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200 border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
            <FormField label="Event title">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                required
              />
            </FormField>
            <FormField label="Description">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows="3"
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Date & time">
                <input
                  type="datetime-local"
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
              <FormField label="Duration (min)">
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Capacity">
                <input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
            </div>
            <FormField label="Recipes included">
              <input
                value={form.recipesIncluded}
                onChange={(e) => setForm({ ...form, recipesIncluded: e.target.value })}
                placeholder="Comma-separated titles"
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
            <FormField label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              >
                {eventStatusOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="inline-flex rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition">
              {id ? 'Update Event' : 'Save Event'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/events')}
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

export default EventForm