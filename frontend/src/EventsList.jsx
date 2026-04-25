import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navigation from './Navigation'

const mockEvents = [
  {
    id: 1,
    title: 'Friday Feast',
    description: 'Community meal with seasonal Mediterranean recipes.',
    dateTime: '2026-05-02T18:30',
    duration: '180',
    capacity: '24',
    recipesIncluded: 'Lemon Herb Salmon, Couscous Salad',
    status: 'Upcoming',
    organizerID: 'Amina Saleh',
  },
]

function EventsList() {
  const [events, setEvents] = useState(mockEvents)

  useEffect(() => {
    // fetch('/api/events').then(res => res.json()).then(setEvents)
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">Events</h1>
          <Link
            to="/events/new"
            className="inline-flex items-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Add Event
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <div key={event.id} className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">{event.title}</h2>
              <p className="text-slate-600 mb-4">{event.description}</p>
              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                <span>{event.dateTime}</span>
                <span>{event.duration} min</span>
                <span>{event.capacity} guests</span>
                <span>{event.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EventsList