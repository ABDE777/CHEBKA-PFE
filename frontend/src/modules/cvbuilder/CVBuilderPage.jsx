import React, { useState, useCallback } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  useGetMeQuery,
  useGetExperienceQuery,
  useGetEducationQuery,
  useGetCertificatesQuery,
  useGetLanguagesQuery,
  useGetSoftSkillsQuery,
  useGetExternalProjectsQuery,
  useGenerateCVMutation,
} from '../users/userApiSlice';
import { FiDownload, FiTrash2, FiUser, FiBriefcase, FiBookOpen, FiAward, FiGlobe, FiStar, FiFolder, FiPlus, FiX, FiEye, FiEyeOff, FiMove, FiLoader } from 'react-icons/fi';
import { format } from 'date-fns';

const ItemTypes = { CV_ITEM: 'cv_item' };

const TEMPLATES = {
  modern: { name: 'Modern', primary: 'blue' },
  classic: { name: 'Classic', primary: 'slate' },
  creative: { name: 'Creative', primary: 'violet' },
  minimal: { name: 'Minimal', primary: 'emerald' },
};

const DraggableItem = ({ item, type, onAdd }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.CV_ITEM,
    item: { ...item, sourceType: type },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  }));

  const icons = {
    profile: <FiUser className="text-blue-500" />,
    experience: <FiBriefcase className="text-indigo-500" />,
    education: <FiBookOpen className="text-emerald-500" />,
    certificate: <FiAward className="text-amber-500" />,
    language: <FiGlobe className="text-violet-500" />,
    skill: <FiStar className="text-pink-500" />,
    'soft-skill': <FiStar className="text-orange-500" />,
    project: <FiFolder className="text-cyan-500" />,
  };

  const getTitle = () => {
    switch (type) {
      case 'profile': return `${item.first_name} ${item.last_name}`;
      case 'experience': return `${item.job_title} at ${item.company_name}`;
      case 'education': return `${item.degree} - ${item.institution_name}`;
      case 'certificate': return item.title;
      case 'language': return item.languages?.name || item.language_name;
      case 'skill': return item.skills?.name || item.skill_name;
      case 'soft-skill': return item.skill_name;
      case 'project': return item.title;
      default: return 'Unknown';
    }
  };

  const getSubtitle = () => {
    switch (type) {
      case 'profile': return item.headline;
      case 'experience': return `${format(new Date(item.start_date), 'MMM yyyy')} - ${item.is_current ? 'Present' : format(new Date(item.end_date), 'MMM yyyy')}`;
      case 'education': return `${format(new Date(item.start_date), 'MMM yyyy')} - ${item.end_date ? format(new Date(item.end_date), 'MMM yyyy') : 'Present'}`;
      case 'certificate': return item.issuing_organization;
      case 'language': return item.proficiency_level;
      case 'skill': return `${item.proficiency_level} • ${item.years_of_experience || 0} yrs`;
      case 'soft-skill': return 'Soft Skill';
      case 'project': return item.status;
      default: return '';
    }
  };

  return (
    <div ref={drag} className={`group flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 cursor-move hover:shadow-md hover:border-blue-300 transition-all ${isDragging ? 'opacity-50' : ''}`}>
      <div className="p-2 bg-slate-50 rounded-lg">{icons[type]}</div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-800 text-sm truncate">{getTitle()}</p>
        <p className="text-xs text-slate-500 truncate">{getSubtitle()}</p>
      </div>
      <button onClick={() => onAdd(item, type)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition">
        <FiPlus size={16} />
      </button>
    </div>
  );
};

const DropZone = ({ children, onDrop, className }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.CV_ITEM,
    drop: (item) => onDrop(item),
    collect: (monitor) => ({ isOver: monitor.isOver() }),
  }));

  return (
    <div ref={drop} className={`transition-all ${isOver ? 'ring-2 ring-blue-400 ring-offset-2 bg-blue-50/50' : ''} ${className}`}>
      {children}
    </div>
  );
};

