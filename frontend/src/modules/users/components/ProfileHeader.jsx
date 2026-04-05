import React, { useState, useRef } from 'react';
import { FiEdit2, FiCheck, FiX, FiMapPin, FiGithub, FiLinkedin, FiGlobe, FiUser, FiCamera } from 'react-icons/fi';
import { useUpdateProfileMutation } from '../userApiSlice';
import keycloak from '../../../config/keycloak';

const AVAILABILITY_COLORS = {
  available: 'bg-emerald-100 text-emerald-700 ring-emerald-600/30',
  open_to_offers: 'bg-blue-100 text-blue-700 ring-blue-600/30',
  not_available: 'bg-slate-100 text-slate-600 ring-slate-500/30',
};

const AVAILABILITY_LABELS = {
  available: '🟢 Available',
  open_to_offers: '🔵 Open to Offers',
  not_available: '⚫ Not Available',
};

const ProfileHeader = ({ user, profile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    first_name: profile?.first_name || '',
    last_name: profile?.last_name || '',
    headline: profile?.headline || '',
    bio: profile?.bio || '',
    city: profile?.city || '',
    country: profile?.country || '',
    github_url: profile?.github_url || '',
    linkedin_url: profile?.linkedin_url || '',
    portfolio_url: profile?.portfolio_url || '',
    availability_status: profile?.availability_status || 'not_available',
  });

  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const [uploading, setUploading] = useState({ avatar: false, banner: false });

  // Helper function to get full image URL
  const getImageUrl = (path) => {
    if (!path) return null;
    return path; // Use relative path since vite proxy will handle it
  };

  const handleImageUpload = async (type, file) => {
    if (!file) return;

    setUploading(prev => ({ ...prev, [type]: true }));
    const formData = new FormData();
    formData.append(type, file);

    try {
      // Ensure token is fresh
      await keycloak.updateToken(5);

      const response = await fetch(`/api/v1/users/profile/${type}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${keycloak.token}`
        },
        body: formData
      });

      if (response.ok) {
        // Simple page reload to refresh user data
        window.location.reload();
      }
    } catch (error) {
      console.error(`Failed to upload ${type}:`, error);
    } finally {
      setUploading(prev => ({ ...prev, [type]: false }));
    }
  };

  const handleSave = async () => {
    try {
      await updateProfile(form).unwrap();
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fullName = `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || user?.username;
  const availColor = AVAILABILITY_COLORS[profile?.availability_status] || AVAILABILITY_COLORS.not_available;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Hidden file inputs */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload('avatar', e.target.files[0])}
      />
      <input
        ref={bannerInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload('banner', e.target.files[0])}
      />

      {/* Banner */}
      <div
        className="h-36 relative cursor-pointer group"
        style={profile?.banner_url ? {
          backgroundImage: `url(${getImageUrl(profile.banner_url)})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        } : {}}
      >
        {!profile?.banner_url && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />
        )}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>

        {/* Banner upload overlay */}
        <div
          onClick={() => bannerInputRef.current?.click()}
          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          {uploading.banner ? (
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <div className="text-white flex flex-col items-center gap-1">
              <FiCamera size={24} />
              <span className="text-sm font-medium">Change Banner</span>
            </div>
          )}
        </div>
      </div>

      <div className="px-6 pb-6">
        {/* Avatar + Actions Row */}
        <div className="flex items-end justify-between -mt-12 mb-4">
          <div className="relative group">
            <div
              onClick={() => avatarInputRef.current?.click()}
              className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg ring-4 ring-white cursor-pointer relative overflow-hidden"
            >
              {profile?.avatar_url ? (
                <img src={getImageUrl(profile.avatar_url)} alt="avatar" className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <FiUser className="w-10 h-10" />
              )}

              {/* Avatar upload overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                {uploading.avatar ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <FiCamera className="text-white" size={24} />
                )}
              </div>
            </div>
            <span className={`absolute -bottom-2 -right-2 text-xs font-medium px-2.5 py-0.5 rounded-full ring-1 ${availColor}`}>
              {AVAILABILITY_LABELS[profile?.availability_status] || '⚫ Not Available'}
            </span>
          </div>

          <div className="flex gap-2 pb-2">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
                >
                  <FiX size={16} /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors text-sm font-medium disabled:opacity-60"
                >
                  <FiCheck size={16} /> {isLoading ? 'Saving…' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
              >
                <FiEdit2 size={16} /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {isEditing ? (
          /* ── Edit Mode ── */
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">First name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Last name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Headline</label>
              <input name="headline" value={form.headline} onChange={handleChange} placeholder="e.g. Full-Stack Developer · AI Enthusiast"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="A short description about yourself…"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">City</label>
                <input name="city" value={form.city} onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Country</label>
                <input name="country" value={form.country} onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">GitHub URL</label>
                <input name="github_url" value={form.github_url} onChange={handleChange} placeholder="https://github.com/…"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">LinkedIn URL</label>
                <input name="linkedin_url" value={form.linkedin_url} onChange={handleChange} placeholder="https://linkedin.com/in/…"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Portfolio URL</label>
                <input name="portfolio_url" value={form.portfolio_url} onChange={handleChange} placeholder="https://mysite.com"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Availability</label>
              <select name="availability_status" value={form.availability_status} onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm bg-white">
                <option value="available">🟢 Available</option>
                <option value="open_to_offers">🔵 Open to Offers</option>
                <option value="not_available">⚫ Not Available</option>
              </select>
            </div>
          </div>
        ) : (
          /* ── View Mode ── */
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{fullName}</h1>
            <p className="text-blue-600 font-medium mt-1">{profile?.headline || <span className="text-slate-400 italic">No headline set</span>}</p>
            {(profile?.city || profile?.country) && (
              <p className="flex items-center gap-1.5 text-slate-500 text-sm mt-2">
                <FiMapPin size={14} /> {[profile.city, profile.country].filter(Boolean).join(', ')}
              </p>
            )}
            {profile?.bio && (
              <p className="mt-4 text-slate-600 leading-relaxed max-w-2xl">{profile.bio}</p>
            )}
            <div className="flex items-center gap-4 mt-4">
              {profile?.github_url && (
                <a href={profile.github_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors text-sm font-medium">
                  <FiGithub size={16} /> GitHub
                </a>
              )}
              {profile?.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
                  <FiLinkedin size={16} /> LinkedIn
                </a>
              )}
              {profile?.portfolio_url && (
                <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 transition-colors text-sm font-medium">
                  <FiGlobe size={16} /> Portfolio
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
