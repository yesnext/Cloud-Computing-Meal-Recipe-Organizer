import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function EventsList() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [organizerNames, setOrganizerNames] = useState({})
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const getOrganizerLabel = (organizerID) => {
    if (!organizerID) return 'Organizer unknown'
    const id = typeof organizerID === 'object' ? organizerID._id?.toString() || organizerID.toString() : organizerID.toString()
    if (id === currentUser.id) return 'You'
    return organizerNames[id] || `User ${id}`
  }

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/events', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const fetchedEvents = response.data
        setEvents(fetchedEvents)

        const organizerIds = [
          ...new Set(
            fetchedEvents
              .map((event) => {
                const id = typeof event.organizerID === 'object' ? event.organizerID._id?.toString() || event.organizerID.toString() : event.organizerID
                return id
              })
              .filter((id) => id && id !== currentUser.id),
          ),
        ]

        const organizerNamesMap = {}
        await Promise.all(
          organizerIds.map(async (organizerID) => {
            if (organizerNames[organizerID]) return
            try {
              const organizerRes = await axios.get(`http://localhost:5000/api/users/id/${organizerID}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              })
              organizerNamesMap[organizerID] = organizerRes.data?.name || `User ${organizerID}`
            } catch (err) {
              organizerNamesMap[organizerID] = `User ${organizerID}`
            }
          }),
        )

        if (Object.keys(organizerNamesMap).length > 0) {
          setOrganizerNames((prev) => ({ ...prev, ...organizerNamesMap }))
        }
      } catch (err) {
        setError('Failed to load events')
        console.error('Error fetching events:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Events</h1>
          <Link
            to="/events/new"
            className="inline-flex items-center rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition"
          >
            Add Event
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">Loading events...</p>
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-8">
              <p className="text-red-500">{error}</p>
            </div>
          ) : events.length === 0 ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">No events yet. Create your first event!</p>
            </div>
          ) : (
            events.map((event) => (
              <Link to={`/events/${event._id}`} key={event._id} className="block group">
                <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-all group-hover:-translate-y-1 group-hover:shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                  <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-2 group-hover:text-primary-light dark:group-hover:text-primary-dark transition-colors">{event.title}</h2>
                  <p className="text-secondary-light dark:text-secondary-dark mb-4">{event.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-secondary-light dark:text-secondary-dark items-center">
                    <span>{new Date(event.dateTime).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{event.duration} min</span>
                    <span>•</span>
                    <span>{event.capacity} guests</span>
                    <span className={`ml-auto px-2 py-1 rounded-full ${
                      event.status === 'Upcoming' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      event.status === 'Active' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                      event.status === 'Ended' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' :
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                  <p className="mt-4 text-xs text-secondary-light dark:text-secondary-dark">Organized by: {getOrganizerLabel(event.organizerID)}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default EventsList