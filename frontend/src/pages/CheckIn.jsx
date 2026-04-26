import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function CheckIn() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [invites, setInvites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchCheckInData = async () => {
    try {
      const token = localStorage.getItem('token')
      const [eventRes, invitesRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/events/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`http://localhost:5000/api/invites/event/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])
      setEvent(eventRes.data)
      setInvites(invitesRes.data)
    } catch (err) {
      setError('Unable to load check-in data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCheckInData()
  }, [id])

  const toggleCheckIn = async (inviteID, type = 'main') => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.patch(
        `http://localhost:5000/api/invites/${inviteID}/checkin?type=${type}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      // Update local state
      setInvites(invites.map(inv => 
        inv._id === inviteID ? { 
          ...inv, 
          checkedIn: response.data.data.checkedIn,
          plusOneCheckedIn: response.data.data.plusOneCheckedIn 
        } : inv
      ))
    } catch (err) {
      alert('Failed to update check-in status')
    }
  }


  const filteredInvites = invites.filter(inv => 
    inv.guestID?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.guestID?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const attendingCount = invites.reduce((sum, inv) => {
    if (inv.status !== 'Attending') return sum
    let count = 1
    // Add anonymous plus-one ONLY if no explicit invite exists for that plus-one
    if (inv.plusOne && !invites.some(other => other.invitedBy?._id === inv.guestID?._id)) {
      count += 1
    }
    return sum + count
  }, 0)

  const checkedInCount = invites.reduce((sum, inv) => {
    let count = inv.checkedIn ? 1 : 0
    // Add anonymous plus-one check-in ONLY if it's the anonymous guest
    if (inv.plusOneCheckedIn && !invites.some(other => other.invitedBy?._id === inv.guestID?._id)) {
      count += 1
    }
    return sum + count
  }, 0)
  
  const totalCount = invites.length



  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Guest Check-In</h1>
            {event && <p className="text-secondary-light dark:text-secondary-dark">{event.title}</p>}
          </div>
          <Link
            to={`/events/${id}`}
            className="rounded-full border border-secondary-light dark:border-secondary-dark px-5 py-2 text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-80 transition"
          >
            Back to Event
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-secondary-light dark:text-secondary-dark">Loading guest list...</div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500 bg-red-50 dark:bg-red-900/20 p-6 text-center text-red-600 dark:text-red-300">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Progress Summary */}
            <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-soft">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-text-light dark:text-text-dark">Attendance Progress</h2>
                <span className="text-2xl font-bold text-primary-light dark:text-primary-dark">
                  {checkedInCount} / {attendingCount || totalCount}
                </span>
              </div>
              <div className="h-4 w-full rounded-full bg-secondary-light/20 dark:bg-secondary-dark/20 overflow-hidden">
                <div 
                  className="h-full bg-primary-light dark:bg-primary-dark transition-all duration-500" 
                  style={{ width: `${(checkedInCount / (attendingCount || totalCount || 1)) * 100}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-secondary-light dark:text-secondary-dark text-center">
                {checkedInCount} guests checked in of {attendingCount || totalCount} expected attendees.
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search guests by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-6 py-4 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors shadow-sm"
              />
            </div>

            {/* Guest List */}
            <div className="grid gap-4">
              {filteredInvites.length > 0 ? (
                filteredInvites.map((invite) => (
                  <div 
                    key={invite._id}
                    className="rounded-[2rem] border border-secondary-light/20 dark:border-secondary-dark/20 bg-background-light dark:bg-background-dark p-6 shadow-sm transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-text-light dark:text-text-dark">{invite.guestID?.name || 'Unknown Guest'}</h3>
                        <p className="text-sm text-secondary-light dark:text-secondary-dark">{invite.guestID?.email}</p>
                        <div className="flex gap-2 mt-2">
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${invite.status === 'Attending' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                            {invite.status}
                          </span>
                          {invite.plusOne && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                              +1 Guest
                            </span>
                          )}
                          {invite.invitedBy && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                              Guest of {invite.invitedBy.name}
                            </span>
                          )}
                        </div>

                        {invite.dietNotes && (
                          <p className="mt-3 text-xs text-secondary-light dark:text-secondary-dark italic bg-secondary-light/5 dark:bg-secondary-dark/5 p-3 rounded-2xl border border-secondary-light/10 dark:border-secondary-dark/10">
                            Dietary Note: {invite.dietNotes}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => toggleCheckIn(invite._id, 'main')}
                        className={`rounded-2xl px-6 py-3 text-sm font-bold transition-all ${
                          invite.checkedIn 
                            ? 'bg-primary-light dark:bg-primary-dark text-text-light dark:text-text-dark' 
                            : 'border-2 border-primary-light dark:border-primary-dark text-primary-light dark:text-primary-dark hover:bg-primary-light/10'
                        }`}
                      >
                        {invite.checkedIn ? 'Checked In' : 'Check In'}
                      </button>
                    </div>

                    {invite.plusOne && invite.status === 'Attending' && !invites.some(inv => inv.invitedBy?._id === invite.guestID?._id) && (
                      <div className="mt-6 pt-6 border-t border-secondary-light/10 dark:border-secondary-dark/10 flex items-center justify-between">
                        <div className="flex items-center gap-4">

                          <div className="w-10 h-10 rounded-2xl bg-secondary-light/10 dark:bg-secondary-dark/10 flex items-center justify-center">
                            <span className="text-lg">👤</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-text-light dark:text-text-dark">+1 Guest of {invite.guestID?.name}</p>
                            <p className="text-xs text-secondary-light dark:text-secondary-dark">Guest Attendee</p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleCheckIn(invite._id, 'plusOne')}
                          className={`rounded-2xl px-5 py-2 text-xs font-bold transition-all ${
                            invite.plusOneCheckedIn 
                              ? 'bg-primary-light dark:bg-primary-dark text-text-light dark:text-text-dark' 
                              : 'border-2 border-primary-light dark:border-primary-dark text-primary-light dark:text-primary-dark hover:bg-primary-light/10'
                          }`}
                        >
                          {invite.plusOneCheckedIn ? 'Checked In' : 'Check In'}
                        </button>
                      </div>
                    )}
                  </div>

                ))
              ) : (
                <div className="text-center py-12 text-secondary-light dark:text-secondary-dark bg-surface-light dark:bg-surface-dark rounded-3xl">
                  No guests found matching your search.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CheckIn
