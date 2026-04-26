import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const [organizerName, setOrganizerName] = useState('')

  const getOrganizerLabel = (organizerID) => {
    if (!organizerID) return 'Organizer unknown'
    if (organizerName) return organizerName
    if (organizerID === currentUser.id) return 'You'
    return `User ${organizerID}`
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      const token = localStorage.getItem('token')
      await axios.delete(`http://localhost:5000/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      navigate('/events')
    } catch (err) {
      console.error('Error deleting event:', err)
      alert('Failed to delete event')
    }
  }

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get(`http://localhost:5000/api/events/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const eventData = response.data
        setEvent(eventData)

        const organizerID = typeof eventData.organizerID === 'object' ? eventData.organizerID._id : eventData.organizerID
        if (organizerID && organizerID !== currentUser.id) {
          try {
            const organizerRes = await axios.get(`http://localhost:5000/api/users/id/${organizerID}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
            setOrganizerName(organizerRes.data?.name || '')
          } catch (orgErr) {
            console.warn('Unable to fetch organizer name:', orgErr)
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load event details')
        console.error('Error fetching event detail:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [id, currentUser.id])

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Event Details</h1>
            <p className="text-secondary-light dark:text-secondary-dark">View the full event information below.</p>
          </div>
          <div className="flex items-center gap-3">
            {event?.organizerID?._id === currentUser.id && (
              <>
                <Link
                  to={`/events/${id}/edit`}
                  className="rounded-full border border-secondary-light dark:border-secondary-dark px-5 py-3 text-sm font-semibold text-text-light dark:text-text-dark hover:bg-surface-light dark:hover:bg-surface-dark transition"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="rounded-full bg-red-500 px-5 py-3 text-sm font-semibold text-white hover:opacity-90 transition"
                >
                  Delete
                </button>
              </>
            )}
            <Link
              to="/events"
              className="rounded-full bg-primary-light dark:bg-primary-dark px-5 py-3 text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-90 transition"
            >
              Back to Events
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-10 text-center">
            <p className="text-secondary-light dark:text-secondary-dark">Loading event...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-red-500 bg-red-50 dark:bg-red-900/20 p-8 text-center">
            <p className="text-red-600 dark:text-red-300">{error}</p>
          </div>
        ) : event ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-4xl font-semibold text-text-light dark:text-text-dark">{event.title}</h2>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    event.status === 'Upcoming' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    event.status === 'Active' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                    event.status === 'Ended' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' :
                    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {event.status}
                  </span>
                </div>
                <p className="mt-3 text-lg text-secondary-light dark:text-secondary-dark">{event.description || 'No description provided.'}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-xl font-semibold text-text-light dark:text-text-dark">Details</h3>
                  <p className="text-secondary-light dark:text-secondary-dark">Organizer: <span className="font-semibold text-text-light dark:text-text-dark">{getOrganizerLabel(typeof event.organizerID === 'object' ? event.organizerID._id : event.organizerID)}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Date & Time: <span className="font-semibold text-text-light dark:text-text-dark">{new Date(event.dateTime).toLocaleString()}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Duration: <span className="font-semibold text-text-light dark:text-text-dark">{event.duration} minutes</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Capacity: <span className="font-semibold text-text-light dark:text-text-dark">{event.capacity} guests</span></p>
                </div>
                <div className="space-y-3 rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-xl font-semibold text-text-light dark:text-text-dark">Meta</h3>
                  <p className="text-secondary-light dark:text-secondary-dark">Created At: <span className="font-semibold text-text-light dark:text-text-dark">{new Date(event.createdAt).toLocaleDateString()}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Updated At: <span className="font-semibold text-text-light dark:text-text-dark">{new Date(event.updatedAt).toLocaleDateString()}</span></p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-2xl font-semibold text-text-light dark:text-text-dark mb-4">Recipes Included</h3>
                  {event.recipesIncluded?.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      {event.recipesIncluded.map((recipe, index) => (
                        <div key={index} className="rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-4">
                          <span className="font-semibold text-text-light dark:text-text-dark">{recipe.title}</span>
                          {recipe.description && (
                            <p className="mt-1 text-sm text-secondary-light dark:text-secondary-dark">{recipe.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary-light dark:text-secondary-dark">No recipes included in this event.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default EventDetail
