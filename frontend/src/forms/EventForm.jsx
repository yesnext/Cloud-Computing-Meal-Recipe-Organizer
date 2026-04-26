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
  recipesIncluded: [],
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
  const [allRecipes, setAllRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const token = localStorage.getItem('token')
        const config = { headers: { Authorization: `Bearer ${token}` } }
        
        // Fetch all recipes and filter for public ones
        const recipesRes = await axios.get('http://localhost:5000/api/recipes', config)
        setAllRecipes(recipesRes.data.filter(r => r.isPublic))

        if (id) {
          const eventRes = await axios.get(`http://localhost:5000/api/events/${id}`, config)
          const event = eventRes.data
          setForm({
            title: event.title || '',
            description: event.description || '',
            dateTime: event.dateTime ? new Date(event.dateTime).toISOString().slice(0, 16) : '',
            duration: event.duration || '',
            capacity: event.capacity || '',
            recipesIncluded: event.recipesIncluded?.map(r => typeof r === 'object' ? r._id : r) || [],
            status: event.status || eventStatusOptions[0],
          })
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleRecipeToggle = (recipeId) => {
    const current = form.recipesIncluded
    if (current.includes(recipeId)) {
      setForm({ ...form, recipesIncluded: current.filter(id => id !== recipeId) })
    } else {
      setForm({ ...form, recipesIncluded: [...current, recipeId] })
    }
  }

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
        recipesIncluded: form.recipesIncluded,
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

        {loading && !id && (
          <div className="mb-6 p-4 text-center text-secondary-light dark:text-secondary-dark font-medium">
             Loading resources...
          </div>
        )}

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
              <div className="space-y-4">
                <select
                  onChange={(e) => handleRecipeToggle(e.target.value)}
                  value=""
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  <option value="" disabled>Choose a public recipe to add...</option>
                  {allRecipes
                    .filter(r => !form.recipesIncluded.includes(r._id))
                    .map(recipe => (
                      <option key={recipe._id} value={recipe._id}>{recipe.title}</option>
                    ))
                  }
                </select>
                
                {form.recipesIncluded.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {allRecipes
                      .filter(r => form.recipesIncluded.includes(r._id))
                      .map(recipe => (
                        <div key={recipe._id} className="flex items-center gap-2 rounded-full bg-surface-light dark:bg-surface-dark border border-secondary-light dark:border-secondary-dark px-4 py-2 text-sm">
                          <span className="text-text-light dark:text-text-dark font-medium">{recipe.title}</span>
                          <button
                            type="button"
                            onClick={() => handleRecipeToggle(recipe._id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    }
                  </div>
                )}
                {form.recipesIncluded.length === 0 && (
                  <p className="text-sm text-secondary-light dark:text-secondary-dark italic">No recipes selected yet.</p>
                )}
              </div>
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