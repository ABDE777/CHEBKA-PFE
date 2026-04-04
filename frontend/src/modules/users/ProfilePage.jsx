import React from 'react';
import { useGetMeQuery } from './userApiSlice';
import ProfileHeader from './components/ProfileHeader';
import SkillsSection from './components/SkillsSection';
import { FiBriefcase, FiBookOpen, FiAward } from 'react-icons/fi';

const InfoCard = ({ icon, title, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
    <div className="flex items-center gap-2 mb-5">
      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">{icon}</div>
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
    </div>
    {children}
  </div>
);

const EmptyState = ({ label }) => (
  <p className="text-slate-400 text-sm italic text-center py-4">{label}</p>
);

const ProfilePage = () => {
  const { data: user, isLoading, isError } = useGetMeQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-72 flex-col gap-3">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-400 text-3xl">⚠</div>
        <p className="text-slate-600 font-medium">Failed to load profile.</p>
        <p className="text-slate-400 text-sm">Make sure the backend is running and your token is valid.</p>
      </div>
    );
  }

  const profile = user?.profiles;
  const skills = user?.user_skills || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">

      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your public identity and professional presence.</p>
      </div>

      {/* Profile Header Card */}
      <ProfileHeader user={user} profile={profile} />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Skills', value: skills.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Education', value: profile?.education?.length ?? 0, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Experiences', value: profile?.experiences?.length ?? 0, color: 'text-violet-600', bg: 'bg-violet-50' },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-2xl border border-slate-200 bg-white px-6 py-5 flex items-center justify-between shadow-sm`}>
            <span className="text-sm font-medium text-slate-500">{stat.label}</span>
            <span className={`text-3xl font-extrabold ${stat.color}`}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Skills Section */}
      <SkillsSection skills={skills} />

      {/* Experiences Placeholder */}
      <InfoCard icon={<FiBriefcase size={16} />} title="Experience">
        <EmptyState label="Work & internship experience will appear here." />
      </InfoCard>

      {/* Education Placeholder */}
      <InfoCard icon={<FiBookOpen size={16} />} title="Education">
        <EmptyState label="Academic background will appear here." />
      </InfoCard>

      {/* Certificates Placeholder */}
      <InfoCard icon={<FiAward size={16} />} title="Certificates">
        <EmptyState label="Earned certificates will appear here." />
      </InfoCard>

    </div>
  );
};

export default ProfilePage;
