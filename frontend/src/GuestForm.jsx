import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navigation from './Navigation'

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

function GuestForm() {
  const [form, setForm] = useState(defaultGuest)
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Submitting guest:', form)
    navigate('/guests')
  }

  const FormField = ({ label, children }) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">Add Guest Invite</h1>
          <p className="mt-2 text-slate-600">Send an invitation to a guest for an event.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Event ID">
                <input
                  value={form.eventID}
                  onChange={(e) => setForm({ ...form, eventID: e.target.value })}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </FormField>
              <FormField label="Guest ID">
                <input
                  value={form.guestID}
                  onChange={(e) => setForm({ ...form, guestID: e.target.value })}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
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
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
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
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </FormField>
            <FormField label="Diet notes">
              <textarea
                value={form.dietNotes}
                onChange={(e) => setForm({ ...form, dietNotes: e.target.value })}
                rows="3"
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </FormField>
            <FormField label="Invited by">
              <input
                value={form.invitedBy}
                onChange={(e) => setForm({ ...form, invitedBy: e.target.value })}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </FormField>
            <FormField label="Sent at">
              <input
                type="datetime-local"
                value={form.sentAt}
                onChange={(e) => setForm({ ...form, sentAt: e.target.value })}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </FormField>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              Send Invite
            </button>
            <button
              type="button"
              onClick={() => navigate('/guests')}
              className="inline-flex rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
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