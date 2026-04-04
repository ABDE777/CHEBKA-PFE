import React, { useState } from 'react';
import {
  useGetCompaniesQuery,
  useGetMyCompanyMembershipsQuery,
  useCreateCompanyMutation,
  useRequestVerificationMutation,
  useRequestJoinMutation
} from './companiesApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import {
  FiGlobe, FiSearch, FiPlus, FiCheckCircle, FiClock, FiAlertCircle,
  FiMapPin, FiMail, FiPhone, FiRefreshCw, FiExternalLink,
  FiShield, FiUsers, FiEdit3
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const CompaniesPage = () => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'my-companies'
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const { hasRole } = useKeycloakAuth();
  const canCreateCompany = hasRole(['admin', 'company_rep']);

  const { data: companies, isLoading, isError, refetch } = useGetCompaniesQuery();
  const { data: myMemberships, isLoading: loadingMemberships } = useGetMyCompanyMembershipsQuery();
  const [createCompany, { isLoading: isCreating }] = useCreateCompanyMutation();
  const [requestVerification, { isLoading: isRequestingVerification }] = useRequestVerificationMutation();
  const [requestJoin, { isLoading: isRequestingJoin }] = useRequestJoinMutation();
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinMessage, setJoinMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    contact_email: '',
    phone: '',
    address: '',
    city: '',
    country: ''
  });

  const filteredCompanies = companies?.filter(company =>
    company.name?.toLowerCase().includes(search.toLowerCase()) ||
    company.description?.toLowerCase().includes(search.toLowerCase()) ||
    company.city?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      await createCompany(formData).unwrap();
      setShowCreateModal(false);
      setFormData({
        name: '',
        description: '',
        website: '',
        contact_email: '',
        phone: '',
        address: '',
        city: '',
        country: ''
      });
    } catch (error) {
      console.error('Failed to create company:', error);
    }
  };

  const handleRequestVerification = async (companyId) => {
    try {
      await requestVerification(companyId).unwrap();
    } catch (error) {
      console.error('Failed to request verification:', error);
    }
  };

  const handleRequestJoin = async () => {
    if (!selectedCompany) return;
    try {
      await requestJoin({ companyId: selectedCompany.id, message: joinMessage }).unwrap();
      setShowJoinModal(false);
      setJoinMessage('');
      alert('Join request sent successfully!');
    } catch (error) {
      console.error('Failed to request join:', error);
      alert('Failed to send join request. You may already have a pending request.');
    }
  };

  const isCompanyMember = (companyId) => {
    return myMemberships?.some(m => m.company_id === companyId);
  };

  const getMyRole = (companyId) => {
    return myMemberships?.find(m => m.company_id === companyId)?.role;
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiGlobe className="text-blue-500" size={24} />
            Companies
          </h1>
          <p className="text-slate-500 text-sm mt-1">Browse companies, view profiles, and manage memberships</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              All Companies
            </button>
            <button
              onClick={() => setActiveTab('my-companies')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'my-companies'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              My Companies ({myMemberships?.length || 0})
            </button>
          </div>
          {canCreateCompany && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
            >
              <FiPlus size={18} />
            </button>
          )}
          <button
            onClick={refetch}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition"
          >
            <FiRefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-slate-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
            <FiAlertCircle size={32} />
          </div>
          <p className="text-slate-700 font-semibold">Failed to load companies</p>
          <button
            onClick={refetch}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Companies Grid */}
      {!isLoading && !isError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(activeTab === 'my-companies'
            ? companies?.filter(c => isCompanyMember(c.id))
            : filteredCompanies
          )?.map((company) => (
            <div
              key={company.id}
              onClick={() => setSelectedCompany(company)}
              className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all hover:shadow-md ${selectedCompany?.id === company.id
                ? 'border-blue-500 ring-2 ring-blue-500/20'
                : 'border-slate-200'
                }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-xl font-bold">
                  {company.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 truncate">{company.name}</h3>
                    {company.is_verified && (
                      <FiCheckCircle className="text-emerald-500 flex-shrink-0" size={16} />
                    )}
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-1">{company.description || 'No description'}</p>

                  {isCompanyMember(company.id) && (
                    <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-lg font-medium">
                      <FiUsers size={12} />
                      {getMyRole(company.id) || 'Member'}
                    </span>
                  )}
                </div>
              </div>

              {/* Company Details */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                {company.city && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <FiMapPin size={14} className="text-slate-400" />
                    <span>{company.city}{company.country && `, ${company.country}`}</span>
                  </div>
                )}
                {company.website && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <FiGlobe size={14} className="text-slate-400" />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline truncate"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {company.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !isError && filteredCompanies.length === 0 && activeTab !== 'my-companies' && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
            <FiGlobe size={36} />
          </div>
          <p className="text-slate-700 font-semibold text-lg">No companies found</p>
          <p className="text-slate-400 text-sm">{search ? 'Try a different search term' : 'No companies available'}</p>
        </div>
      )}

      {/* Create Company Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Create Company</h2>
            <form onSubmit={handleCreateCompany} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder="e.g. Acme Corporation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                  rows={3}
                  placeholder="Brief description of your company..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder="https://example.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    placeholder="contact@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    placeholder="USA"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !formData.name.trim()}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Company Detail Panel */}
      {selectedCompany && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
                  {selectedCompany.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedCompany.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    {selectedCompany.is_verified ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs rounded-lg font-medium">
                        <FiCheckCircle size={12} />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded-lg font-medium">
                        <FiClock size={12} />
                        Unverified
                      </span>
                    )}
                    {isCompanyMember(selectedCompany.id) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-lg font-medium">
                        <FiUsers size={12} />
                        {getMyRole(selectedCompany.id)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedCompany(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                <FiExternalLink size={20} />
              </button>
            </div>

            {selectedCompany.description && (
              <p className="text-slate-600 mb-6">{selectedCompany.description}</p>
            )}

            <div className="space-y-4 mb-6">
              {selectedCompany.website && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <FiGlobe size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Website</p>
                    <a
                      href={selectedCompany.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {selectedCompany.website}
                    </a>
                  </div>
                </div>
              )}
              {selectedCompany.contact_email && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <FiMail size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Email</p>
                    <a href={`mailto:${selectedCompany.contact_email}`} className="text-slate-900">
                      {selectedCompany.contact_email}
                    </a>
                  </div>
                </div>
              )}
              {selectedCompany.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <FiPhone size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Phone</p>
                    <p className="text-slate-900">{selectedCompany.phone}</p>
                  </div>
                </div>
              )}
              {(selectedCompany.city || selectedCompany.address) && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <FiMapPin size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Location</p>
                    <p className="text-slate-900">
                      {selectedCompany.address}
                      {selectedCompany.address && selectedCompany.city && ', '}
                      {selectedCompany.city}
                      {selectedCompany.city && selectedCompany.country && ', '}
                      {selectedCompany.country}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {/* Join Button - for non-members */}
              {!isCompanyMember(selectedCompany.id) && (
                <button
                  onClick={() => setShowJoinModal(true)}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
                >
                  Request to Join
                </button>
              )}

              {/* Verification Request - for owners only */}
              {isCompanyMember(selectedCompany.id) && getMyRole(selectedCompany.id) === 'owner' && !selectedCompany.is_verified && (
                <button
                  onClick={() => handleRequestVerification(selectedCompany.id)}
                  disabled={isRequestingVerification}
                  className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {isRequestingVerification ? 'Requesting...' : 'Request Verification'}
                </button>
              )}
              <button
                onClick={() => setSelectedCompany(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompaniesPage;
