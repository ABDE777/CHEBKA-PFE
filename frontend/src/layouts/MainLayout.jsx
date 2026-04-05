import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { doLogout } from '../config/keycloak';
import { useKeycloakAuth } from '../components/KeycloakProvider';
import { FiHome, FiBriefcase, FiUsers, FiFileText, FiHexagon, FiLogOut, FiMenu, FiUser, FiShield, FiCalendar, FiMessageSquare, FiZap, FiSearch, FiGlobe } from 'react-icons/fi';
import NotificationDropdown from '../modules/notifications/components/NotificationDropdown';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { hasRole, username } = useKeycloakAuth();

  const isAdmin = hasRole(['admin']);

  const regularMenuItems = [
    { name: 'Feed', icon: <FiHome />, path: '/dashboard/feed' },
    { name: 'Projects', icon: <FiBriefcase />, path: '/dashboard/projects' },
    { name: 'Jobs', icon: <FiUsers />, path: '/dashboard/jobs' },
    { name: 'Events', icon: <FiCalendar />, path: '/dashboard/events' },
    { name: 'Chat', icon: <FiMessageSquare />, path: '/dashboard/chat' },
    { name: 'Recommendations', icon: <FiZap />, path: '/dashboard/recommendations' },
    { name: 'Search', icon: <FiSearch />, path: '/dashboard/search' },
    { name: 'Companies', icon: <FiGlobe />, path: '/dashboard/companies' },
    { name: 'Documents', icon: <FiFileText />, path: '/dashboard/documents' },
    { name: 'Profile', icon: <FiUser />, path: '/dashboard/profile' },
  ];

  const adminMenuItems = [
    { name: 'Overview', icon: <FiShield />, path: '/dashboard/admin' },
    { name: 'Analytics', icon: <FiHome />, path: '/dashboard/admin/analytics' },
    { name: 'User Management', icon: <FiUsers />, path: '/dashboard/admin/users' },
  ];

  const menuItems = isAdmin ? adminMenuItems : regularMenuItems;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">

      {/* Sidebar */}
      <aside className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} z-20 shadow-sm relative`}>
        {/* Logo Section */}
        <div className="h-20 flex items-center justify-center border-b border-slate-100">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md flex-shrink-0">
            <FiHexagon size={24} />
          </div>
          {sidebarOpen && (
            <span className="ml-3 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight whitespace-nowrap">
              CHEBKA
            </span>
          )}
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 py-8 px-3 overflow-y-auto space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-3 rounded-xl transition-colors duration-200 ${isActive
                  ? 'bg-blue-50 text-blue-600 font-semibold shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <div className="text-xl">{item.icon}</div>
              {sidebarOpen && <span className="ml-4 truncate">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Profile / Logout */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={() => doLogout()}
            className="flex items-center w-full px-3 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
          >
            <FiLogOut className="text-xl flex-shrink-0" />
            {sidebarOpen && <span className="ml-4 font-medium whitespace-nowrap">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col w-full h-full relative overflow-hidden">

        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            >
              <FiMenu size={24} />
            </button>
            <h2 className="text-lg font-semibold text-slate-800">Dashboard</h2>
          </div>

          <div className="flex items-center gap-6">
            <NotificationDropdown />
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase ring-2 ring-white shadow-sm">
                {username?.charAt(0) || 'U'}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-slate-800">{username || 'User'}</p>
                <p className="text-xs text-slate-500">Premium User</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content Container */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-8">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default MainLayout;
