import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'



const INVITE_STATUS_STYLES = {
  Attending: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  'Not Attending': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
}

function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const [invites, setInvites] = useState([])
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteError, setInviteError] = useState('')
  const [inviteSuccess, setInviteSuccess] = useState('')
  const [sendingInvite, setSendingInvite] = useState(false)

  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  const fetchInvites = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/invites/event/${id}`, { headers: authHeader })
      setInvites(res.data)
    } catch (err) {
      console.error('Failed to load invites:', err)
    }
  }

  const handleSendInvite = async (e) => {
    e.preventDefault()
    setInviteError('')
    setInviteSuccess('')
    if (!inviteEmail) { setInviteError('Email is required'); return }
    setSendingInvite(true)
    try {
      await axios.post('http://localhost:5000/api/invites', { eventID: id, guestEmail: inviteEmail }, { headers: authHeader })
      setInviteSuccess(`Invite sent to ${inviteEmail}`)
      setInviteEmail('')
      fetchInvites()
    } catch (err) {
      setInviteError(err.response?.data?.message || 'Failed to send invite')
    } finally {
      setSendingInvite(false)
    }
  }

  const handleRemoveInvite = async (inviteId) => {
    if (!window.confirm('Remove this invite?')) return
    try {
      await axios.delete(`http://localhost:5000/api/invites/${inviteId}`, { headers: authHeader })
      fetchInvites()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove invite')
    }
  }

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
    fetchInvites()
  }, [id, currentUser.id])

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Status', 'Plus One', 'Invited By', 'Diet Notes']
    const rows = []

    invites.forEach(inv => {
      // Main Guest
      rows.push([
        `"${inv.guestID?.name || 'Unknown'}"`,
        `"${inv.guestID?.email || 'N/A'}"`,
        `"${inv.status}"`,
        `"${inv.plusOne ? 'Yes' : 'No'}"`,
        `"${inv.invitedBy?.name || 'Organizer'}"`,
        `"${inv.dietNotes || ''}"`
      ])

      // Anonymous Plus One if it exists and no explicit invite exists
      const hasExplicit = invites.some(other => other.invitedBy?._id === inv.guestID?._id)
      if (inv.plusOne && inv.status === 'Attending' && !hasExplicit) {
        rows.push([
          `"+1 Guest of ${inv.guestID?.name}"`,
          '"N/A"',
          `"${inv.plusOneCheckedIn ? 'Checked In' : 'Confirmed'}"`,
          '"N/A"',
          `"${inv.guestID?.name}"`,
          '""'
        ])
      }
    })

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `GuestList_${event.title.replace(/\s+/g, '_')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportPDF = () => {
    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(20)
    doc.text(`Guest List: ${event.title}`, 14, 22)
    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`Date: ${new Date(event.dateTime).toLocaleString()}`, 14, 30)
    doc.text(`Organizer: ${getOrganizerLabel(event.organizerID?._id || event.organizerID)}`, 14, 35)

    // Guest Table
    const tableHeaders = [['Name', 'Email', 'Status', 'Connection', 'Diet Notes']]
    const tableData = []

    invites.forEach(inv => {
      // Main Guest
      tableData.push([
        inv.guestID?.name || 'Unknown',
        inv.guestID?.email || 'N/A',
        inv.status,
        inv.invitedBy ? `Guest of ${inv.invitedBy.name}` : 'Primary',
        inv.dietNotes || '-'
      ])

      // Anonymous Plus One
      const hasExplicit = invites.some(other => other.invitedBy?._id === inv.guestID?._id)
      if (inv.plusOne && inv.status === 'Attending' && !hasExplicit) {
        tableData.push([
          `[Guest] of ${inv.guestID?.name}`,
          'N/A',
          inv.plusOneCheckedIn ? 'Checked In' : 'Confirmed',
          'Plus One',
          '-'
        ])
      }
    })

    autoTable(doc, {
      startY: 45,
      head: tableHeaders,
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [74, 222, 128] }, // Match your primary green
    })


    // Diet Summary / Recipe Section
    const finalY = doc.lastAutoTable.finalY || 45
    doc.setFontSize(16)
    doc.setTextColor(0)
    doc.text('Diet & Recipe Summary', 14, finalY + 15)
    
    doc.setFontSize(11)
    if (event.recipesIncluded?.length > 0) {
      event.recipesIncluded.forEach((recipe, i) => {
        const yPos = finalY + 25 + (i * 10)
        doc.text(`• ${recipe.title} (${recipe.cuisine || 'International'})`, 14, yPos)
      })
    } else {
      doc.text('No specific recipes listed.', 14, finalY + 25)
    }

    doc.save(`EventReport_${event.title.replace(/\s+/g, '_')}.pdf`)
  }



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
                <button
                  onClick={handleExportPDF}
                  className="rounded-full border-2 border-primary-light dark:border-primary-dark px-5 py-3 text-sm font-semibold text-primary-light dark:text-primary-dark hover:bg-primary-light/10 transition flex items-center gap-2"
                >
                  <span>📄</span> Export PDF
                </button>
                <button
                  onClick={handleExportCSV}
                  className="rounded-full border-2 border-secondary-light dark:border-secondary-dark px-5 py-3 text-sm font-semibold text-secondary-light dark:text-secondary-dark hover:bg-secondary-light/10 transition flex items-center gap-2"
                >
                  <span>📊</span> Export CSV
                </button>
                <Link
                  to={`/events/${id}/checkin`}
                  className="rounded-full bg-accent-light dark:bg-accent-dark px-5 py-3 text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-90 transition"
                >
                  Check-In
                </Link>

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

              {/* Invite Management — visible to organizer only */}
              {event?.organizerID?._id === currentUser.id && (
                <div className="rounded-3xl bg-surface-light dark:bg-surface-dark p-6 space-y-4">
                  <h3 className="text-2xl font-semibold text-text-light dark:text-text-dark">Guest Invites</h3>

                  {/* Send Invite Form */}
                  <form onSubmit={handleSendInvite} className="flex gap-3">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="flex-1 rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-2 text-sm text-text-light dark:text-text-dark focus:outline-none focus:border-primary-light dark:focus:border-primary-dark transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={sendingInvite}
                      className="px-5 py-2 rounded-full bg-primary-light dark:bg-primary-dark text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-90 disabled:opacity-50 transition flex-shrink-0"
                    >
                      {sendingInvite ? 'Sending...' : 'Send Invite'}
                    </button>
                  </form>

                  {inviteError && <p className="text-sm text-red-500">{inviteError}</p>}
                  {inviteSuccess && <p className="text-sm text-green-500">{inviteSuccess}</p>}

                  {/* Invite List */}
                  {invites.length === 0 ? (
                    <p className="text-secondary-light dark:text-secondary-dark text-sm">No invites sent yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {invites.map((invite) => (
                        <div
                          key={invite._id}
                          className="flex items-center justify-between rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3"
                        >
                          <div>
                            <div className="flex items-center gap-3">
                              <div>
                                <p className="text-sm font-medium text-text-light dark:text-text-dark">
                                  {invite.guestID?.name || 'Unknown'}
                                </p>
                                <p className="text-xs text-secondary-light dark:text-secondary-dark">
                                  {invite.guestID?.email}
                                </p>
                              </div>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${INVITE_STATUS_STYLES[invite.status] || INVITE_STATUS_STYLES.Pending}`}>
                                {invite.status}
                              </span>
                              {invite.plusOne && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">+1</span>
                              )}
                              {invite.invitedBy && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
                                  Guest of {invite.invitedBy.name}
                                </span>
                              )}
                            </div>
                            {invite.dietNotes && (
                              <p className="mt-2 text-xs text-secondary-light dark:text-secondary-dark italic">
                                Note: {invite.dietNotes}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => handleRemoveInvite(invite._id)}
                            className="text-xs px-3 py-1 rounded-full bg-red-500 text-white hover:opacity-90 transition flex-shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default EventDetail
