import React, { useState } from 'react';
import { FiX, FiPlus, FiLock } from 'react-icons/fi';
import { useCreateProjectMutation } from '../projectApiSlice';

const CreateProjectModal = ({ onClose, isPremium }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    visibility: 'public',
  });

  const [createProject, { isLoading, isError }] = useCreateProjectMutation();

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await createProject(form).unwrap();
      onClose();
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Launch a New Project</h2>
            <p className="text-blue-200 text-sm mt-0.5">Create a collaborative workspace</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition p-1.5 rounded-lg hover:bg-white/10"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Premium Gate */}
        {!isPremium ? (
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
              <FiLock size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Premium Feature</h3>
            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              Creating collaborative projects requires a <strong>Premium subscription</strong>.
              Upgrade your account to unlock this feature and become a Project Owner.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-md hover:opacity-90 transition w-full"
            >
              Upgrade to Premium
            </button>
            <button onClick={onClose} className="text-sm text-slate-400 hover:text-slate-600 transition">
              Maybe later
            </button>
          </div>
        ) : (
          /* Create Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                Project Title <span className="text-red-400">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. AI-Powered Resume Builder"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the project goals, technologies, and what collaborators will work on…"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
                Visibility
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'public', label: '🌐 Public', desc: 'Visible to everyone' },
                  { value: 'private', label: '🔒 Private', desc: 'Invite-only access' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex flex-col gap-1 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      form.visibility === opt.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      value={opt.value}
                      checked={form.visibility === opt.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="text-sm font-semibold text-slate-800">{opt.label}</span>
                    <span className="text-xs text-slate-500">{opt.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            {isError && (
              <p className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-xl">
                Failed to create project. Please try again.
              </p>
            )}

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
                disabled={isLoading || !form.title.trim()}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-md disabled:opacity-60 hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><FiPlus size={16} /> Launch Project</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateProjectModal;
