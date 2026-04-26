import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

const STATUS_STYLES = {
  Attending: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  'Not Attending': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
}

function GuestsList() {
  const [myInvites, setMyInvites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [respondingId, setRespondingId] = useState(null)
  const [respondStatus, setRespondStatus] = useState('')
  const [respondNotes, setRespondNotes] = useState('')
  const [respondPlusOne, setRespondPlusOne] = useState(false)
  const [plusOneEmail, setPlusOneEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  const fetchInvites = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await axios.get('http://localhost:5000/api/invites/user', { headers: authHeader })
      setMyInvites(res.data)
    } catch (err) {
      setError('Failed to load invites')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInvites() }, [])

  const openRespond = (invite) => {
    setRespondingId(invite._id)
    setRespondStatus(invite.status)
    setRespondNotes(invite.dietNotes || '')
    setRespondPlusOne(invite.plusOne || false)
    setPlusOneEmail('')
  }

  const closeRespond = () => {
    setRespondingId(null)
    setPlusOneEmail('')
  }

  const handleRespond = async (inviteId) => {
    setSubmitting(true)
    try {
      const invite = myInvites.find(i => i._id === inviteId);
      if (respondPlusOne && !invite?.plusOnePaid) {
        if (!plusOneEmail) {
          alert('Please enter an email for your +1');
          setSubmitting(false);
          return;
        }
        // Redirect to Stripe checkout for +1
        const res = await axios.post(`http://localhost:5000/api/invites/${inviteId}/checkout`, { plusOneEmail }, { headers: authHeader })
        if (res.data.url) {
          window.location.href = res.data.url;
          return;
        }
      } else {
        // Normal RSVP update
        await axios.put(
          `http://localhost:5000/api/invites/${inviteId}`,
          { status: respondStatus, dietNotes: respondNotes }, // plusOne is omitted as it requires payment
          { headers: authHeader }
        )
        closeRespond()
        fetchInvites()
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process request')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (inviteId) => {
    if (!window.confirm('Remove this invite?')) return
    try {
      await axios.delete(`http://localhost:5000/api/invites/${inviteId}`, { headers: authHeader })
      fetchInvites()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete invite')
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-5xl px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">My Invites</h1>
            <p className="mt-1 text-secondary-light dark:text-secondary-dark">All event invitations you have received.</p>
          </div>
          <Link
            to="/guests/new"
            className="inline-flex items-center rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition"
          >
            + Send Invite
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-16 text-secondary-light dark:text-secondary-dark">Loading invites...</div>
        ) : error ? (
          <div className="text-center py-16 text-red-500">{error}</div>
        ) : myInvites.length === 0 ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark p-12 text-center">
            <p className="text-secondary-light dark:text-secondary-dark text-lg">You haven't received any invites yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {myInvites.map((invite) => (
              <div
                key={invite._id}
                className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition-colors"
              >
                {/* Invite Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-text-light dark:text-text-dark">
                      {invite.eventID?.title || 'Unknown Event'}
                    </h2>
                    <p className="mt-1 text-sm text-secondary-light dark:text-secondary-dark">
                      {invite.eventID?.dateTime
                        ? new Date(invite.eventID.dateTime).toLocaleString()
                        : 'Date unknown'}
                    </p>
                    {invite.dietNotes && (
                      <p className="mt-2 text-sm text-secondary-light dark:text-secondary-dark">
                        <span className="font-medium text-text-light dark:text-text-dark">Diet notes:</span> {invite.dietNotes}
                      </p>
                    )}
                    <div className="flex gap-2 mt-3 flex-wrap text-xs">
                      <span className={`px-3 py-1 rounded-full font-medium ${STATUS_STYLES[invite.status] || STATUS_STYLES.Pending}`}>
                        {invite.status}
                      </span>
                      {invite.plusOne && (
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-medium">
                          +1 Guest
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => openRespond(invite)}
                      className="px-4 py-2 rounded-full text-sm font-semibold border border-secondary-light dark:border-secondary-dark text-text-light dark:text-text-dark hover:opacity-80 transition"
                    >
                      Respond
                    </button>
                    <button
                      onClick={() => handleDelete(invite._id)}
                      className="px-4 py-2 rounded-full text-sm font-semibold bg-red-500 text-white hover:opacity-90 transition"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Inline Respond Form */}
                {respondingId === invite._id && (
                  <div className="mt-6 pt-6 border-t border-secondary-light dark:border-secondary-dark space-y-4">
                    <h3 className="text-base font-semibold text-text-light dark:text-text-dark">Update your response</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-1">Status</label>
                        <select
                          value={respondStatus}
                          onChange={(e) => setRespondStatus(e.target.value)}
                          className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-2 text-sm text-text-light dark:text-text-dark focus:outline-none focus:border-primary-light dark:focus:border-primary-dark transition-colors"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Attending">Attending</option>
                          <option value="Not Attending">Not Attending</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-1">Diet Notes</label>
                        <input
                          value={respondNotes}
                          onChange={(e) => setRespondNotes(e.target.value)}
                          placeholder="Any dietary requirements..."
                          className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-2 text-sm text-text-light dark:text-text-dark focus:outline-none focus:border-primary-light dark:focus:border-primary-dark transition-colors"
                        />
                      </div>
                      <div className="flex flex-col justify-end pb-1 space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-text-light dark:text-text-dark">
                          <input
                            type="checkbox"
                            checked={respondPlusOne}
                            onChange={(e) => setRespondPlusOne(e.target.checked)}
                            className="w-4 h-4 accent-primary-light dark:accent-primary-dark"
                            disabled={invite.plusOnePaid}
                          />
                          Bringing a +1 {invite.plusOnePaid ? '(Paid)' : ''}
                        </label>
                        {respondPlusOne && !invite.plusOnePaid && (
                          <input
                            type="email"
                            value={plusOneEmail}
                            onChange={(e) => setPlusOneEmail(e.target.value)}
                            placeholder="+1 Guest Email"
                            className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-2 text-sm text-text-light dark:text-text-dark focus:outline-none focus:border-primary-light dark:focus:border-primary-dark transition-colors mt-2"
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleRespond(invite._id)}
                        disabled={submitting}
                        className="px-5 py-2 rounded-full text-sm font-semibold bg-primary-light dark:bg-primary-dark text-text-light dark:text-text-dark hover:opacity-90 disabled:opacity-50 transition"
                      >
                        {submitting ? 'Saving...' : 'Save Response'}
                      </button>
                      <button
                        onClick={closeRespond}
                        className="px-5 py-2 rounded-full text-sm font-semibold border border-secondary-light dark:border-secondary-dark text-text-light dark:text-text-dark hover:opacity-80 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default GuestsList