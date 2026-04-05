import React, { useState } from 'react';
import { FiX, FiSend, FiCalendar, FiMapPin, FiUsers, FiInfo } from 'react-icons/fi';
import { useSubmitEventRequestMutation } from '../eventsApiSlice';

const EVENT_TYPES = [
  { value: 'hackathon', label: 'Hackathon', icon: '💻' },
  { value: 'seminar', label: 'Seminar', icon: '🎓' },
  { value: 'workshop', label: 'Workshop', icon: '🛠️' },
  { value: 'conference', label: 'Conference', icon: '🎤' },
  { value: 'meetup', label: 'Meetup', icon: '🤝' },
  { value: 'other', label: 'Other', icon: '📌' },
];

const EventRequestModal = ({ onClose }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'hackathon',
    proposed_start_date: '',
    proposed_end_date: '',
    proposed_location: '',
    proposed_city: '',
    proposed_country: '',
    expected_attendees: '',
    additional_notes: '',
  });

  const [submitRequest, { isLoading, isSuccess }] = useSubmitEventRequestMutation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.proposed_start_date || !form.proposed_end_date) return;

    try {
      await submitRequest({
        ...form,
        expected_attendees: form.expected_attendees ? parseInt(form.expected_attendees) : null,
      }).unwrap();
      setTimeout(() => onClose(), 2000);
    } catch (err) {
      console.error('Failed to submit event request:', err);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Request Submitted!</h3>
          <p className="text-slate-600 mb-6">
            Your event creation request has been submitted successfully. An admin will review it shortly.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5 flex items-center justify-between sticky top-0">
          <div>
            <h2 className="text-xl font-bold text-white">Request Event Creation</h2>
            <p className="text-violet-200 text-sm mt-0.5">
              Submit your event idea for admin review
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition p-1.5 rounded-lg hover:bg-white/10"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              Event Title <span className="text-red-400">*</span>
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Annual Tech Summit 2024"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
              required
            />
          </div>

          {/* Event Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
              Event Type <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {EVENT_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                    form.event_type === type.value
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="event_type"
                    value={type.value}
                    checked={form.event_type === type.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="text-lg">{type.icon}</span>
                  <span className="text-sm font-medium text-slate-700">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                <FiCalendar className="inline mr-1" size={12} />
                Start Date <span className="text-red-400">*</span>
              </label>
              <input
                type="datetime-local"
                name="proposed_start_date"
                value={form.proposed_start_date}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                <FiCalendar className="inline mr-1" size={12} />
                End Date <span className="text-red-400">*</span>
              </label>
              <input
                type="datetime-local"
                name="proposed_end_date"
                value={form.proposed_end_date}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
                required
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-3">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                <FiMapPin className="inline mr-1" size={12} />
                Venue/Location
              </label>
              <input
                name="proposed_location"
                value={form.proposed_location}
                onChange={handleChange}
                placeholder="e.g., Convention Center Hall A"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
              />
            </div>
            <div>
              <input
                name="proposed_city"
                value={form.proposed_city}
                onChange={handleChange}
                placeholder="City"
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
              />
            </div>
            <div>
              <input
                name="proposed_country"
                value={form.proposed_country}
                onChange={handleChange}
                placeholder="Country"
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                <FiUsers className="inline mr-1" size={12} />
                Expected Attendees
              </label>
              <input
                type="number"
                name="expected_attendees"
                value={form.expected_attendees}
                onChange={handleChange}
                placeholder="100"
                min="1"
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              Event Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe the event, its purpose, target audience, and key activities..."
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm resize-none"
            />
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              <FiInfo className="inline mr-1" size={12} />
              Additional Notes
            </label>
            <textarea
              name="additional_notes"
              value={form.additional_notes}
              onChange={handleChange}
              rows={2}
              placeholder="Any special requirements, sponsorship needs, or other important information..."
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition text-sm resize-none"
            />
          </div>

          {/* Info Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
            <span className="text-amber-500 text-xl">⚠️</span>
            <div>
              <p className="text-sm text-amber-800 font-medium">Important Note</p>
              <p className="text-sm text-amber-700">
                Your event request will be reviewed by an administrator. You'll be notified once it's approved or if additional information is needed.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !form.title.trim() || !form.proposed_start_date || !form.proposed_end_date}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-sm shadow-md disabled:opacity-60 hover:opacity-90 transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><FiSend size={16} /> Submit Request</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventRequestModal;