const CVBuilderPage = () => {
  const [activeTemplate, setActiveTemplate] = useState('modern');
  const [previewMode, setPreviewMode] = useState(false);
  const [cvItems, setCvItems] = useState([]);
  const [generateCV, { isLoading: isGenerating }] = useGenerateCVMutation();

  const { data: user } = useGetMeQuery();
  const { data: experience = [] } = useGetExperienceQuery();
  const { data: education = [] } = useGetEducationQuery();
  const { data: certificates = [] } = useGetCertificatesQuery();
  const { data: languages = [] } = useGetLanguagesQuery();
  const { data: softSkills = [] } = useGetSoftSkillsQuery();
  const { data: projects = [] } = useGetExternalProjectsQuery();

  const userSkills = user?.user_skills || [];

  const handleAddItem = useCallback((item, type) => {
    const newItem = {
      id: `${type}-${item.id || Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sourceId: item.id,
      type,
      data: item,
    };
    setCvItems((prev) => [...prev, newItem]);
  }, []);

  const handleRemoveItem = useCallback((id) => {
    setCvItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleDrop = useCallback((item) => {
    handleAddItem(item, item.sourceType);
  }, [handleAddItem]);

  const groupedItems = cvItems.reduce((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const handleExport = async () => {
    try {
      const cvData = { template: activeTemplate, items: cvItems.map(item => ({ type: item.type, data: item.data })), generatedAt: new Date().toISOString() };
      try {
        const result = await generateCV(cvData).unwrap();
        if (result?.pdfUrl || result?.downloadUrl) { window.open(result.pdfUrl || result.downloadUrl, '_blank'); return; }
      } catch (e) { console.log('Backend PDF not available, using JSON fallback'); }
      const dataStr = JSON.stringify(cvData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cv-${activeTemplate}-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) { console.error('Export failed:', error); alert('Failed to export CV'); }
  };

  const handleClearAll = () => { if (window.confirm('Clear all items from your CV?')) setCvItems([]); };

  const renderCVItem = (item) => {
    const { type, data } = item;
    switch (type) {
      case 'profile': return (
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{data.first_name} {data.last_name}</h1>
          <p className="text-lg text-slate-600 mb-2">{data.headline}</p>
          <div className="flex flex-wrap justify-center gap-3 text-sm text-slate-500">
            {[data.city, data.country].filter(Boolean).join(', ') && <span>{[data.city, data.country].filter(Boolean).join(', ')}</span>}
            {data.github_url && <span>• GitHub</span>}
            {data.linkedin_url && <span>• LinkedIn</span>}
          </div>
          {data.bio && <p className="mt-4 text-slate-600 max-w-2xl mx-auto">{data.bio}</p>}
        </div>
      );
      case 'experience': return (
        <div className="mb-4">
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-semibold text-slate-900">{data.job_title}</h4>
            <span className="text-sm text-slate-500">{format(new Date(data.start_date), 'MMM yyyy')} - {data.is_current ? 'Present' : format(new Date(data.end_date), 'MMM yyyy')}</span>
          </div>
          <p className="text-slate-600 font-medium">{data.company_name}</p>
          {data.location && <p className="text-sm text-slate-500">{data.location}</p>}
          {data.description && <p className="text-sm text-slate-600 mt-2">{data.description}</p>}
        </div>
      );
      case 'education': return (
        <div className="mb-4">
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-semibold text-slate-900">{data.institution_name}</h4>
            <span className="text-sm text-slate-500">{format(new Date(data.start_date), 'MMM yyyy')} - {data.end_date ? format(new Date(data.end_date), 'MMM yyyy') : 'Present'}</span>
          </div>
          <p className="text-slate-600">{data.degree}{data.field_of_study && ` in ${data.field_of_study}`}</p>
          {data.grade && <p className="text-sm text-slate-500">Grade: {data.grade}</p>}
        </div>
      );
      case 'certificate': return (
        <div className="mb-3">
          <h4 className="font-medium text-slate-900">{data.title}</h4>
          <p className="text-sm text-slate-600">{data.issuing_organization}</p>
          {data.issue_date && <p className="text-xs text-slate-500">{format(new Date(data.issue_date), 'MMM yyyy')}</p>}
        </div>
      );
      case 'language': return (
        <div className="flex justify-between items-center py-1">
          <span className="text-slate-800">{data.languages?.name || data.language_name}</span>
          <span className="text-sm text-slate-500 capitalize">{data.proficiency_level}</span>
        </div>
      );
      case 'skill': return <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm mr-2 mb-2">{data.skills?.name || data.skill_name}</span>;
      case 'soft-skill': return <span className="inline-block px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm mr-2 mb-2">{data.skill_name}</span>;
      case 'project': return (
        <div className="mb-4">
          <h4 className="font-semibold text-slate-900">{data.title}</h4>
          {data.status && <span className="text-xs text-slate-500 uppercase">{data.status}</span>}
          {data.description && <p className="text-sm text-slate-600 mt-1">{data.description}</p>}
        </div>
      );
      default: return null;
    }
  };

  const SectionHeader = ({ title, icon: Icon }) => (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-slate-100">
      {Icon && <Icon className="text-slate-400" size={18} />}
      <h3 className="font-bold text-slate-800 uppercase tracking-wide text-sm">{title}</h3>
    </div>
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-slate-50">
        <div className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Resume Builder</h1>
              <p className="text-slate-500 text-sm">Drag items from the left to build your custom resume</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setPreviewMode(!previewMode)} className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition">
                {previewMode ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                {previewMode ? 'Edit' : 'Preview'}
              </button>
              <button onClick={handleClearAll} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                <FiTrash2 size={16} /> Clear
              </button>
              <button onClick={handleExport} disabled={cvItems.length === 0 || isGenerating} className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                {isGenerating ? <FiLoader className="animate-spin" size={16} /> : <FiDownload size={16} />}
                Export
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-12 gap-6">
            {!previewMode && (
              <div className="col-span-4 space-y-4 max-h-[calc(100vh-180px)] overflow-y-auto pr-2">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <h3 className="font-semibold text-slate-800 mb-3">Template</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(TEMPLATES).map(([id, t]) => (
                      <button key={id} onClick={() => setActiveTemplate(id)} className={`p-3 rounded-lg border-2 transition text-left ${activeTemplate === id ? `border-${t.primary}-500 bg-${t.primary}-50` : 'border-slate-200 hover:border-slate-300'}`}>
                        <div className={`w-full h-6 rounded bg-${t.primary}-500 mb-2`} />
                        <span className="text-sm font-medium">{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {user?.profiles && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiUser size={16} className="text-blue-500" /> Profile</h3>
                    <DraggableItem item={user.profiles} type="profile" onAdd={handleAddItem} />
                  </div>
                )}

                {experience.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiBriefcase size={16} className="text-indigo-500" /> Experience ({experience.length})</h3>
                    <div className="space-y-2">{experience.map((exp) => <DraggableItem key={exp.id} item={exp} type="experience" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {education.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiBookOpen size={16} className="text-emerald-500" /> Education ({education.length})</h3>
                    <div className="space-y-2">{education.map((edu) => <DraggableItem key={edu.id} item={edu} type="education" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {userSkills.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiStar size={16} className="text-pink-500" /> Skills ({userSkills.length})</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">{userSkills.map((skill, index) => <DraggableItem key={skill.skill_id || index} item={skill} type="skill" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {softSkills.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiStar size={16} className="text-orange-500" /> Soft Skills ({softSkills.length})</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">{softSkills.map((skill) => <DraggableItem key={skill.id} item={skill} type="soft-skill" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {certificates.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiAward size={16} className="text-amber-500" /> Certificates ({certificates.length})</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">{certificates.map((cert) => <DraggableItem key={cert.id} item={cert} type="certificate" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {languages.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiGlobe size={16} className="text-violet-500" /> Languages ({languages.length})</h3>
                    <div className="space-y-2">{languages.map((lang) => <DraggableItem key={lang.id} item={lang} type="language" onAdd={handleAddItem} />)}</div>
                  </div>
                )}

                {projects.length > 0 && (
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><FiFolder size={16} className="text-cyan-500" /> Projects ({projects.length})</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">{projects.map((proj) => <DraggableItem key={proj.id} item={proj} type="project" onAdd={handleAddItem} />)}</div>
                  </div>
                )}
              </div>
            )}

            <div className={`${previewMode ? 'col-span-12' : 'col-span-8'}`}>
              <DropZone onDrop={handleDrop} className="bg-white rounded-xl shadow-lg min-h-[800px] p-8">
                {cvItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[600px]">
                    <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center mb-4"><FiMove size={40} className="text-slate-300" /></div>
                    <p className="text-lg font-medium mb-2">Your resume is empty</p>
                    <p className="text-sm">Drag items from the left panel or click the + button to add them</p>
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto">
                    {groupedItems['profile']?.map((item) => (
                      <div key={item.id} className="relative group">
                        {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-8 top-0 p-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><FiTrash2 size={16} /></button>}
                        {renderCVItem(item)}
                      </div>
                    ))}

                    {groupedItems['experience']?.length > 0 && (
                      <div className="mt-8">
                        <SectionHeader title="Experience" icon={FiBriefcase} />
                        {groupedItems['experience'].map((item) => (
                          <div key={item.id} className="relative group/item">
                            {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-6 top-0 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition"><FiX size={12} /></button>}
                            {renderCVItem(item)}
                          </div>
                        ))}
                      </div>
                    )}

                    {groupedItems['education']?.length > 0 && (
                      <div className="mt-8">
                        <SectionHeader title="Education" icon={FiBookOpen} />
                        {groupedItems['education'].map((item) => (
                          <div key={item.id} className="relative group/item">
                            {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-6 top-0 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition"><FiX size={12} /></button>}
                            {renderCVItem(item)}
                          </div>
                        ))}
                      </div>
                    )}

                    {(groupedItems['skill']?.length > 0 || groupedItems['soft-skill']?.length > 0) && (
                      <div className="mt-8">
                        <SectionHeader title="Skills" icon={FiStar} />
                        <div className="flex flex-wrap">
                          {groupedItems['skill']?.map((item) => (
                            <div key={item.id} className="relative group/item">
                              {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover/item:opacity-100 transition"><FiX size={10} /></button>}
                              {renderCVItem(item)}
                            </div>
                          ))}
                          {groupedItems['soft-skill']?.map((item) => (
                            <div key={item.id} className="relative group/item">
                              {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover/item:opacity-100 transition"><FiX size={10} /></button>}
                              {renderCVItem(item)}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {groupedItems['certificate']?.length > 0 && (
                      <div className="mt-8">
                        <SectionHeader title="Certificates" icon={FiAward} />
                        {groupedItems['certificate'].map((item) => (
                          <div key={item.id} className="relative group/item">
                            {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-6 top-0 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition"><FiX size={12} /></button>}
                            {renderCVItem(item)}
                          </div>
                        ))}
                      </div>
                    )}

                    {groupedItems['language']?.length > 0 && (
                      <div className="mt-8">
                        <SectionHeader title="Languages" icon={FiGlobe} />
                        {groupedItems['language'].map((item) => (
                          <div key={item.id} className="relative group/item">
                            {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-6 top-0 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition"><FiX size={12} /></button>}
                            {renderCVItem(item)}
                          </div>
                        ))}
                      </div>
                    )}

                    {groupedItems['project']?.length > 0 && (
                      <div className="mt-8">
                        <SectionHeader title="Projects" icon={FiFolder} />
                        {groupedItems['project'].map((item) => (
                          <div key={item.id} className="relative group/item">
                            {!previewMode && <button onClick={() => handleRemoveItem(item.id)} className="absolute -right-6 top-0 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition"><FiX size={12} /></button>}
                            {renderCVItem(item)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </DropZone>
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
};

export default CVBuilderPage;
