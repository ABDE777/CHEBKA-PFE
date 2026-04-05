import React, { useState } from 'react';
import { FiCalendar, FiX } from 'react-icons/fi';
import { useCreateEventMutation } from '../eventsApiSlice';

const INITIAL_FORM = {
  title: '',
  description: '',
  start_date: '',
  end_date: '',
  address: '',
  city: '',
  country: '',
  capacity: '',
  price: '',
  registration_url: '',
};

const CreateEventModal = ({ onClose }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [createEvent, { isLoading, error }] = useCreateEventMutation();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      price: form.price ? Number(form.price) : undefined,
    };

    await createEvent(payload).unwrap();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
          <div>
            <h2 className="text-xl font-bold">Create Event</h2>
            <p className="text-sm text-orange-50 mt-1">Publish an event from the user workspace</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition">
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input name="title" value={form.title} onChange={handleChange} required className="w-full px-4 py-3 border border-slate-200 rounded-xl" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="w-full px-4 py-3 border border-slate-200 rounded-xl" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start</label>
              <input type="datetime-local" name="start_date" value={form.start_date} onChange={handleChange} required className="w-full px-4 py-3 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End</label>
              <input type="datetime-local" name="end_date" value={form.end_date} onChange={handleChange} required className="w-full px-4 py-3 border border-slate-200 rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="px-4 py-3 border border-slate-200 rounded-xl" />
            <input name="country" value={form.country} onChange={handleChange} placeholder="Country" className="px-4 py-3 border border-slate-200 rounded-xl" />
            <input name="address" value={form.address} onChange={handleChange} placeholder="Address" className="px-4 py-3 border border-slate-200 rounded-xl" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <input type="number" min="0" name="capacity" value={form.capacity} onChange={handleChange} placeholder="Capacity" className="px-4 py-3 border border-slate-200 rounded-xl" />
            <input type="number" min="0" step="0.01" name="price" value={form.price} onChange={handleChange} placeholder="Price" className="px-4 py-3 border border-slate-200 rounded-xl" />
            <input name="registration_url" value={form.registration_url} onChange={handleChange} placeholder="External registration URL" className="px-4 py-3 border border-slate-200 rounded-xl" />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 text-red-600 px-4 py-3 text-sm">
              {error?.data?.message || 'Failed to create event'}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-60">
              <FiCalendar size={16} />
              {isLoading ? 'Publishing...' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventModal;
