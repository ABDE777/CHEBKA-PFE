import React, { useState } from 'react';
import {
  useGetMeQuery,
  useGetEducationQuery,
  useAddEducationMutation,
  useUpdateEducationMutation,
  useDeleteEducationMutation,
  useGetExperienceQuery,
  useAddExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,
  useGetCertificatesQuery,
  useAddCertificateMutation,
  useUpdateCertificateMutation,
  useDeleteCertificateMutation,
  useGetLanguagesQuery,
  useAddLanguageMutation,
  useUpdateLanguageMutation,
  useDeleteLanguageMutation,
  useGetAllLanguagesQuery,
  useGetSoftSkillsQuery,
  useAddSoftSkillMutation,
  useDeleteSoftSkillMutation,
  useGetExternalProjectsQuery,
  useAddExternalProjectMutation,
  useUpdateExternalProjectMutation,
  useDeleteExternalProjectMutation,
} from './userApiSlice';
import ProfileHeader from './components/ProfileHeader';
import SkillsSection from './components/SkillsSection';
import {
  FiBriefcase, FiBookOpen, FiAward, FiGlobe, FiStar, FiFolder, FiUser,
  FiPlus, FiTrash2, FiX, FiCheck, FiLoader, FiEdit2
} from 'react-icons/fi';

