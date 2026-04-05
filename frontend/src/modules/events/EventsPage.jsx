import React, { useState } from 'react';
import { useGetEventsQuery, useGetMyRegistrationsQuery, useRegisterForEventMutation } from './eventsApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import { useGetMeQuery } from '../users/userApiSlice';
import CreateEventModal from './components/CreateEventModal';
import {
  FiCalendar, FiMapPin, FiClock, FiUsers, FiCheckCircle,
  FiSearch, FiRefreshCw, FiX,
  FiExternalLink, FiPlus
} from 'react-icons/fi';

const STATUS_COLORS = {
  draft: 'bg-slate-100 text-slate-600',
  published: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
  completed: 'bg-blue-50 text-blue-600',
};

const EventsPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'registered'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { hasRole } = useKeycloakAuth();
  const { data: me } = useGetMeQuery();
  const canCreateEvent =
    me?.subscription_tier === 'premium' ||
    me?.subscription_tier === 'enterprise' ||
    hasRole(['admin', 'company_rep']);

  const { data: eventsData, isLoading, isError, refetch, isFetching } = useGetEventsQuery();
  const events = Array.isArray(eventsData) ? eventsData : eventsData?.items || [];
  const { data: myRegistrations, isLoading: loadingRegistrations } = useGetMyRegistrationsQuery();
  const [registerForEvent, { isLoading: isRegistering }] = useRegisterForEventMutation();

  const filteredEvents = events?.filter((event) => {
    const matchSearch = !search.trim() ||
      event.title?.toLowerCase().includes(search.toLowerCase()) ||
      event.description?.toLowerCase().includes(search.toLowerCase()) ||
      event.city?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || event.status === statusFilter;
    return matchSearch && matchStatus;
  }) || [];

  const getRegistration = (eventId) =>
    myRegistrations?.find((reg) => reg.event_id === eventId || reg.events?.id === eventId);

  const isRegistered = (eventId) => Boolean(getRegistration(eventId));

  const handleRegister = async (eventId) => {
    try {
      await registerForEvent(eventId).unwrap();
    } catch (error) {
      console.error('Failed to register:', error);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const hasFilters = search || statusFilter !== 'all';

  return (
    <div className="w-full pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiCalendar className="text-orange-500" size={24} />
            Events
          </h1>
          <p className="text-slate-500 text-sm mt-1">Discover hackathons, seminars, and networking events</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('browse')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'browse'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Browse
            </button>
            <button
              onClick={() => setActiveTab('registered')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'registered'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              My Events ({myRegistrations?.length || 0})
            </button>
          </div>
          {canCreateEvent ? (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 text-white hover:bg-orange-700 transition text-sm font-medium"
            >
              <FiPlus size={16} />
              Create Event
            </button>
          ) : (
            <div className="px-4 py-2.5 rounded-xl bg-amber-50 text-amber-700 text-sm font-medium">
              Premium required to create events
            </div>
          )}
          <button
            onClick={refetch}
            disabled={isFetching}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {activeTab === 'browse' && (
        <div className="flex gap-6">
          {/* Left Panel - Filters + Event List */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Search + Filter bar */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events by title, description, or city..."
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 transition"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition text-sm font-medium"
                >
                  <FiX size={14} /> Clear
                </button>
              )}
            </div>

            {/* Summary */}
            {!isLoading && !isError && (
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
                {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} found
              </p>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-200 rounded-xl flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                        <div className="h-3 bg-slate-100 rounded w-1/2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {isError && (
              <div className="flex flex-col items-center py-16 gap-3">
                <div className="text-4xl">⚠️</div>
                <p className="text-slate-600 font-semibold">Failed to load events.</p>
                <button onClick={refetch} className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-medium hover:bg-orange-700 transition">
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !isError && filteredEvents.length === 0 && (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-20 h-20 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-400">
                  <FiCalendar size={36} />
                </div>
                <p className="text-slate-700 font-semibold text-lg">No events found.</p>
                <p className="text-slate-400 text-sm text-center max-w-sm">
                  {hasFilters ? 'Try adjusting your filters.' : 'No upcoming events. Check back later.'}
                </p>
              </div>
            )}

            {/* Event Cards */}
            {!isLoading && !isError && filteredEvents.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => setSelectedEvent(event)}
                    className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all hover:shadow-md ${selectedEvent?.id === event.id
                      ? 'border-orange-500 ring-2 ring-orange-500/20'
                      : 'border-slate-200'
                      }`}
                  >
                    {/* Date Badge */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex flex-col items-center justify-center text-white">
                          <span className="text-xs font-medium uppercase">
                            {new Date(event.start_date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-xl font-bold">
                            {new Date(event.start_date).getDate()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 line-clamp-1">{event.title}</h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[event.status]}`}>
                            {event.status}
                          </span>
                        </div>
                      </div>
                      {isRegistered(event.id) && (
                        <span className={`flex items-center gap-1 text-xs font-medium ${getRegistration(event.id)?.status === 'pending' ? 'text-amber-600' : 'text-emerald-600'}`}>
                          <FiCheckCircle size={12} />
                          {getRegistration(event.id)?.status === 'pending' ? 'Pending' : 'Registered'}
                        </span>
                      )}
                    </div>

                    {/* Event Details */}
                    <div className="space-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <FiClock size={14} className="text-slate-400" />
                        <span>
                          {new Date(event.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {' - '}
                          {new Date(event.end_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {(event.city || event.address) && (
                        <div className="flex items-center gap-2">
                          <FiMapPin size={14} className="text-slate-400" />
                          <span className="truncate">
                            {event.city}{event.city && event.address && ', '}{event.address}
                          </span>
                        </div>
                      )}
                      {event.capacity && (
                        <div className="flex items-center gap-2">
                          <FiUsers size={14} className="text-slate-400" />
                          <span>Capacity: {event.capacity} attendees</span>
                        </div>
                      )}
                    </div>

                    {event.price > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <span className="text-orange-600 font-semibold">${event.price}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Panel - Event Detail */}
          {selectedEvent && (
            <aside className="w-80 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-6 space-y-5">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-bold text-slate-900 leading-snug pr-2">{selectedEvent.title}</h2>
                  <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-slate-600 transition flex-shrink-0">
                    <FiX size={18} />
                  </button>
                </div>

                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[selectedEvent.status]}`}>
                  {selectedEvent.status}
                </span>

                {selectedEvent.approval_required && (
                  <div className="rounded-xl bg-amber-50 text-amber-700 px-3 py-2 text-sm">
                    This event requires organizer approval before access is confirmed.
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <FiCalendar size={16} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(selectedEvent.start_date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(selectedEvent.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {' - '}
                        {new Date(selectedEvent.end_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {(selectedEvent.city || selectedEvent.address) && (
                    <div className="flex items-start gap-3">
                      <FiMapPin size={16} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">{selectedEvent.city}</p>
                        {selectedEvent.address && (
                          <p className="text-xs text-slate-500">{selectedEvent.address}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedEvent.capacity && (
                    <div className="flex items-center gap-3">
                      <FiUsers size={16} className="text-slate-400" />
                      <span className="text-sm text-slate-700">{selectedEvent.capacity} spots available</span>
                    </div>
                  )}
                </div>

                {selectedEvent.description && (
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">About</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{selectedEvent.description}</p>
                  </div>
                )}

                {selectedEvent.price > 0 && (
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-2xl font-bold text-orange-600">${selectedEvent.price}</p>
                    <p className="text-xs text-slate-400">per person</p>
                  </div>
                )}

                {selectedEvent.registration_url && (
                  <a
                    href={selectedEvent.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition"
                  >
                    <FiExternalLink size={16} />
                    External Registration
                  </a>
                )}

                {!isRegistered(selectedEvent.id) && selectedEvent.status === 'published' && !selectedEvent.registration_url && (
                  <button
                    onClick={() => handleRegister(selectedEvent.id)}
                    disabled={isRegistering}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50"
                  >
                    {isRegistering ? 'Submitting...' : selectedEvent.approval_required ? 'Request Access' : 'Register Now'}
                  </button>
                )}

                {isRegistered(selectedEvent.id) && (
                  <div className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium ${getRegistration(selectedEvent.id)?.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    <FiCheckCircle size={16} />
                    {getRegistration(selectedEvent.id)?.status === 'pending' ? 'Access request pending' : "You're registered!"}
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* My Registered Events Tab */}
      {activeTab === 'registered' && (
        <div className="space-y-4">
          {loadingRegistrations && (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
            </div>
          )}
          {!loadingRegistrations && (!myRegistrations || myRegistrations.length === 0) && (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                <FiCalendar size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">No events registered.</p>
              <p className="text-slate-400 text-sm">Browse events and register to see them here.</p>
              <button onClick={() => setActiveTab('browse')} className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-medium hover:bg-orange-700 transition">
                Browse Events
              </button>
            </div>
          )}
          {!loadingRegistrations && myRegistrations?.map((reg) => (
            <div key={reg.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex flex-col items-center justify-center text-white">
                  <span className="text-xs font-medium uppercase">
                    {new Date(reg.events?.start_date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-xl font-bold">
                    {new Date(reg.events?.start_date).getDate()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{reg.events?.title || 'Unknown Event'}</p>
                  <p className="text-sm text-slate-500">
                    {reg.events?.city} • {new Date(reg.events?.start_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${reg.status === 'attended' ? 'bg-emerald-50 text-emerald-700' :
                reg.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' :
                reg.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                reg.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                  'bg-orange-50 text-orange-700'
                }`}>
                {reg.status}
              </span>
            </div>
          ))}
        </div>
      )}
      {showCreateModal && <CreateEventModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
};

export default EventsPage;
