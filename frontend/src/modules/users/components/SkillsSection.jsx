import React, { useState, useEffect, useRef } from 'react';
import { FiPlus, FiX, FiCode, FiSearch } from 'react-icons/fi';
import { useAddSkillMutation, useRemoveSkillMutation, useLazyGetSkillsQuery } from '../userApiSlice';

const PROFICIENCY_COLORS = {
  beginner: 'bg-yellow-100 text-yellow-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-green-100 text-green-700',
  expert: 'bg-purple-100 text-purple-700',
};

const SkillsSection = ({ skills = [] }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ skillName: '', proficiencyLevel: 'intermediate', yearsOfExperience: 1 });
  const [addSkill, { isLoading: isAdding }] = useAddSkillMutation();
  const [removeSkill] = useRemoveSkillMutation();
  const [triggerGetSkills, { data: availableSkills = [] }] = useLazyGetSkillsQuery();
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Debounced search
  useEffect(() => {
    if (form.skillName.length >= 1) {
      const timer = setTimeout(() => {
        triggerGetSkills(form.skillName);
        setShowDropdown(true);
        setHighlightedIndex(0);
      }, 200);
      return () => clearTimeout(timer);
    } else {
      setShowDropdown(false);
    }
  }, [form.skillName, triggerGetSkills]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSkill = (skill) => {
    setForm((p) => ({ ...p, skillName: skill.name }));
    setShowDropdown(false);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown || availableSkills.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => (i + 1) % availableSkills.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => (i - 1 + availableSkills.length) % availableSkills.length);
    } else if (e.key === 'Enter' && showDropdown) {
      e.preventDefault();
      const selected = availableSkills[highlightedIndex];
      if (selected) {
        handleSelectSkill(selected);
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.skillName.trim()) return;
    try {
      await addSkill({
        skillName: form.skillName.trim(),
        proficiencyLevel: form.proficiencyLevel,
        yearsOfExperience: Number(form.yearsOfExperience),
      }).unwrap();
      setForm({ skillName: '', proficiencyLevel: 'intermediate', yearsOfExperience: 1 });
      setShowForm(false);
    } catch (err) {
      console.error('Failed to add skill:', err);
    }
  };

  const handleRemove = async (skillId) => {
    try {
      await removeSkill(skillId).unwrap();
    } catch (err) {
      console.error('Failed to remove skill:', err);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
            <FiCode size={16} />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Technical Skills</h2>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <FiPlus size={15} /> Add Skill
        </button>
      </div>

      {/* Add Skill Form */}
      {showForm && (
        <form onSubmit={handleAdd} className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-3 sm:col-span-1 relative" ref={dropdownRef}>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Skill Name</label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  ref={inputRef}
                  value={form.skillName}
                  onChange={(e) => setForm((p) => ({ ...p, skillName: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  placeholder="Type to search or add new..."
                  className="w-full border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  autoComplete="off"
                />
                {showDropdown && availableSkills.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-auto">
                    {availableSkills.map((skill, index) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => handleSelectSkill(skill)}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-blue-50 transition-colors flex items-center justify-between ${index === highlightedIndex ? 'bg-blue-50' : ''
                          }`}
                      >
                        <span>{skill.name}</span>
                        {skill.category && (
                          <span className="text-xs text-slate-400">{skill.category}</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">Start typing to search existing skills</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Proficiency</label>
              <select
                value={form.proficiencyLevel}
                onChange={(e) => setForm((p) => ({ ...p, proficiencyLevel: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 bg-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Years of Exp.</label>
              <input
                type="number" min={0} max={30}
                value={form.yearsOfExperience}
                onChange={(e) => setForm((p) => ({ ...p, yearsOfExperience: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-sm text-slate-500 hover:bg-slate-200 transition">Cancel</button>
            <button type="submit" disabled={isAdding}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-60">
              {isAdding ? 'Adding…' : 'Add Skill'}
            </button>
          </div>
        </form>
      )}

      {/* Skills Grid */}
      {skills.length === 0 ? (
        <p className="text-slate-400 text-sm italic text-center py-6">No skills added yet. Click "Add Skill" to get started.</p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {skills.map(({ skill_id, skills: skill, proficiency_level, years_of_experience }) => (
            <div
              key={skill_id}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:border-blue-300 transition-colors"
            >
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PROFICIENCY_COLORS[proficiency_level] || 'bg-slate-100 text-slate-600'}`}>
                {proficiency_level}
              </span>
              <span className="text-sm font-medium text-slate-700">{skill?.name || skill_id}</span>
              {years_of_experience > 0 && (
                <span className="text-xs text-slate-400">{years_of_experience}yr</span>
              )}
              <button
                onClick={() => handleRemove(skill_id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-500 transition-all"
              >
                <FiX size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillsSection;
