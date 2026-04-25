import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navigation from './Navigation'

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
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">Guest Invites</h1>
          <Link
            to="/guests/new"
            className="inline-flex items-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Add Guest Invite
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guests.map((guest) => (
            <div key={guest.id} className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">{guest.guestID}</h2>
              <p className="text-slate-600 mb-4">Event: {guest.eventID}</p>
              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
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