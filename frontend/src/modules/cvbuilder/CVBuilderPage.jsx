import React, { useState } from 'react';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import {
  FiDownload, FiPlus, FiTrash2, FiMove, FiUser, FiBriefcase,
  FiAward, FiGlobe, FiMail, FiPhone, FiMapPin,
  FiLinkedin, FiGithub, FiFileText, FiEye, FiEyeOff, FiBook
} from 'react-icons/fi';
import { format } from 'date-fns';

const CVBuilderPage = () => {
  const { user } = useKeycloakAuth();
  const [activeTemplate, setActiveTemplate] = useState('modern');
  const [previewMode, setPreviewMode] = useState(false);

  // CV Sections with drag and drop
  const [sections, setSections] = useState([
    { id: 'profile', title: 'Profile', type: 'profile', visible: true, order: 1 },
    { id: 'experience', title: 'Experience', type: 'experience', visible: true, order: 2 },
    { id: 'education', title: 'Education', type: 'education', visible: true, order: 3 },
    { id: 'skills', title: 'Skills', type: 'skills', visible: true, order: 4 },
    { id: 'certificates', title: 'Certificates', type: 'certificates', visible: true, order: 5 },
    { id: 'languages', title: 'Languages', type: 'languages', visible: true, order: 6 },
    { id: 'projects', title: 'Projects', type: 'projects', visible: false, order: 7 },
  ]);

  const [draggedItem, setDraggedItem] = useState(null);

  // Mock data - would come from user profile
  const cvData = {
    profile: {
      fullName: user?.name || 'John Doe',
      title: user?.title || 'Full Stack Developer',
      email: user?.email || 'john@example.com',
      phone: user?.phone || '+1 234 567 890',
      location: user?.location || 'New York, USA',
      linkedin: user?.linkedin || 'linkedin.com/in/johndoe',
      github: user?.github || 'github.com/johndoe',
      summary: user?.summary || 'Passionate developer with 5+ years of experience...'
    },
    experience: [
      {
        id: 1,
        company: 'Tech Company',
        role: 'Senior Developer',
        startDate: '2021-01',
        endDate: 'present',
        description: 'Led development of multiple projects...'
      },
      {
        id: 2,
        company: 'Startup Inc',
        role: 'Full Stack Developer',
        startDate: '2019-06',
        endDate: '2020-12',
        description: 'Built scalable web applications...'
      }
    ],
    education: [
      {
        id: 1,
        institution: 'University Name',
        degree: 'Bachelor of Computer Science',
        startDate: '2015-09',
        endDate: '2019-05',
        description: 'Focus on software engineering...'
      }
    ],
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'Docker'],
    certificates: [
      { id: 1, name: 'AWS Solutions Architect', date: '2023-06', issuer: 'Amazon' },
      { id: 2, name: 'React Advanced', date: '2022-12', issuer: 'Meta' }
    ],
    languages: [
      { name: 'English', level: 'Native' },
      { name: 'French', level: 'Fluent' },
      { name: 'Spanish', level: 'Intermediate' }
    ],
    projects: [
      {
        id: 1,
        name: 'E-commerce Platform',
        description: 'Built a scalable e-commerce solution...',
        technologies: ['React', 'Node.js', 'MongoDB']
      }
    ]
  };

  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, targetItem) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.id === targetItem.id) return;

    const newSections = [...sections];
    const dragIndex = newSections.findIndex(s => s.id === draggedItem.id);
    const targetIndex = newSections.findIndex(s => s.id === targetItem.id);

    // Swap orders
    const temp = newSections[dragIndex].order;
    newSections[dragIndex].order = newSections[targetIndex].order;
    newSections[targetIndex].order = temp;

    // Sort by order
    newSections.sort((a, b) => a.order - b.order);
    setSections(newSections);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const toggleSection = (id) => {
    setSections(sections.map(s =>
      s.id === id ? { ...s, visible: !s.visible } : s
    ));
  };

  const handleDownloadPDF = () => {
    // Would call backend to generate PDF
    alert('PDF generation would be implemented with backend API');
  };

  const templates = [
    { id: 'modern', name: 'Modern', color: 'bg-blue-600' },
    { id: 'classic', name: 'Classic', color: 'bg-slate-800' },
    { id: 'creative', name: 'Creative', color: 'bg-purple-600' },
    { id: 'minimal', name: 'Minimal', color: 'bg-emerald-600' },
  ];

  const renderSection = (section) => {
    switch (section.type) {
      case 'profile':
        return (
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{cvData.profile.fullName}</h1>
            <p className="text-xl text-slate-600 mb-4">{cvData.profile.title}</p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1"><FiMail size={14} /> {cvData.profile.email}</span>
              <span className="flex items-center gap-1"><FiPhone size={14} /> {cvData.profile.phone}</span>
              <span className="flex items-center gap-1"><FiMapPin size={14} /> {cvData.profile.location}</span>
              <span className="flex items-center gap-1"><FiLinkedin size={14} /> {cvData.profile.linkedin}</span>
              <span className="flex items-center gap-1"><FiGithub size={14} /> {cvData.profile.github}</span>
            </div>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">{cvData.profile.summary}</p>
          </div>
        );

      case 'experience':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiBriefcase /> Professional Experience
            </h2>
            {cvData.experience.map(exp => (
              <div key={exp.id} className="mb-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-slate-900">{exp.role}</h3>
                  <span className="text-sm text-slate-500">
                    {format(new Date(exp.startDate), 'MMM yyyy')} - {exp.endDate === 'present' ? 'Present' : format(new Date(exp.endDate), 'MMM yyyy')}
                  </span>
                </div>
                <p className="text-slate-600">{exp.company}</p>
                <p className="text-sm text-slate-500 mt-1">{exp.description}</p>
              </div>
            ))}
          </div>
        );

      case 'education':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiBook /> Education
            </h2>
            {cvData.education.map(edu => (
              <div key={edu.id} className="mb-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-slate-900">{edu.degree}</h3>
                  <span className="text-sm text-slate-500">
                    {format(new Date(edu.startDate), 'yyyy')} - {format(new Date(edu.endDate), 'yyyy')}
                  </span>
                </div>
                <p className="text-slate-600">{edu.institution}</p>
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiAward /> Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {cvData.skills.map((skill, idx) => (
                <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        );

      case 'certificates':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiAward /> Certifications
            </h2>
            {cvData.certificates.map(cert => (
              <div key={cert.id} className="mb-2">
                <h3 className="font-semibold text-slate-900">{cert.name}</h3>
                <p className="text-sm text-slate-500">{cert.issuer} • {format(new Date(cert.date), 'MMM yyyy')}</p>
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiGlobe /> Languages
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {cvData.languages.map((lang, idx) => (
                <div key={idx} className="flex justify-between">
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-slate-500">{lang.level}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'projects':
        return (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-blue-500 pb-2 mb-4 flex items-center gap-2">
              <FiFileText /> Projects
            </h2>
            {cvData.projects.map(project => (
              <div key={project.id} className="mb-4">
                <h3 className="font-semibold text-slate-900">{project.name}</h3>
                <p className="text-sm text-slate-600 mt-1">{project.description}</p>
                <div className="flex gap-2 mt-2">
                  {project.technologies.map((tech, idx) => (
                    <span key={idx} className="text-xs px-2 py-1 bg-slate-100 rounded">{tech}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">CV Builder</h1>
            <p className="text-slate-600 mt-1">Create a professional CV by dragging and dropping sections</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
            >
              {previewMode ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              {previewMode ? 'Edit Mode' : 'Preview'}
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <FiDownload size={18} />
              Download PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar - Section Controls */}
          {!previewMode && (
            <div className="col-span-3 space-y-6">
              {/* Template Selection */}
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-3">Template</h3>
                <div className="grid grid-cols-2 gap-2">
                  {templates.map(template => (
                    <button
                      key={template.id}
                      onClick={() => setActiveTemplate(template.id)}
                      className={`p-3 rounded-lg border-2 transition ${activeTemplate === template.id
                        ? `border-current ${template.color.replace('bg-', 'text-')}`
                        : 'border-slate-200 hover:border-slate-300'
                        }`}
                    >
                      <div className={`w-full h-8 rounded ${template.color} mb-2`} />
                      <span className="text-sm font-medium">{template.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Order */}
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-3">Sections</h3>
                <p className="text-xs text-slate-500 mb-3">Drag to reorder • Click eye to hide</p>
                <div className="space-y-2">
                  {sections.map(section => (
                    <div
                      key={section.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, section)}
                      onDragOver={(e) => handleDragOver(e, section)}
                      onDragEnd={handleDragEnd}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-move transition ${draggedItem?.id === section.id
                        ? 'bg-blue-50 border-2 border-blue-300'
                        : 'bg-slate-50 border-2 border-transparent hover:bg-slate-100'
                        }`}
                    >
                      <FiMove size={16} className="text-slate-400" />
                      <span className="flex-1 font-medium text-slate-700">{section.title}</span>
                      <button
                        onClick={() => toggleSection(section.id)}
                        className={`p-1 rounded ${section.visible ? 'text-blue-600' : 'text-slate-400'}`}
                      >
                        {section.visible ? <FiEye size={16} /> : <FiEyeOff size={16} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Section Button */}
              <button className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-blue-500 hover:text-blue-600 transition">
                <FiPlus size={18} />
                Add Custom Section
              </button>
            </div>
          )}

          {/* CV Preview */}
          <div className={`${previewMode ? 'col-span-12' : 'col-span-9'}`}>
            <div className="bg-white rounded-xl shadow-lg p-8 min-h-[800px]">
              {/* Visible Sections in Order */}
              {sections
                .filter(s => s.visible)
                .sort((a, b) => a.order - b.order)
                .map((section, index) => (
                  <div key={section.id} className={index > 0 ? 'mt-6' : ''}>
                    {renderSection(section)}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVBuilderPage;
