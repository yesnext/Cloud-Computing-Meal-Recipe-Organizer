import { useEffect, useState } from 'react'
import axios from 'axios'
import Navigation from '../components/Navigation'

function Home() {
  const [recipes, setRecipes] = useState([])
  const [events, setEvents] = useState([])
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [guestDataAvailable, setGuestDataAvailable] = useState(true)

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')
    setGuestDataAvailable(true)

    const token = localStorage.getItem('token')
    const headers = token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}

    try {
      const [recipesRes, eventsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/recipes', { headers }),
        axios.get('http://localhost:5000/api/events', { headers }),
      ])

      setRecipes(recipesRes.data || [])
      setEvents(eventsRes.data || [])

      try {
        const guestsRes = await axios.get('http://localhost:5000/api/guests', { headers })
        setGuests(guestsRes.data || [])
        setGuestDataAvailable(true)
      } catch (guestErr) {
        console.warn('Guest analytics unavailable:', guestErr)
        setGuests([])
        setGuestDataAvailable(false)
      }
    } catch (err) {
      console.error('Dashboard load error:', err)
      setError('Unable to load dashboard analytics. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const totalRecipes = recipes.length
  const totalEvents = events.length
  const totalGuests = guests.length
  const attendingGuests = guests.reduce(
    (count, guest) => count + (guest.status === 'Attending' ? 1 + (guest.plusOne ? 1 : 0) : 0),
    0,
  )
  const totalCapacity = events.reduce((sum, event) => sum + (event.capacity || 0), 0)
  const capacityUtilization = totalCapacity
    ? Math.round((attendingGuests / totalCapacity) * 100)
    : 0

  const eventStatusCounts = events.reduce((counts, event) => {
    const status = event.status || 'Unknown'
    counts[status] = (counts[status] || 0) + 1
    return counts
  }, {})

  const cuisineBreakdown = recipes.reduce((counts, recipe) => {
    const cuisine = recipe.cuisine || 'Other'
    counts[cuisine] = (counts[cuisine] || 0) + 1
    return counts
  }, {})

  const dietNotesCount = guests.filter((guest) => guest.dietNotes && guest.dietNotes.trim()).length
  const plusOneCount = guests.filter((guest) => guest.plusOne).length

  const summaryCards = [
    { label: 'Total Recipes', value: totalRecipes },
    { label: 'Total Events', value: totalEvents },
    { label: 'Total Guest Invites', value: totalGuests },
    { label: 'Attending Guests', value: attendingGuests },
  ]

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Dashboard</h1>
          <p className="mt-2 text-sm text-secondary-light dark:text-secondary-dark">
            Overview of your meal planning metrics, event capacity analytics, and recipe insights.
          </p>
        </div>

        {!guestDataAvailable && !loading && (
          <div className="rounded-3xl border border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-950/20 p-4 text-sm text-yellow-900 dark:text-yellow-100 mb-8">
            Guest analytics are unavailable because the backend guest endpoint is not exposed. Recipe and event analytics still work.
          </div>
        )}

        {loading ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 text-center text-secondary-light dark:text-secondary-dark">
            Loading dashboard analytics...
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/20 p-8 text-red-700 dark:text-red-200">
            {error}
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 mb-8">
              {summaryCards.map((card) => (
                <div key={card.label} className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
                  <p className="text-sm text-secondary-light dark:text-secondary-dark uppercase tracking-[0.2em]">{card.label}</p>
                  <p className="mt-4 text-4xl font-semibold text-text-light dark:text-text-dark">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2 mb-8">
              <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
                <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-4">Capacity Utilization</h2>
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <div className="h-4 w-full rounded-full bg-secondary-light dark:bg-secondary-dark overflow-hidden">
                      <div className="h-full rounded-full bg-primary-light dark:bg-primary-dark" style={{ width: `${Math.min(capacityUtilization, 100)}%` }} />
                    </div>
                    <p className="mt-4 text-3xl font-semibold text-text-light dark:text-text-dark">{capacityUtilization}%</p>
                    <p className="text-sm text-secondary-light dark:text-secondary-dark mt-1">
                      {attendingGuests} attending of {totalCapacity} total capacity
                    </p>
                  </div>
                  <div className="rounded-3xl bg-secondary-light/80 dark:bg-secondary-dark/80 p-4 text-center">
                    <p className="text-sm text-secondary-dark dark:text-secondary-light">Avg. Event Capacity</p>
                    <p className="mt-2 text-2xl font-semibold text-text-light dark:text-text-dark">
                      {totalEvents ? Math.round(totalCapacity / totalEvents) : 0}
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {Object.entries(eventStatusCounts).map(([status, count]) => (
                    <div key={status} className="rounded-3xl bg-secondary-light/80 dark:bg-secondary-dark/80 p-3 text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-secondary-dark dark:text-secondary-light">{status}</p>
                      <p className="mt-2 text-xl font-semibold text-text-light dark:text-text-dark">{count}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
                <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-4">Dietary Summary</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-secondary-light/80 dark:bg-secondary-dark/80 p-4">
                    <p className="text-sm text-secondary-dark dark:text-secondary-light">Guests with Diet Notes</p>
                    <p className="mt-2 text-3xl font-semibold text-text-light dark:text-text-dark">{dietNotesCount}</p>
                  </div>
                  <div className="rounded-3xl bg-secondary-light/80 dark:bg-secondary-dark/80 p-4">
                    <p className="text-sm text-secondary-dark dark:text-secondary-light">Plus Ones Invited</p>
                    <p className="mt-2 text-3xl font-semibold text-text-light dark:text-text-dark">{plusOneCount}</p>
                  </div>
                </div>
                <div className="mt-6">
                  <p className="text-sm text-secondary-light dark:text-secondary-dark uppercase tracking-[0.2em]">Top Cuisines</p>
                  <div className="mt-4 space-y-3">
                    {Object.entries(cuisineBreakdown)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 5)
                      .map(([cuisine, count]) => (
                        <div key={cuisine} className="flex items-center justify-between rounded-3xl bg-secondary-light/80 dark:bg-secondary-dark/80 px-4 py-3">
                          <span className="text-sm text-text-light dark:text-text-dark">{cuisine}</span>
                          <span className="text-sm font-semibold text-text-light dark:text-text-dark">{count}</span>
                        </div>
                      ))}
                    {!recipes.length && (
                      <p className="text-sm text-secondary-light dark:text-secondary-dark">No recipe data yet to summarize.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Home
