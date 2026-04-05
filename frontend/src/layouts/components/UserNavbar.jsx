import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FiChevronDown, FiHexagon, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { doLogout } from '../../config/keycloak';
import NotificationDropdown from '../../modules/notifications/components/NotificationDropdown';

const UserNavbar = ({ username, menuItems, pageTitle }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [cvToolsMenuOpen, setCvToolsMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const cvToolsMenuRef = useRef(null);
  const location = useLocation();

  const accountItemNames = useMemo(() => new Set(['Dashboard', 'Profile']), []);
  const cvToolItemNames = useMemo(() => new Set(['Resume', 'CV Builder', 'Documents']), []);
  const mainMenuItems = menuItems.filter(
    (item) => !accountItemNames.has(item.name) && !cvToolItemNames.has(item.name)
  );
  const accountMenuItems = menuItems.filter((item) => accountItemNames.has(item.name));
  const cvToolMenuItems = menuItems.filter((item) => cvToolItemNames.has(item.name));
  const isCvToolsActive = cvToolMenuItems.some((item) => {
    if (item.end) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  });

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const closeAccountMenu = () => setAccountMenuOpen(false);
  const closeCvToolsMenu = () => setCvToolsMenuOpen(false);

  useEffect(() => {
    closeMobileMenu();
    closeAccountMenu();
    closeCvToolsMenu();
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        closeAccountMenu();
      }
      if (cvToolsMenuRef.current && !cvToolsMenuRef.current.contains(event.target)) {
        closeCvToolsMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="w-full px-3 sm:px-4 lg:px-5 xl:px-6">
        <div className="flex min-h-[76px] items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex min-w-0 items-center gap-3" onClick={closeMobileMenu}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200/70">
                <FiHexagon size={22} />
              </div>
              <div className="min-w-0">
                <p className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                  CHEBKA
                </p>
                <p className="truncate text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  {pageTitle}
                </p>
              </div>
            </Link>
          </div>

          <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 lg:flex">
            <nav className="flex min-w-0 items-center justify-center gap-1">
              {mainMenuItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
            <div className="relative shrink-0" ref={cvToolsMenuRef}>
              <button
                type="button"
                onClick={() => setCvToolsMenuOpen((open) => !open)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  cvToolsMenuOpen || isCvToolsActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>CV Tools</span>
                <FiChevronDown
                  size={16}
                  className={`transition-transform ${cvToolsMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {cvToolsMenuOpen && (
                <div className="absolute left-1/2 top-full z-50 mt-3 w-64 -translate-x-1/2 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10">
                  <div className="border-b border-slate-100 px-3 pb-3 pt-2">
                    <p className="text-sm font-semibold text-slate-900">CV Tools</p>
                    <p className="text-xs text-slate-500">Resume upload, builder, and documents</p>
                  </div>
                  <div className="space-y-1 px-1 py-2">
                    {cvToolMenuItems.map((item) => (
                      <NavLink
                        key={`cv-tools-${item.path}`}
                        to={item.path}
                        end={item.end}
                        onClick={closeCvToolsMenu}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                            isActive
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`
                        }
                      >
                        <span className="text-base">{item.icon}</span>
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationDropdown />
            <div className="relative hidden lg:block" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                className={`flex items-center gap-3 rounded-full border px-3 py-2 transition ${
                  accountMenuOpen
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700">
                  {username?.charAt(0) || 'U'}
                </div>
                <div className="max-w-[11rem] text-left">
                  <p className="truncate text-sm font-semibold text-slate-800">{username || 'User'}</p>
                  <p className="text-xs text-slate-500">User Workspace</p>
                </div>
                <FiChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform ${accountMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10">
                  <div className="border-b border-slate-100 px-3 pb-3 pt-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{username || 'User'}</p>
                    <p className="text-xs text-slate-500">Quick account actions</p>
                  </div>
                  <div className="space-y-1 px-1 py-2">
                    {accountMenuItems.map((item) => (
                      <NavLink
                        key={`account-${item.path}`}
                        to={item.path}
                        end={item.end}
                        onClick={closeAccountMenu}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                            isActive
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`
                        }
                      >
                        <span className="text-base">{item.icon}</span>
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 px-1 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeAccountMenu();
                        doLogout();
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <FiLogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-100 py-4 lg:hidden">
            <div className="mb-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700">
                  {username?.charAt(0) || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{username || 'User'}</p>
                  <p className="text-xs text-slate-500">Active page: {pageTitle}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {mainMenuItems.map((item) => (
                    <NavLink
                      key={`mobile-${item.path}`}
                      to={item.path}
                      end={item.end}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`
                      }
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  CV Tools
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {cvToolMenuItems.map((item) => (
                    <NavLink
                      key={`mobile-cv-tools-${item.path}`}
                      to={item.path}
                      end={item.end}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? 'border-blue-200 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`
                      }
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Account
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {accountMenuItems.map((item) => (
                    <NavLink
                      key={`mobile-account-${item.path}`}
                      to={item.path}
                      end={item.end}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? 'border-blue-200 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`
                      }
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  doLogout();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
              >
                <FiLogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default UserNavbar;
