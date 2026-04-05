import React, { useState } from 'react';
import { Outlet, NavLink, matchPath, useLocation } from 'react-router-dom';
import {
  FiHexagon,
  FiLogOut,
  FiMenu,
  FiShield,
  FiUsers,
  FiBarChart2,
  FiHome,
  FiBriefcase,
  FiCalendar,
  FiMessageSquare,
  FiFileText,
  FiZap,
  FiSearch,
  FiGlobe,
  FiUser,
} from 'react-icons/fi';
import { doLogout } from '../config/keycloak';
import { useKeycloakAuth } from '../components/KeycloakProvider';
import UserNavbar from './components/UserNavbar';

const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { hasRole, username } = useKeycloakAuth();
  const isAdmin = hasRole && hasRole(['admin']);

  const regularMenuItems = [
    { name: 'Home', path: '/', end: true, icon: <FiHome /> },
    { name: 'Dashboard', path: '/dashboard', end: true, icon: <FiHome /> },
    { name: 'Projects', path: '/projects', end: false, icon: <FiBriefcase /> },
    { name: 'Jobs', path: '/jobs', end: true, icon: <FiUsers /> },
    { name: 'Events', path: '/events', end: true, icon: <FiCalendar /> },
    { name: 'Messages', path: '/messages', end: true, icon: <FiMessageSquare /> },
    { name: 'Resume', path: '/resume', end: true, icon: <FiFileText /> },
    { name: 'CV Builder', path: '/cv-builder', end: true, icon: <FiFileText /> },
    { name: 'Recommendations', path: '/recommendations', end: true, icon: <FiZap /> },
    { name: 'Search', path: '/search', end: true, icon: <FiSearch /> },
    { name: 'Companies', path: '/companies-directory', end: true, icon: <FiGlobe /> },
    { name: 'Documents', path: '/documents', end: true, icon: <FiFileText /> },
    { name: 'Profile', path: '/profile', end: true, icon: <FiUser /> },
  ];

  const adminMenuItems = [
    { name: 'Overview', path: '/dashboard/admin', end: true, icon: <FiShield /> },
    { name: 'Analytics', path: '/dashboard/admin/analytics', end: true, icon: <FiBarChart2 /> },
    { name: 'User Management', path: '/dashboard/admin/users', end: false, icon: <FiUsers /> },
  ];

  const adminPageTitles = [
    ...adminMenuItems,
    { name: 'Verifications', path: '/dashboard/admin/verifications', end: true },
    { name: 'Reports', path: '/dashboard/admin/reports', end: true },
  ];

  const pageTitles = isAdmin ? adminPageTitles : regularMenuItems;
  const pageTitle =
    pageTitles.find((item) =>
      matchPath({ path: item.path, end: item.end ?? true }, location.pathname)
    )?.name || (isAdmin ? 'Admin Dashboard' : 'Workspace');

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        <UserNavbar username={username} menuItems={regularMenuItems} pageTitle={pageTitle} />
        <main className="w-full px-3 py-6 sm:px-4 sm:py-8 lg:px-5 xl:px-6">
          {children || <Outlet />}
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      <aside
        className={`relative z-20 flex flex-col border-r border-slate-200 bg-white shadow-sm transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="flex h-20 items-center justify-center border-b border-slate-100">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md">
            <FiHexagon size={24} />
          </div>
          {sidebarOpen && (
            <span className="ml-3 whitespace-nowrap bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
              CHEBKA
            </span>
          )}
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-8">
          {adminMenuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center rounded-xl px-3 py-3 transition-colors duration-200 ${
                  isActive
                    ? 'bg-blue-50 font-semibold text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <div className="text-xl">{item.icon}</div>
              {sidebarOpen && <span className="ml-4 truncate">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            onClick={() => doLogout()}
            className="flex w-full items-center rounded-xl px-3 py-3 text-red-500 transition-colors hover:bg-red-50"
          >
            <FiLogOut className="text-xl flex-shrink-0" />
            {sidebarOpen && <span className="ml-4 whitespace-nowrap font-medium">Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="relative flex h-full w-full flex-1 flex-col overflow-hidden">
        <header className="z-10 border-b border-slate-200 bg-white/80 backdrop-blur-md">
          <div className="flex h-20 items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100"
              >
                <FiMenu size={24} />
              </button>
              <h2 className="text-lg font-semibold text-red-600">{pageTitle}</h2>
              <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold uppercase text-red-700">
                Admin
              </span>
            </div>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 font-bold uppercase text-red-700 ring-2 ring-white shadow-sm">
                {username?.charAt(0) || 'U'}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-slate-800">{username || 'User'}</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-8">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
