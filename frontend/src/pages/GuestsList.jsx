import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function GuestsList() {
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchGuests = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/guests', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        setGuests(response.data)
      } catch (err) {
        setError('Failed to load guest invites')
        console.error('Error fetching guests:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchGuests()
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
          {loading ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">Loading guest invites...</p>
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-8">
              <p className="text-red-500">{error}</p>
            </div>
          ) : guests.length === 0 ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">No guest invites yet. Create your first event to invite guests!</p>
            </div>
          ) : (
            guests.map((guest) => (
              <div key={guest._id} className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
                <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-2">
                  {guest.guestID?.name || 'Unknown Guest'}
                </h2>
                <p className="text-secondary-light dark:text-secondary-dark mb-2">
                  Event: {guest.eventID?.title || 'Unknown Event'}
                </p>
                <p className="text-secondary-light dark:text-secondary-dark mb-4">
                  Invited by: {guest.invitedBy?.name || 'You'}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-secondary-light dark:text-secondary-dark">
                  <span className={`px-2 py-1 rounded-full ${
                    guest.status === 'Attending' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    guest.status === 'Not Attending' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {guest.status}
                  </span>
                  <span>Plus one: {guest.plusOne ? 'Yes' : 'No'}</span>
                  {guest.dietNotes && <span>Diet notes: {guest.dietNotes}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default GuestsList