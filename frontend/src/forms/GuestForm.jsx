import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

const guestStatusOptions = ['Attending', 'Not Attending', 'Pending']
const yesNoOptions = ['Yes', 'No']

const defaultGuest = {
  eventID: '',
  guestID: '',
  status: guestStatusOptions[2],
  dietSummary: '',
  dietNotes: '',
  plusOne: yesNoOptions[1],
  invitedBy: '',
  sentAt: '',
}

const FormField = ({ label, children }) => (
  <label className="block text-sm font-medium text-text-light dark:text-text-dark">
    {label}
    <div className="mt-2">{children}</div>
  </label>
)

function GuestForm() {
  const [form, setForm] = useState(defaultGuest)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem('token')
      const guestData = {
        eventID: form.eventID,
        guestID: form.guestID,
        status: form.status,
        dietSummary: form.dietSummary ? [form.dietSummary] : [],
        dietNotes: form.dietNotes,
        plusOne: form.plusOne === 'Yes',
      }

      await axios.post('http://localhost:5000/api/guests', guestData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      navigate('/guests')
    } catch (err) {
      console.error('Error creating guest invite:', err)
      // You could add error state here
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Add Guest Invite</h1>
          <p className="mt-2 text-secondary-light dark:text-secondary-dark">Send an invitation to a guest for an event.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Event ID">
                <input
                  value={form.eventID}
                  onChange={(e) => setForm({ ...form, eventID: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
              <FormField label="Guest ID">
                <input
                  value={form.guestID}
                  onChange={(e) => setForm({ ...form, guestID: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  {guestStatusOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Plus one">
                <select
                  value={form.plusOne}
                  onChange={(e) => setForm({ ...form, plusOne: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  {yesNoOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <FormField label="Diet summary">
              <input
                value={form.dietSummary}
                onChange={(e) => setForm({ ...form, dietSummary: e.target.value })}
                placeholder="Recipes served to this person"
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
            <FormField label="Diet notes">
              <textarea
                value={form.dietNotes}
                onChange={(e) => setForm({ ...form, dietNotes: e.target.value })}
                rows="3"
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
            <FormField label="Invited by">
              <input
                value={form.invitedBy}
                onChange={(e) => setForm({ ...form, invitedBy: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
            <FormField label="Sent at">
              <input
                type="datetime-local"
                value={form.sentAt}
                onChange={(e) => setForm({ ...form, sentAt: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
              />
            </FormField>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="inline-flex rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition">
              Send Invite
            </button>
            <button
              type="button"
              onClick={() => navigate('/guests')}
              className="inline-flex rounded-full border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition hover:opacity-80"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GuestForm