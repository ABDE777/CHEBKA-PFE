import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import { FiHexagon } from 'react-icons/fi';
import { doLogin, doLogout, isLoggedIn, getUsername } from '../config/keycloak';
import { useKeycloakAuth } from '../components/KeycloakProvider';

const PublicLayout = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const { hasRole } = useKeycloakAuth();

  useEffect(() => {
    // Check auth status periodically
    const checkAuth = () => {
      const loggedIn = isLoggedIn();
      setAuthenticated(loggedIn);
      if (loggedIn) {
        setUsername(getUsername() || '');
      }
    };

    checkAuth();
    const interval = setInterval(checkAuth, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check if user is admin
  const isAdmin = hasRole && hasRole(['admin']);
  const authenticatedUserLinks = [
    { label: 'Home', to: '/' },
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Projects', to: '/projects' },
    { label: 'Jobs', to: '/jobs' },
    { label: 'Events', to: '/events' },
    { label: 'Messages', to: '/messages' },
    { label: 'Resume', to: '/resume' },
    { label: 'Documents', to: '/documents' },
    { label: 'Profile', to: '/profile' },
  ];

  const handleLogout = () => {
    doLogout();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="w-full h-20 bg-white shadow-sm border-b border-slate-200 flex items-center justify-between px-8 z-50 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
            <FiHexagon size={24} className="stroke-2" />
          </div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">CHEBKA</span>
        </div>
        <div className="flex items-center gap-6">
          {/* Only show public nav links for non-authenticated users */}
          {!authenticated && (
            <>
              <Link to="/" className="text-slate-600 hover:text-blue-600 font-medium transition">Home</Link>
              <Link to="/companies" className="text-slate-600 hover:text-blue-600 font-medium transition">Companies</Link>
              <Link to="/chat" className="text-slate-600 hover:text-blue-600 font-medium transition">Chat</Link>
              <Link to="/about" className="text-slate-600 hover:text-blue-600 font-medium transition">About</Link>
            </>
          )}
          {/* Regular authenticated users see the main user navigation */}
          {authenticated && !isAdmin && (
            <div className="flex items-center gap-2 max-w-[52vw] overflow-x-auto">
              {authenticatedUserLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          {authenticated && (
            <span className="text-slate-600 text-sm">{username}</span>
          )}
          {authenticated ? (
            <button
              onClick={handleLogout}
              className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-full shadow-md shadow-red-500/20 transition-all hover:-translate-y-0.5"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => doLogin()}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
            >
              Sign In / Join
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-1 w-full bg-slate-50">
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default PublicLayout;