const TABS = [
  { id: 'overview', label: 'Overview', icon: FiStar },
  { id: 'skills', label: 'Technical Skills', icon: FiStar },
  { id: 'soft-skills', label: 'Soft Skills', icon: FiUser },
  { id: 'education', label: 'Education', icon: FiBookOpen },
  { id: 'experience', label: 'Experience', icon: FiBriefcase },
  { id: 'certificates', label: 'Certificates', icon: FiAward },
  { id: 'languages', label: 'Languages', icon: FiGlobe },
  { id: 'projects', label: 'Projects', icon: FiFolder },
];

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { data: user, isLoading: userLoading, isError } = useGetMeQuery();
  const { data: education, isLoading: eduLoading } = useGetEducationQuery();
  const { data: experience, isLoading: expLoading } = useGetExperienceQuery();
  const { data: certificates, isLoading: certLoading } = useGetCertificatesQuery();
  const { data: languages, isLoading: langLoading } = useGetLanguagesQuery();
  const { data: allLanguages } = useGetAllLanguagesQuery();
  const { data: projects = [], isLoading: projLoading } = useGetExternalProjectsQuery();
  const { data: softSkills, isLoading: softLoading } = useGetSoftSkillsQuery();

  const [addEducation] = useAddEducationMutation();
  const [updateEducation] = useUpdateEducationMutation();
  const [deleteEducation] = useDeleteEducationMutation();
  const [addExperience] = useAddExperienceMutation();
  const [updateExperience] = useUpdateExperienceMutation();
  const [deleteExperience] = useDeleteExperienceMutation();
  const [addCertificate] = useAddCertificateMutation();
  const [updateCertificate] = useUpdateCertificateMutation();
  const [deleteCertificate] = useDeleteCertificateMutation();
  const [addLanguage] = useAddLanguageMutation();
  const [updateLanguage] = useUpdateLanguageMutation();
  const [deleteLanguage] = useDeleteLanguageMutation();
  const [addSoftSkill] = useAddSoftSkillMutation();
  const [deleteSoftSkill] = useDeleteSoftSkillMutation();
  const [addExternalProject] = useAddExternalProjectMutation();
  const [updateExternalProject] = useUpdateExternalProjectMutation();
  const [deleteExternalProject] = useDeleteExternalProjectMutation();

  const [showForm, setShowForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  if (userLoading) {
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

  const handleSubmit = async (type) => {
    try {
      switch (type) {
        case 'education':
          if (editingId) {
            await updateEducation({ id: editingId, ...formData }).unwrap();
          } else {
            await addEducation(formData).unwrap();
          }
          break;
        case 'experience':
          if (editingId) {
            await updateExperience({ id: editingId, ...formData }).unwrap();
          } else {
            await addExperience(formData).unwrap();
          }
          break;
        case 'certificate':
          if (editingId) {
            await updateCertificate({ id: editingId, ...formData }).unwrap();
          } else {
            await addCertificate(formData).unwrap();
          }
          break;
        case 'language':
          const levelMap = { 1: 'beginner', 2: 'elementary', 3: 'intermediate', 4: 'advanced', 5: 'native' };
          const payload = {
            language_id: formData.language_id,
            proficiency_level: levelMap[formData.proficiency_level] || 'intermediate'
          };
          if (editingId) {
            await updateLanguage({ id: editingId, ...payload }).unwrap();
          } else {
            await addLanguage(payload).unwrap();
          }
          break;
        case 'project':
          if (editingId) {
            await updateExternalProject({ id: editingId, ...formData }).unwrap();
          } else {
            await addExternalProject(formData).unwrap();
          }
          break;
        case 'soft-skill':
          await addSoftSkill({ skill_name: formData.skill_name }).unwrap();
          break;
      }
      setShowForm(null);
      setEditingId(null);
      setFormData({});
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <ProfileHeader user={user} profile={profile} />

      {/* Stats Cards */}
      <div className="grid grid-cols-6 gap-4">
        {[
          { label: 'Education', count: education?.length || 0, icon: FiBookOpen, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Experience', count: experience?.length || 0, icon: FiBriefcase, color: 'bg-blue-50 text-blue-600' },
          { label: 'Certificates', count: certificates?.length || 0, icon: FiAward, color: 'bg-amber-50 text-amber-600' },
          { label: 'Projects', count: projects?.length || 0, icon: FiFolder, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Languages', count: languages?.length || 0, icon: FiGlobe, color: 'bg-violet-50 text-violet-600' },
          { label: 'Soft Skills', count: softSkills?.length || 0, icon: FiStar, color: 'bg-orange-50 text-orange-600' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} rounded-xl p-4 text-center border border-slate-200`}>
            <stat.icon size={24} className="mx-auto mb-2" />
            <p className="text-2xl font-bold">{stat.count}</p>
            <p className="text-xs opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left - Experience & Education */}
        <div className="space-y-4">
          {experience?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiBriefcase className="text-blue-600" /> Recent Experience
              </h3>
              <div className="space-y-3">
                {experience?.slice(0, 2).map((exp) => (
                  <div key={exp.id} className="border-l-2 border-blue-200 pl-3">
                    <h4 className="font-semibold text-slate-800">{exp.job_title}</h4>
                    <p className="text-slate-600 text-sm">{exp.company_name}</p>
                    <p className="text-slate-400 text-xs">{exp.start_date?.substring(0, 4)} - {exp.is_current ? 'Present' : exp.end_date?.substring(0, 4)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {education?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiBookOpen className="text-indigo-600" /> Education
              </h3>
              <div className="space-y-3">
                {education?.slice(0, 2).map((edu) => (
                  <div key={edu.id} className="border-l-2 border-indigo-200 pl-3">
                    <h4 className="font-semibold text-slate-800">{edu.institution_name}</h4>
                    <p className="text-slate-600 text-sm">{edu.degree}</p>
                    <p className="text-slate-400 text-xs">{edu.start_date?.substring(0, 4)} - {edu.end_date ? edu.end_date.substring(0, 4) : 'Present'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right - Projects & Certificates */}
        <div className="space-y-4">
          {softSkills?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiStar className="text-orange-600" /> Soft Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {softSkills?.slice(0, 4).map((skill) => (
                  <span key={skill.id} className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-medium">
                    {skill.soft_skills?.name || skill.skill_name || skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {projects?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiFolder className="text-emerald-600" /> Recent Projects
              </h3>
              <div className="space-y-3">
                {projects?.slice(0, 2).map((proj) => (
                  <div key={proj.id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-slate-800">{proj.title}</h4>
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700">Portfolio</span>
                    </div>
                    <p className="text-slate-600 text-sm line-clamp-2">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certificates?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiAward className="text-amber-600" /> Certificates
              </h3>
              <div className="space-y-2">
                {certificates?.slice(0, 2).map((cert) => (
                  <div key={cert.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                    <div className="w-8 h-8 bg-amber-100 rounded flex items-center justify-center text-amber-600">
                      <FiAward size={16} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">{cert.title}</h4>
                      <p className="text-slate-600 text-xs">{cert.issuing_organization}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {languages?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <FiGlobe className="text-violet-600" /> Languages
              </h3>
              <div className="flex flex-wrap gap-2">
                {languages?.map((lang) => (
                  <span key={lang.id || lang.languages?.name || lang.language_id} className="px-3 py-1 bg-violet-50 text-violet-700 rounded-full text-sm">
                    {lang.languages?.name} <span className="text-violet-400">({lang.proficiency_level})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Skills Section */}
      {skills?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-lg font-bold text-slate-800 mb-3">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span key={skill.id || skill.skill_name || skill.skills?.name} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                {skill.skill_name || skill.skills?.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderPortfolio = () => (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user?.first_name} {user?.last_name}</h2>
            <p className="text-blue-100">{profile?.headline || 'Student'}</p>
            <p className="text-sm text-blue-200 mt-1">{profile?.location}</p>
          </div>
        </div>
        {profile?.bio && <p className="mt-4 text-blue-100 leading-relaxed">{profile?.bio}</p>}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Education', count: education?.length || 0, icon: FiBookOpen, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Experience', count: experience?.length || 0, icon: FiBriefcase, color: 'bg-blue-50 text-blue-600' },
          { label: 'Certificates', count: certificates?.length || 0, icon: FiAward, color: 'bg-amber-50 text-amber-600' },
          { label: 'Projects', count: projects?.length || 0, icon: FiFolder, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Languages', count: languages?.length || 0, icon: FiGlobe, color: 'bg-violet-50 text-violet-600' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} rounded-xl p-4 text-center`}>
            <stat.icon size={24} className="mx-auto mb-2" />
            <p className="text-2xl font-bold">{stat.count}</p>
            <p className="text-xs opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Experience Timeline */}
          {experience?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FiBriefcase className="text-blue-600" /> Experience
              </h3>
              <div className="space-y-4 border-l-2 border-blue-200 ml-3 pl-6">
                {experience?.map((exp) => (
                  <div key={exp.id} className="relative">
                    <div className="absolute -left-[31px] top-1 w-4 h-4 bg-blue-600 rounded-full border-2 border-white" />
                    <h4 className="font-semibold text-slate-800">{exp.job_title}</h4>
                    <p className="text-slate-600 text-sm">{exp.company_name}</p>
                    <p className="text-slate-400 text-xs">{exp.start_date?.substring(0, 4)} - {exp.is_current ? 'Present' : exp.end_date?.substring(0, 4)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FiBookOpen className="text-indigo-600" /> Education
              </h3>
              <div className="space-y-3">
                {education?.map((edu) => (
                  <div key={edu.id} className="border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                    <h4 className="font-semibold text-slate-800">{edu.institution_name}</h4>
                    <p className="text-slate-600 text-sm">{edu.degree} {edu.field_of_study && `in ${edu.field_of_study}`}</p>
                    <p className="text-slate-400 text-xs">{edu.start_date?.substring(0, 4)} - {edu.end_date ? edu.end_date.substring(0, 4) : 'Present'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {skills?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill.id || skill.skill_name || skill.skills?.name} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                    {skill.skill_name || skill.skills?.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Projects */}
          {projects?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FiFolder className="text-emerald-600" /> Projects
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {projects?.slice(0, 4).map((proj) => (
                  <div key={proj.id} className="p-3 bg-slate-50 rounded-lg">
                    <h4 className="font-semibold text-slate-800">{proj.title}</h4>
                    <p className="text-slate-600 text-sm line-clamp-2">{proj.description}</p>
                    <span className="inline-block px-2 py-1 text-xs rounded mt-2 bg-blue-100 text-blue-700">
                      Portfolio
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certificates */}
          {certificates?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FiAward className="text-amber-600" /> Certificates
              </h3>
              <div className="space-y-3">
                {certificates?.map((cert) => (
                  <div key={cert.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 flex-shrink-0">
                      <FiAward size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">{cert.title}</h4>
                      <p className="text-slate-600 text-xs">{cert.issuing_organization}</p>
                      <p className="text-slate-400 text-xs">{cert.issue_date && new Date(cert.issue_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FiGlobe className="text-violet-600" /> Languages
              </h3>
              <div className="space-y-2">
                {languages?.map((lang) => (
                  <div key={lang.id || lang.languages?.name || lang.language_id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                    <span className="font-medium text-slate-700">{lang.languages?.name}</span>
                    <span className="text-xs text-slate-500 capitalize">{lang.proficiency_level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {!education?.length && !experience?.length && !certificates?.length && !projects?.length && !languages?.length && (
        <div className="text-center py-12 bg-slate-50 rounded-xl">
          <p className="text-slate-500">Start building your portfolio by adding Education, Experience, Certificates, Projects, and Languages!</p>
        </div>
      )}
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Education</h2>
        <button onClick={() => setShowForm('education')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><FiPlus size={18} /> Add</button>
      </div>
      {showForm === 'education' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Institution *</label>
              <input type="text" placeholder="e.g., MIT" className="w-full px-4 py-2 border rounded-lg" value={formData.institution_name || ''} onChange={(e) => setFormData({ ...formData, institution_name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Degree</label>
              <input type="text" placeholder="e.g., Bachelor of Science" className="w-full px-4 py-2 border rounded-lg" value={formData.degree || ''} onChange={(e) => setFormData({ ...formData, degree: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Field of Study</label>
              <input type="text" placeholder="e.g., Computer Science" className="w-full px-4 py-2 border rounded-lg" value={formData.field_of_study || ''} onChange={(e) => setFormData({ ...formData, field_of_study: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Grade</label>
              <input type="text" placeholder="e.g., 3.8 GPA or First Class" className="w-full px-4 py-2 border rounded-lg" value={formData.grade || ''} onChange={(e) => setFormData({ ...formData, grade: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.start_date || ''} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.end_date || ''} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea placeholder="Additional details about your studies..." className="w-full px-4 py-2 border rounded-lg" rows={3} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('education')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> {editingId ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(null); setEditingId(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {eduLoading ? <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div> : (
        <div className="space-y-3">
          {education?.map((edu) => (
            <div key={edu.id} className="bg-white rounded-xl border border-slate-200 p-5 flex justify-between">
              <div>
                <h3 className="font-semibold">{edu.institution_name}</h3>
                <p className="text-slate-600">{edu.degree} {edu.field_of_study && `in ${edu.field_of_study}`}</p>
                {edu.grade && <p className="text-sm text-green-600">Grade: {edu.grade}</p>}
                <p className="text-sm text-slate-400">{edu.start_date?.substring(0, 4)} - {edu.end_date ? edu.end_date.substring(0, 4) : 'Present'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingId(edu.id); setFormData(edu); setShowForm('education'); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><FiEdit2 size={18} /></button>
                <button onClick={() => deleteEducation(edu.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderExperience = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Experience</h2>
        <button onClick={() => setShowForm('experience')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><FiPlus size={18} /> Add</button>
      </div>
      {showForm === 'experience' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
              <input type="text" placeholder="e.g., Google" className="w-full px-4 py-2 border rounded-lg" value={formData.company_name || ''} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Job Title *</label>
              <input type="text" placeholder="e.g., Software Engineer" className="w-full px-4 py-2 border rounded-lg" value={formData.job_title || ''} onChange={(e) => setFormData({ ...formData, job_title: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Employment Type</label>
              <select className="w-full px-4 py-2 border rounded-lg" value={formData.employment_type || ''} onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}>
                <option value="">Select type</option>
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="temporary">Temporary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input type="text" placeholder="e.g., New York, NY or Remote" className="w-full px-4 py-2 border rounded-lg" value={formData.location || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.start_date || ''} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.end_date || ''} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} disabled={formData.is_current} />
            </div>
          </div>
          <div className="mb-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={formData.is_current || false} onChange={(e) => setFormData({ ...formData, is_current: e.target.checked, end_date: e.target.checked ? '' : formData.end_date })} />
              <span className="text-sm text-slate-700">I currently work here</span>
            </label>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea placeholder="Describe your responsibilities and achievements..." className="w-full px-4 py-2 border rounded-lg" rows={3} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('experience')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> {editingId ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(null); setEditingId(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {expLoading ? <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div> : (
        <div className="space-y-3">
          {experience?.map((exp) => (
            <div key={exp.id} className="bg-white rounded-xl border border-slate-200 p-5 flex justify-between">
              <div>
                <h3 className="font-semibold">{exp.job_title}</h3>
                <p className="text-slate-600">{exp.company_name}</p>
                {exp.employment_type && <p className="text-sm text-slate-500">{exp.employment_type.replace('_', '-')} {exp.location && `• ${exp.location}`}</p>}
                <p className="text-sm text-slate-400">{exp.start_date?.substring(0, 4)} - {exp.is_current ? 'Present' : exp.end_date?.substring(0, 4)}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingId(exp.id); setFormData(exp); setShowForm('experience'); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><FiEdit2 size={18} /></button>
                <button onClick={() => deleteExperience(exp.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCertificates = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Certificates</h2>
        <button onClick={() => setShowForm('certificate')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><FiPlus size={18} /> Add</button>
      </div>
      {showForm === 'certificate' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Certificate Title *</label>
              <input type="text" placeholder="e.g., AWS Solutions Architect" className="w-full px-4 py-2 border rounded-lg" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Issuing Organization</label>
              <input type="text" placeholder="e.g., Amazon Web Services" className="w-full px-4 py-2 border rounded-lg" value={formData.issuing_organization || ''} onChange={(e) => setFormData({ ...formData, issuing_organization: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.issue_date || ''} onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expiration Date (if applicable)</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.expiration_date || ''} onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Credential ID</label>
              <input type="text" placeholder="e.g., ABC-123-XYZ" className="w-full px-4 py-2 border rounded-lg" value={formData.credential_id || ''} onChange={(e) => setFormData({ ...formData, credential_id: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Credential URL</label>
              <input type="url" placeholder="https://..." className="w-full px-4 py-2 border rounded-lg" value={formData.credential_url || ''} onChange={(e) => setFormData({ ...formData, credential_url: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('certificate')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> {editingId ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(null); setEditingId(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {certLoading ? <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div> : (
        <div className="grid grid-cols-2 gap-4">
          {certificates?.map((cert) => (
            <div key={cert.id} className="bg-white rounded-xl border border-slate-200 p-5 flex justify-between">
              <div>
                <h3 className="font-semibold">{cert.title}</h3>
                <p className="text-slate-600">{cert.issuing_organization}</p>
                {cert.issue_date && <p className="text-sm text-slate-400">Issued: {new Date(cert.issue_date).toLocaleDateString()}</p>}
                {cert.credential_id && <p className="text-sm text-slate-500">ID: {cert.credential_id}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingId(cert.id); setFormData(cert); setShowForm('certificate'); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><FiEdit2 size={18} /></button>
                <button onClick={() => deleteCertificate(cert.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderLanguages = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Languages</h2>
        <button onClick={() => setShowForm('language')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><FiPlus size={18} /> Add</button>
      </div>
      {showForm === 'language' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Language *</label>
              <select className="w-full px-4 py-2 border rounded-lg" value={formData.language_id || ''} onChange={(e) => setFormData({ ...formData, language_id: e.target.value })} required>
                <option value="">Select Language</option>
                {allLanguages?.map((lang) => <option key={lang.id} value={lang.id}>{lang.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Proficiency Level</label>
              <select className="w-full px-4 py-2 border rounded-lg" value={formData.proficiency_level || 3} onChange={(e) => setFormData({ ...formData, proficiency_level: parseInt(e.target.value) })}>
                <option value={1}>Beginner</option>
                <option value={2}>Elementary</option>
                <option value={3}>Intermediate</option>
                <option value={4}>Advanced</option>
                <option value={5}>Native / Fluent</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('language')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> {editingId ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(null); setEditingId(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {langLoading ? <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div> : (
        <div className="grid grid-cols-3 gap-4">
          {languages?.map((lang) => (
            <div key={lang.id} className="bg-white rounded-xl border border-slate-200 p-4 flex justify-between">
              <div>
                <h3 className="font-semibold">{lang.languages?.name}</h3>
                <div className="flex gap-1 mt-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div key={level} className={`w-5 h-2 rounded ${level <= (['beginner', 'elementary', 'intermediate', 'advanced', 'native'].indexOf(lang.proficiency_level) + 1) ? 'bg-blue-500' : 'bg-slate-200'}`} />
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-1 capitalize">{lang.proficiency_level}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => {
                  const levelNum = ['beginner', 'elementary', 'intermediate', 'advanced', 'native'].indexOf(lang.proficiency_level) + 1 || 3;
                  setEditingId(lang.id);
                  setFormData({ language_id: lang.language_id, proficiency_level: levelNum });
                  setShowForm('language');
                }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><FiEdit2 size={16} /></button>
                <button onClick={() => deleteLanguage(lang.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Portfolio Projects</h2>
        <button
          onClick={() => {
            setEditingId(null);
            setFormData({});
            setShowForm('project');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <FiPlus size={18} /> Add Project
        </button>
      </div>
      {showForm === 'project' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Project Title *</label>
            <input type="text" placeholder="e.g., E-commerce Platform" className="w-full px-4 py-2 border rounded-lg" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Project URL</label>
              <input type="url" placeholder="https://github.com/your-project" className="w-full px-4 py-2 border rounded-lg" value={formData.url || ''} onChange={(e) => setFormData({ ...formData, url: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.started_at || ''} onChange={(e) => setFormData({ ...formData, started_at: e.target.value })} />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
            <input type="date" className="w-full px-4 py-2 border rounded-lg" value={formData.ended_at || ''} onChange={(e) => setFormData({ ...formData, ended_at: e.target.value })} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea placeholder="Describe your project, technologies used, and your role..." className="w-full px-4 py-2 border rounded-lg" rows={4} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('project')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> {editingId ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(null); setEditingId(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {projLoading ? <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div> : (
        <div className="grid grid-cols-2 gap-4">
          {projects?.map((proj) => (
            <div key={proj.id} className="bg-white rounded-xl border border-slate-200 p-5 flex justify-between gap-4">
              <div>
                <h3 className="font-semibold">{proj.title}</h3>
                {(proj.started_at || proj.ended_at) && (
                  <p className="text-xs text-slate-400 mt-1">
                    {proj.started_at?.substring(0, 10) || 'N/A'} {proj.ended_at ? `- ${proj.ended_at.substring(0, 10)}` : '- Present'}
                  </p>
                )}
                {proj.description && <p className="text-sm text-slate-600 mt-2 line-clamp-2">{proj.description}</p>}
                {proj.url && (
                  <a href={proj.url} target="_blank" rel="noreferrer" className="inline-flex mt-3 text-sm text-blue-600 hover:text-blue-700">
                    View project
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingId(proj.id);
                    setFormData({
                      title: proj.title,
                      description: proj.description || '',
                      url: proj.url || '',
                      started_at: proj.started_at?.substring(0, 10) || '',
                      ended_at: proj.ended_at?.substring(0, 10) || '',
                    });
                    setShowForm('project');
                  }}
                  className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                >
                  <FiEdit2 size={18} />
                </button>
                <button onClick={() => deleteExternalProject(proj.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSoftSkills = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Soft Skills</h2>
        <button onClick={() => setShowForm('soft-skill')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><FiPlus size={18} /> Add</button>
      </div>
      {showForm === 'soft-skill' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Skill Name *</label>
            <input
              type="text"
              placeholder="e.g., Leadership, Communication, Teamwork"
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.skill_name || ''}
              onChange={(e) => setFormData({ ...formData, skill_name: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleSubmit('soft-skill')} className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2"><FiCheck size={18} /> Save</button>
            <button onClick={() => { setShowForm(null); setFormData({}); }} className="px-4 py-2 bg-slate-200 rounded-lg flex items-center gap-2"><FiX size={18} /> Cancel</button>
          </div>
        </div>
      )}
      {softLoading ? (
        <div className="flex justify-center py-8"><FiLoader className="animate-spin" size={24} /></div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {softSkills?.length === 0 && (
            <p className="text-slate-400 text-sm italic">No soft skills added yet. Click "Add" to get started.</p>
          )}
          {softSkills?.map((skill) => (
            <div key={skill.id} className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center gap-3">
              <FiStar className="text-orange-500" size={18} />
              <span className="font-medium text-slate-700">{skill.soft_skills?.name || skill.skill_name || skill.name}</span>
              <button
                onClick={() => deleteSoftSkill(skill.id)}
                className="ml-2 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your professional profile.</p>
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}>
            <tab.icon size={18} /> {tab.label}
          </button>
        ))}
      </div>
      <div className="min-h-[400px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'skills' && <SkillsSection skills={skills} />}
        {activeTab === 'soft-skills' && renderSoftSkills()}
        {activeTab === 'education' && renderEducation()}
        {activeTab === 'experience' && renderExperience()}
        {activeTab === 'certificates' && renderCertificates()}
        {activeTab === 'languages' && renderLanguages()}
        {activeTab === 'projects' && renderProjects()}
      </div>
    </div>
  );
};

export default ProfilePage;
