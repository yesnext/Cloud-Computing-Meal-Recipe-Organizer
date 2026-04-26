import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navigation from '../components/Navigation'

const mockGuests = [
  {
    id: 1,
    eventID: 'Friday Feast',
    guestID: 'Ali123',
    status: 'Attending',
    dietSummary: 'Salmon, Couscous Salad',
    dietNotes: 'No peanuts',
    plusOne: 'No',
    invitedBy: '',
    sentAt: '2026-04-20T15:30',
  },
]

function GuestsList() {
  const [guests, setGuests] = useState(mockGuests)

  useEffect(() => {
    // fetch('/api/guests').then(res => res.json()).then(setGuests)
  }, [])

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Guest Invites</h1>
          <Link
            to="/guests/new"
            className="inline-flex items-center rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition"
          >
            Add Guest Invite
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guests.map((guest) => (
            <div key={guest.id} className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
              <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-2">{guest.guestID}</h2>
              <p className="text-secondary-light dark:text-secondary-dark mb-4">Event: {guest.eventID}</p>
              <div className="flex flex-wrap gap-2 text-xs text-secondary-light dark:text-secondary-dark">
                <span>{guest.status}</span>
                <span>Plus one: {guest.plusOne}</span>
                <span>Diet notes: {guest.dietNotes || 'None'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GuestsList